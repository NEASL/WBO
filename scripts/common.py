"""Small shared helpers for the scripts. Standard library only."""
import datetime as dt
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
DATA = SITE / "data"


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def save(name, obj):
    (DATA / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def today(arg=None):
    return dt.date.fromisoformat(arg) if arg else dt.date.today()


def solution_file(paper):
    return f"solutions/closing-{paper['year']}.html"
