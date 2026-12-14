#!/usr/bin/env python3
"""Start a new lesson or a new English solution from its template.

    python3 scripts/new.py lesson C2            (make lesson ID=C2)
    python3 scripts/new.py solution CP-2019     (make solution ID=CP-2019)

It copies the template, fills in the names, and marks the item "draft" in the data.
When the page is written, run:  python3 scripts/finish.py <ID>   (make finish ID=...)
"""
import re
import sys

from common import SITE, load, save, solution_file

STOP = {"a", "an", "the", "and", "or", "of", "to", "in", "on", "by", "with", "for", "without"}


def slugify(title):
    words = [w for w in re.findall(r"[a-z0-9]+", title.lower()) if w not in STOP]
    return "-".join(words[:2]) or "lesson"


def new_lesson(uid):
    data = load("units")
    unit = next((u for u in data["units"] if u["id"] == uid), None)
    if unit is None:
        sys.exit(f"No unit {uid} in site/data/units.json.")
    if unit.get("file"):
        sys.exit(f"{uid} already has a file: site/{unit['file']} (status: {unit['status']}).")
    track = next(t for t in data["tracks"] if t["id"] == unit["track"])
    rel = f"lessons/{unit['track']}-{unit['order']}-{slugify(unit['title'])}.html"
    html = (SITE / "lessons" / "_template.html").read_text(encoding="utf-8")
    html = re.sub(r"<!--\s*LESSON TEMPLATE.*?-->\n", "", html, flags=re.S)
    for key, value in {"UNIT_ID": uid, "LESSON_TITLE": unit["title"], "TRACK_ID": track["id"], "TRACK_NAME": track["name"],
                       "LEVEL": str(unit["level"]), "GOAL_FROM_UNITS_JSON": unit["goal"]}.items():
        html = html.replace(key, value)
    (SITE / rel).write_text(html, encoding="utf-8")
    unit["file"], unit["status"] = rel, "draft"
    save("units", data)
    print(f"Created site/{rel} (draft).")
    print(f"  Toy idea:    {unit['toy']}")
    print(f"  Must cover:  {', '.join(unit['core'])}")
    print(f"  Widget idea: {unit['widgetIdea']}")
    print(f"  Before this: {', '.join(unit['prereq']) or 'nothing'}")
    print(f"Next: write it (docs/CONTENT_GUIDE.md), then: make finish ID={uid}")


def new_solution(pid):
    data = load("papers")
    paper = next((p for p in data["papers"] if p["id"] == pid), None)
    if paper is None or "ownSolution" not in paper:
        sys.exit(f"{pid} does not need our own solution (see 'ownSolution' in site/data/papers.json).")
    if paper.get("ownSolution"):
        sys.exit(f"{pid} already has a file: site/{paper['ownSolution']}.")
    rel = solution_file(paper)
    html = (SITE / "solutions" / "_template.html").read_text(encoding="utf-8")
    html = re.sub(r"<!--\s*SOLUTION TEMPLATE.*?-->\n", "", html, flags=re.S)
    html = html.replace("PAPER_ID", pid).replace("YEAR", str(paper["year"]))
    (SITE / rel).write_text(html, encoding="utf-8")
    paper["ownSolution"], paper["ownSolutionStatus"] = rel, "draft"
    save("papers", data)
    print(f"Created site/{rel} (draft).")
    print(f"  Official English problem: {paper['links']['en']['problems']}")
    print("Next: solve it yourself, check the answers, write it (docs/CONTENT_GUIDE.md), then: make finish ID=" + pid)


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("lesson", "solution"):
        sys.exit(__doc__)
    (new_lesson if sys.argv[1] == "lesson" else new_solution)(sys.argv[2])
