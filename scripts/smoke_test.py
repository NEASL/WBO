#!/usr/bin/env python3
"""Smoke test: open every page in a headless browser and fail on any JavaScript error.

Setup (once):  make setup        (a .venv with Playwright and Chromium)
Run:           make smoke        (or: .venv/bin/python scripts/smoke_test.py --shots shots)
Options:       --chrome /path/to/chrome   use an installed Chrome instead of the Playwright download
"""
import argparse
import functools
import http.server
import json
import os
import pathlib
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


def pages():
    units = json.loads((SITE / "data" / "units.json").read_text(encoding="utf-8"))["units"]
    papers = json.loads((SITE / "data" / "papers.json").read_text(encoding="utf-8"))["papers"]
    lessons = [u["file"] for u in units if u.get("status") in ("ready", "draft") and u.get("file")]
    solutions = [p["ownSolution"] for p in papers if p.get("ownSolution")]
    views = ["topics.html?view=print"]  # the print view of the toolbox and recaps (F2)
    return ["index.html", "plan.html", "topics.html", "practice.html", "exams.html", "mock.html", "sources.html", *views, *lessons, *solutions]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=str(SITE))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f"http://127.0.0.1:{httpd.server_address[1]}/"


CHROME_GUESSES = [
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
]


def preinstalled():
    """Chromium builds that a cloud machine may already have (PLAYWRIGHT_BROWSERS_PATH), newest first."""
    roots = [os.environ.get("PLAYWRIGHT_BROWSERS_PATH"), "/opt/pw-browsers"]
    found = []
    for root in filter(None, roots):
        found += sorted(pathlib.Path(root).glob("chromium-*/chrome-*/chrome"), reverse=True)
    return list(dict.fromkeys(str(p) for p in found))


def launch(pw, chrome=None):
    """Playwright's own Chromium first; else CHROME_PATH, a pre-installed Chromium, or an installed Chrome."""
    chrome = chrome or os.environ.get("CHROME_PATH")
    if chrome:
        return pw.chromium.launch(executable_path=chrome)
    try:
        return pw.chromium.launch()
    except Exception:  # noqa: BLE001
        for path in preinstalled() + CHROME_GUESSES:
            if pathlib.Path(path).exists():
                print(f"(Using the installed browser at {path})")
                return pw.chromium.launch(executable_path=path)
        raise SystemExit("No browser found. Run: make setup  (or set CHROME_PATH to a Chrome or Chromium binary)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", help="folder for screenshots (desktop and mobile)")
    ap.add_argument("--chrome", help="path to a Chrome or Chromium binary")
    args = ap.parse_args()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright is missing. Run: make setup   (then use make smoke, which uses .venv)")
        return 2

    httpd, base = serve()
    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)
    failures = []
    with sync_playwright() as pw:
        browser = launch(pw, args.chrome)
        for width, tag in ((1280, "desktop"), (768, "tablet"), (390, "mobile")):
            ctx = browser.new_context(viewport={"width": width, "height": 900})
            for path in pages():
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m, e=errors: e.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda exc, e=errors: e.append(str(exc)))
                page.goto(base + path, wait_until="networkidle")
                page.wait_for_timeout(300)
                broken = page.locator('[data-widget][data-mounted="error"]').count()
                waiting = page.locator('[data-widget]:not([data-mounted="true"])').count()
                alerts = page.locator('[role="alert"]').count()
                overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
                problems = errors + ([f"{broken} widget(s) failed"] if broken else []) \
                    + ([f"{waiting} widget(s) did not mount"] if waiting else []) \
                    + ([f"{alerts} error message(s) on the page"] if alerts else []) \
                    + (["page is wider than the screen"] if overflow else [])
                status = "ok" if not problems else "FAIL"
                print(f"[{tag:7}] {status:4} {path}" + ("" if not problems else "  -> " + " | ".join(problems)))
                if problems:
                    failures.append((tag, path, problems))
                if shots:
                    name = path.replace("/", "_").replace(".html", "").replace("?", "_").replace("=", "-")
                    page.screenshot(path=str(shots / f"{name}-{tag}.png"), full_page=True)
                page.close()
            ctx.close()
        browser.close()
    httpd.shutdown()
    print(f"\n{len(failures)} problem page(s)." if failures else "\nAll pages load without errors.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
