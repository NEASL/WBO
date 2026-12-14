# WOB prep: every command an agent or a person needs. Run "make" or "make help".
# Uses .venv/bin/python when it exists (make setup creates it), otherwise python3.

PY := $(if $(wildcard .venv/bin/python),.venv/bin/python,python3)
PORT ?= 8000

.PHONY: help setup serve next status lesson solution finish validate smoke check links push

help:            ## Show the commands
	@grep -E '^[a-z]+:.*## ' Makefile | sed 's/:.*## /\t/' | expand -t 14

setup:           ## Create .venv with Playwright and a browser (once; reuses a pre-installed browser)
	@python3 scripts/setup.py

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

push:            ## End of a session: sync with main, check everything, push to main (and your branch)
	@test -z "$$(git status --porcelain)" || { echo "Commit your work first (git status shows uncommitted changes)."; exit 1; }
	git fetch origin main
	git rebase origin/main
	@$(MAKE) --no-print-directory check
	@if [ -n "$$(git status --porcelain docs/STATUS.md)" ]; then git add docs/STATUS.md && git commit -q -m "Refresh docs/STATUS.md" && echo "Committed the refreshed docs/STATUS.md."; fi
	@test -z "$$(git status --porcelain)" || { echo "make check changed files. Commit them, then run make push again."; exit 1; }
	git push origin HEAD:main
	@b=$$(git rev-parse --abbrev-ref HEAD); if [ "$$b" != main ] && [ "$$b" != HEAD ]; then \
	  git push -u origin "$$b" -q 2>/dev/null && echo "Also pushed branch $$b." || echo "Note: branch $$b was not pushed. That is fine: main has the work."; fi
	@echo "Done: main is up to date. The site publishes in a few minutes (Actions: Check and publish)."
