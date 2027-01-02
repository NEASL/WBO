#!/usr/bin/env python3
"""Check the site before it is published. CI runs this on every push.

    python3 scripts/validate.py            (make validate)
    python3 scripts/validate.py --strict   (make check; also fails on unfinished drafts)

Errors stop the deploy. Warnings are advice (plain English, colours, unfinished work).
The rules come from docs/CONTENT_GUIDE.md, docs/DESIGN_SYSTEM.md and docs/ARCHITECTURE.md.
Only the Python standard library is used.
"""
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys
from html.parser import HTMLParser
from urllib.parse import parse_qsl, urlparse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
DATA = SITE / "data"

SECTIONS = ["intro", "toy", "idea", "see", "core", "check", "practice", "recap"]
UNIT_STATUS = {"planned", "draft", "ready"}
TASK_TYPES = {"lesson", "practice", "mock", "paper", "review", "rest", "read"}
DAY_KINDS = {"learn", "mock", "review", "light", "rest"}
PROBLEM_TYPES = {"A", "B", "P", "F", "S"}  # S: a second-round B-problem (F3)
FILTER_KEYS = {"topic", "type", "level", "from", "to", "status", "paper", "limit", "mocks", "ids"}
HARD_WORDS = ["obviously", "clearly", "trivially", "it is easy to see", "it follows that", "hence", "thus", "whence", "wlog"]
MAX_WORDS = 25
# The site is English only. These Dutch words must not appear in visible text (links may still contain them).
DUTCH_WORDS = ["opgave", "opgaven", "uitwerking", "uitwerkingen", "uitsmijter", "klas", "ronde", "leerlingen",
               "oplossing", "oplossingen", "successtrategieen", "successtrategieën", "finaletraining", "puzzelspel", "jaarverslag"]
DUTCH_RE = re.compile(r"\b(" + "|".join(DUTCH_WORDS) + r")\b", re.I)
SOLUTION_SECTIONS = ["intro", "answer", "steps", "idea"]
STRICT = "--strict" in sys.argv
BLOCK_TAGS = {"p", "h1", "h2", "h3", "li", "div", "figcaption", "section", "td", "th", "ul", "ol"}

errors, warnings = [], []
PROBLEMS = {}  # problem id -> {"topic", "level", "type", "year", "use"}; filled by check_data, used by check_filter


def err(where, msg):
    errors.append(f"ERROR   {where}: {msg}")


def warn(where, msg):
    warnings.append(f"warning {where}: {msg}")


def load(name):
    path = DATA / f"{name}.json"
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        err(f"data/{name}.json", f"does not parse ({e})")
        return None


def unique(items, where):
    seen = set()
    for it in items:
        if it["id"] in seen:
            err(where, f"duplicate id {it['id']}")
        seen.add(it["id"])
    return seen


# ---------------------------------------------------------------- data files
def check_data():
    config, papers, problems, units, plan, resources = (load(n) for n in ("config", "papers", "problems", "units", "plan", "resources"))
    if None in (config, papers, problems, units, plan, resources):
        return None

    paper_ids = unique(papers["papers"], "papers.json")
    for p in papers["papers"]:
        if p["round"] not in {"first", "closing", "final", "second"}:
            err("papers.json", f"{p['id']}: unknown round {p['round']}")
        if not p.get("links", {}).get("en", {}).get("problems"):
            err("papers.json", f"{p['id']}: no English problems link (only papers with an English version belong here)")
        if set(p.get("links", {})) - {"en"}:
            err("papers.json", f"{p['id']}: English links only (found {sorted(p['links'])})")
        if "ownSolution" in p:
            st = p.get("ownSolutionStatus")
            if p["ownSolution"] and not (SITE / p["ownSolution"]).is_file():
                err("papers.json", f"{p['id']}: file {p['ownSolution']} does not exist")
            if st == "draft":
                (err if STRICT else warn)("papers.json", f"{p['id']}: the English solution is a draft. Finish it (make finish ID={p['id']}) or delete it")
            if st == "ready" and not p["ownSolution"]:
                err("papers.json", f"{p['id']}: ready, but no ownSolution file")
        for lang, d in p.get("links", {}).items():
            for kind, u in d.items():
                if not u.startswith("https://"):
                    err("papers.json", f"{p['id']} {lang}.{kind}: link must start with https://")

    track_ids = unique(units["tracks"], "units.json tracks")
    unit_ids = unique(units["units"], "units.json units")
    resource_ids = unique(resources["resources"], "resources.json")
    group_ids = {g["id"] for g in resources["groups"]}
    for r in resources["resources"]:
        if r["group"] not in group_ids:
            err("resources.json", f"{r['id']}: unknown group {r['group']}")
        if r["lang"] != "en":
            err("resources.json", f"{r['id']}: the site is English only (Dutch sources are parked in docs/PARKED.md)")
        for u in [r["url"], *[m["url"] for m in r.get("more", [])]]:
            if not u.startswith("https://"):
                err("resources.json", f"{r['id']}: link must start with https://")

    unique(problems["problems"], "problems.json")
    paper_by_id = {p["id"]: p for p in papers["papers"]}
    for q in problems["problems"]:
        pp = paper_by_id.get(q["paper"], {})
        PROBLEMS[q["id"]] = {"topic": q["topic"], "level": q["level"], "type": q["type"], "year": pp.get("year"), "use": pp.get("use")}
        if q["paper"] not in paper_ids:
            err("problems.json", f"{q['id']}: unknown paper {q['paper']}")
        if q["topic"] not in track_ids:
            err("problems.json", f"{q['id']}: unknown topic {q['topic']}")
        if q["type"] not in PROBLEM_TYPES:
            err("problems.json", f"{q['id']}: type must be one of {sorted(PROBLEM_TYPES)}")
        if q["level"] not in (1, 2, 3):
            err("problems.json", f"{q['id']}: level must be 1, 2 or 3")
        if len(q.get("desc", "")) > 90:
            warn("problems.json", f"{q['id']}: description is long; keep it to one short line in your own words")

    day_ids = unique(plan["days"], "plan.json days")
    week_ids = {w["id"] for w in plan["weeks"]}
    lesson_days = {}
    prev = None
    events = {e["afterDay"]: e for e in config["events"]}
    for d in plan["days"]:
        where = f"plan.json {d['id']}"
        if d["kind"] not in DAY_KINDS:
            err(where, f"kind must be one of {sorted(DAY_KINDS)}")
        if d["week"] not in week_ids:
            err(where, f"unknown week {d['week']}")
        date = dt.date.fromisoformat(d["date"])
        if prev:
            gap = (date - prev[1]).days
            want = 2 if prev[0] in events else 1
            if gap != want:
                err(where, f"date {d['date']} should be {want} day(s) after the previous day")
        if d["id"] in events:
            ev_date = dt.date.fromisoformat(events[d["id"]]["date"])
            if not date < ev_date:
                err(where, f"must come before the event {events[d['id']]['id']} on {ev_date}")
        prev = (d["id"], date)
        for i, t in enumerate(d["tasks"]):
            tw = f"{where} task {i + 1}"
            if t["type"] not in TASK_TYPES:
                err(tw, f"type must be one of {sorted(TASK_TYPES)}")
            if t["type"] == "lesson":
                if t["unit"] not in unit_ids:
                    err(tw, f"unknown unit {t['unit']}")
                lesson_days.setdefault(t["unit"], []).append(d["id"])
            if t["type"] == "mock":
                for k in ("r1", "cp"):
                    if t.get(k) and t[k] not in paper_ids:
                        err(tw, f"unknown paper {t[k]}")
            if t["type"] == "paper" and t.get("paper") not in paper_ids:
                err(tw, f"unknown paper {t.get('paper')}")
            if t["type"] == "read" and t.get("resource") not in resource_ids:
                err(tw, f"unknown resource {t.get('resource')}")
            if t["type"] == "practice":
                check_filter(t.get("filter", {}), tw, track_ids, paper_ids)
            if t.get("href"):  # a review task can link to a page of the site
                target, _, query = t["href"].split("#")[0].partition("?")
                if t["type"] != "review" or not (SITE / target).is_file():
                    err(tw, f"href {t['href']}: only a review task has one, and it must be a page of the site")
                elif target == "practice.html":
                    check_filter(query, tw, track_ids, paper_ids)

    for u in units["units"]:
        where = f"units.json {u['id']}"
        if u["track"] not in track_ids:
            err(where, f"unknown track {u['track']}")
        if u["status"] not in UNIT_STATUS:
            err(where, f"status must be one of {sorted(UNIT_STATUS)}")
        if u["planDay"] not in day_ids:
            err(where, f"unknown planDay {u['planDay']}")
        elif u["planDay"] not in lesson_days.get(u["id"], []):
            err(where, f"planDay is {u['planDay']}, but the plan has this lesson on {lesson_days.get(u['id'], 'no day')}")
        for p in u["prereq"]:
            if p not in unit_ids:
                err(where, f"unknown prerequisite {p}")
        for s in u["sources"]:
            if s["resource"] not in resource_ids:
                err(where, f"unknown resource {s['resource']}")
        if u["status"] in ("ready", "draft"):
            if not u.get("file"):
                err(where, f"status {u['status']} needs a file")
            elif not (SITE / u["file"]).is_file():
                err(where, f"file {u['file']} does not exist")
            if u["status"] == "ready" and not u.get("toolbox"):
                err(where, "a ready lesson needs a toolbox line")
            if u["status"] == "draft":
                (err if STRICT else warn)(where, f"draft lesson. Finish it (make finish ID={u['id']}) or delete it")
    for e in config["events"]:
        if e["afterDay"] not in day_ids:
            err("config.json", f"event {e['id']}: unknown afterDay {e['afterDay']}")

    check_changelog(units, papers)
    check_english_data()
    return {"units": units, "tracks": track_ids, "papers": paper_ids, "paper_list": papers["papers"]}


def check_changelog(units, papers):
    log = load("changelog")
    if log is None:
        return
    hrefs = set()
    for e in log.get("entries", []):
        try:
            dt.date.fromisoformat(e["date"])
        except Exception:  # noqa: BLE001
            err("changelog.json", f"bad date {e.get('date')}")
        for it in e.get("items", []):
            if not it.get("text"):
                err("changelog.json", f"{e.get('date')}: an item has no text")
            href = it.get("href")
            if href:
                hrefs.add(href)
                if not (SITE / href.split("#")[0].split("?")[0]).is_file():
                    err("changelog.json", f"{e.get('date')}: link {href} does not exist")
    published = [u["file"] for u in units["units"] if u["status"] == "ready"]
    published += [p["ownSolution"] for p in papers["papers"] if p.get("ownSolutionStatus") == "ready"]
    for f in published:
        if f not in hrefs:
            err("changelog.json", f"{f} is ready but not in What's new. Run: make finish ID=<id>")


def check_english_data():
    def walk(obj, where, key=None):
        if isinstance(obj, dict):
            for k, v in obj.items():
                walk(v, where, k)
        elif isinstance(obj, list):
            for v in obj:
                walk(v, where, key)
        elif isinstance(obj, str) and not obj.startswith(("http", "lessons/", "solutions/")) and key not in ("url", "href"):
            m = DUTCH_RE.search(obj)
            if m:
                err(where, f"Dutch word '{m.group(0)}' in \"{obj[:60]}\". The site is English only")
    for f in sorted(DATA.glob("*.json")):
        try:
            walk(json.loads(f.read_text(encoding="utf-8")), f"data/{f.name}")
        except Exception:  # noqa: BLE001
            pass


def visible_text(raw):
    raw = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S)
    raw = re.sub(r"<!--.*?-->", " ", raw, flags=re.S)
    return re.sub(r"<[^>]+>", " ", raw)


def check_solution(file, rel, paper):
    raw = file.read_text(encoding="utf-8")
    strict = paper.get("ownSolutionStatus") == "ready"
    problem = err if strict else warn
    m = re.search(r'<body[^>]*data-solution="([^"]+)"', raw)
    if not m or m.group(1) != paper["id"]:
        problem(rel, f'<body> needs data-solution="{paper["id"]}"')
    page = Page()
    page.feed(raw)
    if page.sections != SOLUTION_SECTIONS:
        problem(rel, f"sections must be exactly {SOLUTION_SECTIONS} in this order (found {page.sections})")
    for need, msg in (('class="answer"', "the answers need <span class=\"answer\">"), ('data-widget="stepper"', "the steps need a stepper"),
                      ('class="toolbox"', 'the key idea needs <p class="toolbox">')):
        if need not in raw:
            problem(rel, msg)
    if any(ph in raw for ph in ("PAPER_ID", "ANSWER_A", "STEP_1", "KEY_IDEA", "ONE_LINE_ABOUT", "HOW_YOU_CHECKED")):
        problem(rel, "template placeholders are still in the file")
    check_plain_english(rel, raw, page)


def check_filter(f, where, track_ids, paper_ids):
    if isinstance(f, str):
        f = dict(parse_qsl(f))
    for k, v in f.items():
        if k not in FILTER_KEYS:
            err(where, f"unknown filter key '{k}'")
        elif k == "topic" and any(x not in track_ids for x in str(v).split(",")):
            err(where, f"unknown topic in '{v}'")
        elif k == "type" and any(x not in PROBLEM_TYPES for x in str(v).split(",")):
            err(where, f"unknown problem type in '{v}'")
        elif k == "level" and not re.fullmatch(r"[1-3](-[1-3])?(,[1-3](-[1-3])?)*", str(v)):
            err(where, f"level must look like 1, 2-3 or 1,3 (got '{v}')")
        elif k == "paper" and any(x not in paper_ids for x in str(v).split(",")):
            err(where, f"unknown paper in '{v}'")
        elif k in ("from", "to", "limit") and not str(v).isdigit():
            err(where, f"{k} must be a number")
        elif k == "ids":
            check_ids(f, str(v), where)


def check_ids(f, ids, where):
    """A hand-picked list (ids=...) must name real problems, never mock papers, and fit the rest of the filter."""
    topics = str(f.get("topic", "")).split(",") if f.get("topic") else None
    for pid in [x.strip() for x in ids.split(",") if x.strip()]:
        q = PROBLEMS.get(pid)
        if q is None:
            err(where, f"ids: unknown problem {pid}")
            continue
        if q["use"] == "mock":
            err(where, f"ids: {pid} is from a mock paper. Keep mock papers unseen: pick from 2009-2016")
        if topics and q["topic"] not in topics:
            err(where, f"ids: {pid} is a {q['topic']} problem, but the filter asks for topic={f.get('topic')}")
        if str(f.get("from", "")).isdigit() and q["year"] and q["year"] < int(f["from"]):
            err(where, f"ids: {pid} is older than from={f['from']}")
        if str(f.get("to", "")).isdigit() and q["year"] and q["year"] > int(f["to"]):
            err(where, f"ids: {pid} is newer than to={f['to']}")


# ---------------------------------------------------------------- HTML
class Page(HTMLParser):
    """Collects what the checks need from one HTML file."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []          # (tag, attrs)
        self.sections = []      # data-section values in order
        self.current_section = None
        self.section_tags = {}  # section -> set of tags inside
        self.text = {}          # section -> text
        self.depth_stack = []
        self.in_skip = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if "data-section" in a:
            self.current_section = a["data-section"]
            self.sections.append(self.current_section)
        if self.current_section:
            self.section_tags.setdefault(self.current_section, set()).add(tag)
            if "data-widget" in a:
                self.section_tags[self.current_section].add("widget")
        if tag in ("script", "style", "svg"):
            self.in_skip += 1
        if self.current_section and tag in BLOCK_TAGS:
            self.text[self.current_section] = self.text.get(self.current_section, "") + "\n"

    def handle_endtag(self, tag):
        if tag in ("script", "style", "svg") and self.in_skip:
            self.in_skip -= 1

    def handle_data(self, data):
        if self.current_section and not self.in_skip:
            self.text[self.current_section] = self.text.get(self.current_section, "") + data


def local_target(base, ref):
    """Resolve a local href/src to a file path, or None for external links and anchors."""
    if not ref or ref.startswith(("#", "mailto:", "data:", "javascript:")):
        return None
    u = urlparse(ref)
    if u.scheme or u.netloc:
        return None
    path = (base.parent / u.path).resolve() if u.path else None
    return path


def check_html(file, rel, ctx, lesson_unit=None):
    raw = file.read_text(encoding="utf-8")
    # A draft lesson may be unfinished: its lesson rules give warnings. A ready lesson must pass them.
    strict = lesson_unit is None or lesson_unit["status"] == "ready"
    lesson_err = err if strict else warn
    page = Page()
    page.feed(raw)
    if not re.search(r'<html lang="en"', raw):
        err(rel, 'needs <html lang="en">')
    if 'name="viewport"' not in raw:
        err(rel, "needs a viewport meta tag")
    if "<title>" not in raw:
        err(rel, "needs a <title>")
    if not re.search(r'<script src="(\.\./)*assets/js/theme\.js"></script>', raw):
        err(rel, 'needs <script src="assets/js/theme.js"></script> in the <head> (the light/dark switch)')
    if re.search(r"\son[a-z]+=", raw):
        err(rel, "no inline event handlers (onclick=...); put behaviour in a JS module")
    for tag, a in page.tags:
        for attr in ("href", "src"):
            ref = a.get(attr)
            if ref is None:
                continue
            if tag in ("img", "script") and ref.startswith(("http://", "https://", "//")):
                err(rel, f"external {tag} is not allowed ({ref}); keep everything in the repo")
            target = local_target(file, ref)
            if target is not None and not target.exists():
                err(rel, f"broken local link: {ref}")
        if "data-widget" in a:
            name = a["data-widget"]
            if not (SITE / "assets" / "js" / "widgets" / f"{name}.js").is_file():
                lesson_err(rel, f"unknown widget '{name}' (no assets/js/widgets/{name}.js)")
            if name == "practice-list" and strict:
                check_filter(a.get("data-filter", ""), rel, ctx["tracks"], ctx["papers"])
        if tag == "div" and "q" in a.get("class", "").split() and not a.get("data-answer"):
            lesson_err(rel, "every quiz question (.q) needs data-answer")
        if tag == "img" and not a.get("alt"):
            err(rel, "every image needs alt text")
        if tag == "svg" and "viewBox" in a and not (a.get("aria-label") or a.get("aria-hidden")) and lesson_unit:
            warn(rel, "give each SVG figure role=\"img\" and an aria-label")
    if not rel.split("/")[-1].startswith("_"):
        m = DUTCH_RE.search(visible_text(raw))
        if m:
            err(rel, f"Dutch word '{m.group(0)}' in the text. The site is English only")
    if re.search(r'(fill|stroke|color|background)\s*[:=]\s*"?#[0-9a-fA-F]{3,8}', raw):
        warn(rel, "hard-coded colour; use the CSS variables from docs/DESIGN_SYSTEM.md")

    if lesson_unit is None:
        return
    u = lesson_unit
    m = re.search(r'<body[^>]*data-unit="([^"]+)"', raw)
    if not m or m.group(1) != u["id"]:
        lesson_err(rel, f'<body> needs data-unit="{u["id"]}"')
    if page.sections != SECTIONS:
        lesson_err(rel, f"sections must be exactly {SECTIONS} in this order (found {page.sections})")
    tags = page.section_tags
    if "svg" not in tags.get("toy", set()) | tags.get("idea", set()) | tags.get("see", set()):
        lesson_err(rel, "needs at least one inline SVG picture in the toy, idea or see section")
    if "widget" not in tags.get("see", set()):
        lesson_err(rel, "the 'see' section needs an interactive widget (data-widget)")
    if "widget" not in tags.get("check", set()):
        lesson_err(rel, "the 'check' section needs a quiz (data-widget=\"quiz\")")
    if "widget" not in tags.get("practice", set()):
        lesson_err(rel, "the 'practice' section needs a practice-list widget")
    if 'class="toolbox"' not in raw:
        lesson_err(rel, 'the recap needs <p class="toolbox">')
    elif u.get("toolbox"):
        tb = re.search(r'<p class="toolbox">(.*?)</p>', raw, re.S)
        if tb and re.sub(r"\s+", " ", tb.group(1)).strip() != u["toolbox"]:
            warn(rel, "the toolbox line differs from units.json; keep them the same")
    if "data-slot=\"end\"" not in raw:
        lesson_err(rel, 'needs <div data-slot="end"></div> after the recap')
    if any(ph in raw for ph in ("UNIT_ID", "LESSON_TITLE", "TRACK_ID", "TOY_EXAMPLE", "QUESTION")):
        lesson_err(rel, "template placeholders are still in the file")
    check_plain_english(rel, raw, page)


def check_plain_english(rel, raw, page):
    """Short sentences, no "obviously". Runs on lessons and solutions. A hard word is fine on a page that explains it with <dfn>."""
    explained = " ".join(re.findall(r"<dfn>(.*?)</dfn>", raw, re.S)).lower()
    for sec, text in page.text.items():
        flat = re.sub(r"[ \t\r]+", " ", text)
        for sentence in re.split(r"(?<=[.!?])\s+|\n+", flat):
            words = re.findall(r"[A-Za-z0-9']+", sentence)
            if len(words) > MAX_WORDS:
                warn(rel, f"[{sec}] long sentence ({len(words)} words): \"{sentence[:70]}...\"")
        low = flat.lower().replace("\n", " ")
        for w in HARD_WORDS:
            if re.search(rf"\b{re.escape(w)}\b", low) and not re.search(rf"\b{re.escape(w)}\b", explained):
                warn(rel, f"[{sec}] avoid '{w}' (see Plain English rules)")


def check_css():
    css = (SITE / "assets" / "css" / "style.css").read_text(encoding="utf-8")
    without_tokens = re.sub(r":root[^{]*\{[^}]*\}", "", css)  # :root, :root[data-theme=...], :root:not(...)
    for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b", without_tokens):
        err("assets/css/style.css", f"colour {m.group(0)} outside :root; add a token instead")
    check_design(css)


# The design is locked (docs/DESIGN_SYSTEM.md, section 1): the font and the two token blocks of style.css.
# Change them only when the learner asks. Then run: python3 scripts/validate.py --lock  and paste the new value here.
DESIGN_LOCK = "6b0adc66a2c11c6e"


def design_blocks(css):
    font = re.findall(r"@font-face\s*\{[^}]*\}", css)
    dark = re.findall(r"(?m)^:root\s*\{[^}]*\}", css)
    light = re.findall(r':root\[data-theme="light"\]\s*\{[^}]*\}', css)
    return font, dark, light


def design_hash(css):
    import hashlib
    font, dark, light = design_blocks(css)
    return hashlib.sha256(re.sub(r"\s+", " ", " ".join(font + dark + light)).encode()).hexdigest()[:16]


def check_design(css):
    where = "assets/css/style.css"
    font, dark, light = design_blocks(css)
    if len(dark) != 1 or len(light) != 1:
        err(where, 'needs one :root block (the dark default) and one :root[data-theme="light"] block')
        return
    if "prefers-color-scheme" in css:
        err(where, "no automatic theme: dark is the default, light only by the theme button (DECISIONS.md, D21)")
    names = lambda block: set(re.findall(r"(--[a-z0-9-]+)\s*:", block))
    colour = lambda block: {n for n, v in re.findall(r"(--[a-z0-9-]+)\s*:\s*([^;]+);", block) if re.match(r"\s*(#|rgba?\(|\d+(px)? \d)", v) or n.startswith("--shadow")}
    missing = colour(dark[0]) - names(light[0])
    extra = names(light[0]) - names(dark[0])
    if missing:
        err(where, f"the light theme lacks {sorted(missing)}: every colour token needs a light value too")
    if extra:
        err(where, f"the light theme has tokens that the dark theme lacks: {sorted(extra)}")
    if design_hash(css) != DESIGN_LOCK:
        err(where, "the design tokens or the font changed, but the design is locked (docs/DESIGN_SYSTEM.md, section 1). "
                   "Undo the change. Only if the learner asked for it: run python3 scripts/validate.py --lock and update DESIGN_LOCK")


def check_js():
    for f in (SITE / "assets" / "js").rglob("*.js"):
        src = f.read_text(encoding="utf-8")
        rel = f.relative_to(SITE)
        if re.search(r"""(import|from)\s*['"]https?://""", src):
            err(str(rel), "no imports from the internet; keep code in the repo")
        for lit in re.findall(r"'([^'\n]*)'|`([^`]*)`", src):
            text = lit[0] or lit[1]
            m = None if "http" in text else DUTCH_RE.search(text)
            if m:
                err(str(rel), f"Dutch word '{m.group(0)}' in a text. The site is English only")
        if re.search(r"\b(alert|confirm|prompt)\(", src):
            err(str(rel), "no alert/confirm/prompt dialogs; show messages in the page")


def check_status():
    """docs/STATUS.md is generated from the data (scripts/status.py). It must match the data."""
    try:
        sys.path.insert(0, str(ROOT / "scripts"))
        from status import OUT, render
    except Exception as e:  # noqa: BLE001
        err("scripts/status.py", f"cannot run ({e})")
        return
    if not OUT.exists() or OUT.read_text(encoding="utf-8") != render():
        (err if STRICT else warn)("docs/STATUS.md", "out of date. Run: make status (make check and make finish do it for you)")


# Where tracked files may live (AGENTS.md, section 6). Anything else is a stray file.
TOP_LEVEL = {".editorconfig", ".gitignore", ".github", "AGENTS.md", "CLAUDE.md", "Makefile", "PROMPT.md", "README.md",
             "requirements-dev.txt", "docs", "scripts", "site"}
SITE_TOP = {"index.html", "plan.html", "topics.html", "practice.html", "exams.html", "mock.html", "sources.html",
            "assets", "data", "lessons", "solutions"}


def check_tree():
    """Keep the repo tidy: every tracked file sits where AGENTS.md, section 6 says."""
    try:
        out = subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    except Exception:  # noqa: BLE001  (no git: nothing to check)
        return
    for f in filter(None, out.split("\0")):
        parts = f.split("/")
        where = None
        if parts[0] not in TOP_LEVEL:
            where = "the top of the repo"
        elif parts[0] == "site" and len(parts) > 1 and parts[1] not in SITE_TOP:
            where = "site/"
        elif parts[0] == "scripts" and not f.endswith(".py"):
            where = "scripts/ (Python scripts only)"
        elif parts[0] == "docs" and not f.endswith(".md"):
            where = "docs/ (Markdown only)"
        elif parts[0] == "site" and parts[1] == "lessons" and not f.endswith(".html"):
            where = "site/lessons/ (lesson pages only)"
        if where:
            err(f, f"stray file in {where}. Move it where AGENTS.md, section 6 says, or delete it")


def check_issues():
    """docs/ISSUES.md: one heading per issue, unique ids, open ones under Open, fixed ones under Fixed."""
    path = ROOT / "docs" / "ISSUES.md"
    if not path.exists():
        err("docs/ISSUES.md", "missing. It holds the technical issues (AGENTS.md, section 9)")
        return
    md = path.read_text(encoding="utf-8")
    if "## Open" not in md or "## Fixed" not in md:
        err("docs/ISSUES.md", "needs the two sections '## Open' and '## Fixed'")
        return
    open_part, fixed_part = md.split("## Open", 1)[1].split("## Fixed", 1)
    seen = set()
    for part, want in ((open_part, "open"), (fixed_part, "fixed")):
        for line in re.findall(r"^### .*$", part, re.M):
            m = re.fullmatch(r"### (I-\d{3}) · (open|fixed \d{1,2} [A-Z][a-z]{2} \d{4}) · \S.*", line)
            if not m:
                err("docs/ISSUES.md", f"bad heading '{line}'. Use: ### I-007 · open · Title  or  ### I-007 · fixed 16 Dec 2026 · Title")
                continue
            if m.group(1) in seen:
                err("docs/ISSUES.md", f"{m.group(1)} is used twice. Never reuse an id")
            seen.add(m.group(1))
            if not m.group(2).startswith(want):
                err("docs/ISSUES.md", f"{m.group(1)} is '{m.group(2)}' but sits under '## {want.title()}'. Move it")


def check_log():
    """docs/SESSION_LOG.md: short entries, so the log stays easy to read for 45 days."""
    path = ROOT / "docs" / "SESSION_LOG.md"
    if not path.exists():
        err("docs/SESSION_LOG.md", "missing. Every session adds a short entry (AGENTS.md, section 5)")
        return
    for entry in re.findall(r"^- \*\*.+?(?=^- \*\*|\Z)", path.read_text(encoding="utf-8"), re.S | re.M):
        words = len(re.findall(r"\S+", entry))
        if words > 120:
            warn("docs/SESSION_LOG.md", f"an entry has {words} words: \"{entry[:50].strip()}...\". Keep it to 3-5 short lines (about 80 words)")


def main():
    ctx = check_data()
    if ctx:
        for f in sorted(SITE.glob("*.html")):
            check_html(f, f.name, ctx)
        ready = {u["file"]: u for u in ctx["units"]["units"] if u.get("file")}
        for f in sorted((SITE / "lessons").glob("*.html")):
            rel = f"lessons/{f.name}"
            if f.name.startswith("_"):
                continue
            unit = ready.get(rel)
            if unit is None:
                err(rel, "lesson file is not linked from any unit in units.json")
                continue
            check_html(f, rel, ctx, lesson_unit=unit)
        own = {p["ownSolution"]: p for p in ctx["paper_list"] if p.get("ownSolution")}
        for f in sorted((SITE / "solutions").glob("*.html")):
            rel = f"solutions/{f.name}"
            if f.name.startswith("_"):
                continue
            paper = own.get(rel)
            if paper is None:
                err(rel, "solution file is not linked from any paper in papers.json (ownSolution)")
                continue
            check_html(f, rel, ctx)
            check_solution(f, rel, paper)
        used = set()
        for f in SITE.rglob("*.html"):
            used |= set(re.findall(r'data-widget="([^"]+)"', f.read_text(encoding="utf-8")))
        for w in (SITE / "assets" / "js" / "widgets").glob("*.js"):
            if w.stem not in used:
                warn(f"widgets/{w.name}", "not used by any page; use it or delete it")
        n_ready = sum(u["status"] == "ready" for u in ctx["units"]["units"])
        n_draft = sum(u["status"] == "draft" for u in ctx["units"]["units"])
        sols = [p for p in ctx["paper_list"] if "ownSolution" in p]
        print(f"Lessons: {n_ready} ready, {n_draft} draft, {len(ctx['units']['units']) - n_ready - n_draft} planned. "
              f"English solutions: {sum(p.get('ownSolutionStatus') == 'ready' for p in sols)} of {len(sols)} ready.")
    check_css()
    check_js()
    check_tree()
    check_issues()
    check_log()
    check_status()
    for line in warnings:
        print(line)
    for line in errors:
        print(line)
    print(f"\n{len(errors)} error(s), {len(warnings)} warning(s).")
    return 1 if errors else 0


if __name__ == "__main__":
    if "--lock" in sys.argv:
        print(design_hash((SITE / "assets" / "css" / "style.css").read_text(encoding="utf-8")))
        sys.exit(0)
    sys.exit(main())
