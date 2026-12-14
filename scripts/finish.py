#!/usr/bin/env python3
"""Publish a finished lesson or solution: mark it ready, and add it to "What's new".

    python3 scripts/finish.py G1          (make finish ID=G1)
    python3 scripts/finish.py CP-2019     (make finish ID=CP-2019)

It reads the toolbox line from the page, sets the status to "ready", adds a line to
site/data/changelog.json under today's date, and runs the checks. If the checks fail,
it puts the status back to "draft".
"""
import re
import subprocess
import sys

from common import ROOT, SITE, load, save, today


def toolbox_of(rel):
    html = (SITE / rel).read_text(encoding="utf-8")
    m = re.search(r'<p class="toolbox">(.*?)</p>', html, re.S)
    if not m:
        sys.exit(f"site/{rel} has no <p class=\"toolbox\"> line.")
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(1))).strip()


def add_change(text, href):
    log = load("changelog")
    date = today().isoformat()
    entry = next((e for e in log["entries"] if e["date"] == date), None)
    if entry is None:
        entry = {"date": date, "items": []}
        log["entries"].append(entry)
    if not any(i.get("href") == href for e in log["entries"] for i in e["items"]):
        entry["items"].append({"text": text, "href": href})
    log["entries"].sort(key=lambda e: e["date"])
    save("changelog", log)


SITE_HREF = [None]


def remove_change(href):
    log = load("changelog")
    for e in log["entries"]:
        e["items"] = [i for i in e["items"] if i.get("href") != href]
    log["entries"] = [e for e in log["entries"] if e["items"]]
    save("changelog", log)


def main(item_id):
    if item_id.startswith("CP-"):
        data = load("papers")
        p = next((x for x in data["papers"] if x["id"] == item_id), None)
        if not p or not p.get("ownSolution"):
            sys.exit(f"{item_id} has no solution file yet. Start one: make solution ID={item_id}")
        toolbox_of(p["ownSolution"])
        p["ownSolutionStatus"] = "ready"
        save("papers", data)
        add_change(f"English solution: closing problem {p['year']}", p["ownSolution"])
        SITE_HREF[0] = p["ownSolution"]
        undo = lambda: (p.__setitem__("ownSolutionStatus", "draft"), save("papers", data))
    else:
        data = load("units")
        u = next((x for x in data["units"] if x["id"] == item_id), None)
        if not u or not u.get("file"):
            sys.exit(f"{item_id} has no lesson file yet. Start one: make lesson ID={item_id}")
        u["toolbox"] = toolbox_of(u["file"])
        u["status"] = "ready"
        save("units", data)
        add_change(f"Lesson {u['id']}: {u['title']}", u["file"])
        SITE_HREF[0] = u["file"]
        undo = lambda: (u.__setitem__("status", "draft"), save("units", data))
    subprocess.run([sys.executable, str(ROOT / "scripts" / "status.py")], cwd=ROOT)
    result = subprocess.run([sys.executable, str(ROOT / "scripts" / "validate.py")], cwd=ROOT)
    if result.returncode != 0:
        undo()
        remove_change(SITE_HREF[0])
        subprocess.run([sys.executable, str(ROOT / "scripts" / "status.py")], cwd=ROOT)
        sys.exit(f"\n{item_id} is not ready: fix the errors above, then run make finish ID={item_id} again. (Status is back to draft.)")
    print(f"\n{item_id} is ready and listed under What's new. Commit it.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
