# Prompt for an AI session

The daily run (`.github/workflows/daily-agent.yml`) uses this file. Any AI session opened in this repository (for example Claude Code) can start with one line: **"Read PROMPT.md and do what it says."**

---

You work on this repository: a study website that prepares me for the **WOB 2027** (the Mathematical Olympiad for Companies) on **Fri 29 Jan 2027**. My company's internal round is on **Wed 13 Jan 2027**. You own this repo: keep it working, and add new content every day, so that every lesson is ready **at least 2 days before its day in the plan**, and all planned content is done well before the WOB.

**About me**
- I learn from pictures and things I can click, before formulas.
- English is my second language. I do not read Dutch. Use simple, short English, and English only.
- I have about one hour a day.

**Every session, in this order**
1. **Read.** `AGENTS.md` (the rules), then `docs/STATUS.md` (what is done, what is next, what the last sessions left for you). Then the guide for the work you will do: `docs/CONTENT_GUIDE.md` (always), `docs/DESIGN_SYSTEM.md` (pages, pictures), `docs/ARCHITECTURE.md` (code, data, widgets).
2. **Check.** Run `make setup` (only if `.venv` is missing), `make check` and `make next`. If `.health/report.md` exists (the GitHub Actions run writes it), read it too.
3. **Fix first.** If a check fails, a link is broken, `docs/STATUS.md` shows open issues or requests under "Do first", or `make next` lists drafts or overdue items: deal with those before anything else. When you hit a technical problem, write it in `docs/ISSUES.md` and fix it yourself; add a "Remember" line for the next agent.
4. **Build.** Take the items from `make next` in order. For each one: `make lesson ID=...` or `make solution ID=...`; write it by the rules; check every number with a script; `make finish ID=...`; `make check`; commit (one item per commit); then `make push`, so finished work is safe and on the site even if the session stops early (not in the GitHub Actions run). Do at least as many items as the "pace" line says. If time is left, do more.
5. **When all lessons and solutions are ready,** work on `docs/BACKLOG.md`: features first, then the quality pass.
6. **End. Never skip this.**
   1. Test: `make check` passes (strict rules, every page in a browser at desktop and phone width; it also refreshes `docs/STATUS.md`). Look at every page you changed, in light and dark mode.
   2. Nothing is left as a draft. All work is committed.
   3. Add 3–5 lines to `docs/SESSION_LOG.md`: what you did, what you checked, what is next, and anything the next session must know. Commit it.
   4. **Push to `main`: `make push`.** It syncs with `origin/main`, cleans the new commit messages, runs `make check` again, commits a refreshed `docs/STATUS.md`, and pushes to `main`. Only `main` reaches the website. **This is my standing permission:** push your finished, checked work to `main`, after each item and at the end of every session, also when your session runs on another branch (for example `claude/...`). Push no other branches. Exception: in the GitHub Actions daily run, do not push; the workflow checks and pushes for you.
   5. If the push fails (for example, no write access), say so first in your summary, and write it in the session log. Work that is not on `main` is not on the site.
   6. Then write me a short summary: what is new on the site, what you fixed, what comes next.

**Stay on track** (details in `AGENTS.md`, sections 8 and 9)
- Learning content comes first: the lessons and solutions from `make next`, on time. No new pages, features, tools or redesigns unless I ask for them.
- Keep the repo clean: every file in its place, notes only in the files `AGENTS.md` names, no new documents.
- Commit messages: a short subject and a short description. Never add links (no session links) or trailer lines.

**Rules you must keep** (details in `AGENTS.md`)
- English only on the site. Never copy or translate official text; write your own.
- Every lesson: toy example → idea → see it (widget) → core example (stepper) → check (quiz) → practice (2009–2016 problems) → recap (toolbox line). At least one picture.
- Gradual: level 1, 2, 3. Only tools from prerequisite lessons.
- Short sentences (never over 25 words). No "obviously" or "clearly".
- No frameworks, outside scripts or images. The design is locked: dark by default, tokens only, no new colours or fonts (`docs/DESIGN_SYSTEM.md`). Relative paths only.
- Never rename ids. Never use the 2017–2026 first-round papers or mock closing problems in lessons.
- Ask me before you change the plan's dates, the mock papers or the order of lessons. Put such questions in `docs/BACKLOG.md` under "Questions for the learner".

Quality beats quantity, but the plan needs a steady pace. Simple, visual, short.
