#!/usr/bin/env python3
"""Open every outside link of the site and report the broken ones.

    python3 scripts/check_links.py                  (make links)
    python3 scripts/check_links.py --out report.md

Checks the links in site/data/*.json and in every page under site/. Needs internet.
- broken (404, 410, 5xx, no answer): exit code 1. Fix or replace the link.
- blocked (401, 403, 429, or a 5xx that a browser does not get): the site refuses robots. Open it in a browser once to be sure.
- not opened: the network rules of this machine do not allow the site. This says nothing about the link.
"""
import argparse
import concurrent.futures as cf
import json
import re
import sys
import urllib.error
import urllib.request

from common import SITE

UA = "Mozilla/5.0 (compatible; wob-prep-link-check/1.0)"
ROBOTS = "refuses robots"
NOT_ALLOWED = "not allowed from this machine"


def collect():
    urls = {}

    def walk(obj, where):
        if isinstance(obj, dict):
            for v in obj.values():
                walk(v, where)
        elif isinstance(obj, list):
            for v in obj:
                walk(v, where)
        elif isinstance(obj, str) and obj.startswith(("http://", "https://")):
            urls.setdefault(obj, where)

    for f in sorted((SITE / "data").glob("*.json")):
        walk(json.loads(f.read_text(encoding="utf-8")), f"data/{f.name}")
    for f in sorted(SITE.rglob("*.html")):
        for u in re.findall(r'href="(https?://[^"]+)"', f.read_text(encoding="utf-8")):
            urls.setdefault(u.replace("&amp;", "&"), str(f.relative_to(SITE)))
    return urls


def fetch(url, ua):
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": ua})
            with urllib.request.urlopen(req, timeout=25) as r:
                return r.status, ""
        except urllib.error.HTTPError as e:
            if method == "HEAD" and e.code in (403, 405, 501):
                continue
            return e.code, e.reason
        except Exception as e:  # noqa: BLE001
            if "Tunnel connection failed" in str(e):  # the proxy of a cloud session said no, not the site
                return 0, NOT_ALLOWED
            if method == "HEAD":
                continue
            return 0, str(e)[:80]
    return 0, "no answer"


def check(url):
    code, why = fetch(url, UA)
    if code >= 500:
        # Some sites refuse robots with a 5xx (ukmt.org.uk answers 502). If a plain browser name gets the page, it is not broken.
        again, _ = fetch(url, "Mozilla/5.0")
        if 200 <= again < 400:
            return code, ROBOTS
    return code, why


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out")
    args = ap.parse_args()
    urls = collect()
    broken, blocked, closed = [], [], []
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        for url, (code, why) in zip(urls, pool.map(check, urls)):
            if code in (401, 403, 429, 999) or why == ROBOTS:
                blocked.append((url, code, urls[url]))
            elif why == NOT_ALLOWED:
                closed.append((url, why, urls[url]))
            elif not (200 <= code < 400):
                broken.append((url, code or why, urls[url]))
    if urls and len(broken) + len(closed) == len(urls) and all(isinstance(c, str) for _, c, _ in broken):
        print("No internet from here: every link failed to connect, so nothing was checked. Run it in CI or on a laptop.")
        return 0
    lines = [f"# Link check: {len(urls)} links, {len(broken)} broken, {len(blocked)} blocked, {len(closed)} not opened", ""]
    for title, rows in (("Broken (fix these)", broken), ("Blocked for robots (check by hand)", blocked),
                        ("Not opened: this machine may not visit these sites (do not change the links)", closed)):
        if rows:
            lines += [f"## {title}", ""] + [f"- {u} ({c}) in {w}" for u, c, w in rows] + [""]
    report = "\n".join(lines)
    print(report)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(report + "\n")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
