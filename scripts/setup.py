#!/usr/bin/env python3
"""Set up the check tools once: a .venv with Playwright and a browser for the smoke test.

    python3 scripts/setup.py        (make setup)

- On a machine that already has a browser for Playwright (for example a Claude Code cloud
  session: PLAYWRIGHT_BROWSERS_PATH with a chromium-* folder, and Playwright for Node), it installs
  the same Playwright version for Python and downloads nothing.
- Everywhere else it installs requirements-dev.txt and tries to download Chromium.
Standard library only. Safe to run again.
"""
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VENV = ROOT / ".venv"
PY = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def run(*cmd, quiet=False):
    return subprocess.run(cmd, cwd=ROOT, capture_output=quiet, text=True).returncode == 0


def preinstalled_version():
    """The Playwright version that matches a browser already on this machine, or None."""
    root = pathlib.Path(os.environ.get("PLAYWRIGHT_BROWSERS_PATH") or "/opt/pw-browsers")
    if not any(root.glob("chromium-*")):
        return None
    try:
        out = subprocess.run(["node", "-e", "console.log(require('playwright/package.json').version)"],
                             capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        return None
    version = out.stdout.strip()
    return version if out.returncode == 0 and version[:1].isdigit() else None


def main():
    if not PY.exists():
        print("Creating .venv ...")
        if not run(sys.executable, "-m", "venv", str(VENV)):
            return 1
    run(str(PY), "-m", "pip", "install", "--quiet", "--upgrade", "pip", quiet=True)
    version = preinstalled_version()
    if version and run(str(PY), "-m", "pip", "install", "--quiet", f"playwright=={version}"):
        print(f"Using the browser that is already installed (Playwright {version}). Nothing to download.")
    else:
        if not run(str(PY), "-m", "pip", "install", "--quiet", "-r", "requirements-dev.txt"):
            return 1
        if run(str(PY), "-m", "playwright", "install", "chromium", quiet=True):
            print("Chromium installed.")
        else:
            print("Could not download Chromium. That is fine if Chrome is installed: the smoke test finds it (or set CHROME_PATH).")
    print("Ready. Run: make check")
    return 0


if __name__ == "__main__":
    sys.exit(main())
