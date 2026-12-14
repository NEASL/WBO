# WOB prep: every command an agent or a person needs. Run "make" or "make help".
# Uses .venv/bin/python when it exists (make setup creates it), otherwise python3.

PY := $(if $(wildcard .venv/bin/python),.venv/bin/python,python3)
PORT ?= 8000

.PHONY: help setup serve next status lesson solution finish validate smoke check links push

help:            ## Show the commands
	@grep -E '^[a-z]+:.*## ' Makefile | sed 's/:.*## /\t/' | expand -t 14

setup:           ## Create .venv with Playwright and Chromium (once)
	python3 -m venv .venv
	.venv/bin/pip install --quiet --upgrade pip
	.venv/bin/pip install --quiet -r requirements-dev.txt
	@.venv/bin/python -m playwright install chromium >/dev/null 2>&1 && echo "Chromium installed." || \
	  echo "Could not download Chromium. That is fine if Chrome is installed: the smoke test finds it (or set CHROME_PATH)."
	@echo "Ready. Run: make check"

serve:           ## Preview the site at http://localhost:8000
	cd site && $(PY) -m http.server $(PORT)

next:            ## What to do next, in order
	@$(PY) scripts/next.py

status:          ## Refresh docs/STATUS.md: done, next, open questions, last sessions
	@$(PY) scripts/status.py

lesson:          ## Start a lesson:  make lesson ID=G1
	@$(PY) scripts/new.py lesson $(ID)

solution:        ## Start an English solution:  make solution ID=CP-2019
	@$(PY) scripts/new.py solution $(ID)

finish:          ## Publish a lesson or solution:  make finish ID=G1
	@$(PY) scripts/finish.py $(ID)

validate:        ## Rules, data and local links (fast, no browser)
	@$(PY) scripts/validate.py

smoke:           ## Open every page in headless Chromium
	@$(PY) scripts/smoke_test.py

check:           ## Everything before a commit: refresh STATUS.md, strict rules, every page in a browser
	@$(PY) scripts/status.py
	@$(PY) scripts/validate.py --strict
	@$(PY) scripts/smoke_test.py

links:           ## Open every outside link (needs internet)
	@$(PY) scripts/check_links.py

push:            ## End of a session: sync with main, check everything, push to main
	git fetch origin main
	git rebase origin/main
	@$(MAKE) --no-print-directory check
	@test -z "$$(git status --porcelain)" || { echo "Uncommitted changes (make check may have refreshed docs/STATUS.md). Commit them, then run make push again."; exit 1; }
	git push origin HEAD:main
