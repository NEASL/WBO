#!/usr/bin/env python3
"""What to do next, in order. The single to-do list for every session.

    python3 scripts/next.py                 (make next)
    python3 scripts/next.py --today 2026-12-20

It reads the data (site/data/*.json), not a hand-written list, so it is never out of date.
Order: drafts to finish, then open lessons and solutions by the plan day that needs them.
"""
import argparse
import datetime as dt

from common import load, today


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--today")
    ap.add_argument("--limit", type=int, default=8)
    args = ap.parse_args()
    now = today(args.today)
    plan = {d["id"]: d for d in load("plan")["days"]}
    units = load("units")["units"]
    papers = load("papers")["papers"]
    events = load("config")["events"]
    due = lambda day_id: dt.date.fromisoformat(plan[day_id]["date"])

    drafts, todo = [], []
    for u in units:
        if u["status"] == "draft":
            drafts.append(f"Lesson {u['id']} {u['title']}  (site/{u['file']})  ->  finish it: make finish ID={u['id']}")
        elif u["status"] == "planned":
            todo.append((due(u["planDay"]), f"Lesson {u['id']} {u['title']}", f"make lesson ID={u['id']}", u["planDay"]))
    for p in papers:
        if "ownSolution" not in p:
            continue
        if p.get("ownSolutionStatus") == "draft":
            drafts.append(f"English solution {p['id']}  (site/{p['ownSolution']})  ->  finish it: make finish ID={p['id']}")
        elif p.get("ownSolutionStatus") != "ready" and p.get("planDay"):
            todo.append((due(p["planDay"]), f"English solution of closing problem {p['year']}", f"make solution ID={p['id']}", p["planDay"]))
    todo.sort()

    day_no = next((d["day"] for d in plan.values() if d["date"] == now.isoformat()), None)
    print(f"WOB prep: what to do next ({now.strftime('%a %d %b %Y')}{f', plan Day {day_no}' if day_no else ''})")
    for e in events:
        left = (dt.date.fromisoformat(e["date"]) - now).days
        if left >= 0:
            print(f"  {e['name']}: {left} days")
    print()
    if drafts:
        print("FINISH FIRST (work left as draft):")
        for d in drafts:
            print(f"  - {d}")
        print()
    if not todo:
        print("All planned lessons and solutions are ready.")
        print("Next: the features in docs/BACKLOG.md (section 'Features'), then the quality pass (docs/BACKLOG.md).")
        return
    late = [t for t in todo if t[0] <= now]
    if late:
        print("OVERDUE OR DUE TODAY (do these first):")
        for d, what, cmd, day in late:
            print(f"  - {what}  (needed {d.strftime('%a %d %b')}, {day})  ->  {cmd}")
        print()
    print("NEXT, in order:")
    for i, (d, what, cmd, day) in enumerate([t for t in todo if t[0] > now][: args.limit], 1):
        print(f"  {i}. {what:52} needed by {d.strftime('%a %d %b')} ({day})  ->  {cmd}")
    # Pace: each item should be ready at least 2 days before it is needed.
    rate = 0.0
    for i, (d, *_rest) in enumerate(todo, 1):
        rate = max(rate, i / max(1, (d - now).days - 1))
    print()
    print(f"Open: {sum(1 for t in todo if t[1].startswith('Lesson'))} lessons, {sum(1 for t in todo if 'solution' in t[1])} solutions.")
    print(f"Pace needed: about {max(1, round(rate + 0.49))} item(s) per day to stay 2 days ahead of the plan.")


if __name__ == "__main__":
    main()
