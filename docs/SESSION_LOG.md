# Session log

One entry per session, **newest at the bottom**. `docs/STATUS.md` shows the last three.

Write 3–5 lines at the end of every session:
- **what you did** (lessons, fixes, features), with the ids;
- **what you checked** (for example: "N1: checked every number by brute force");
- **what is next**, and anything the next session must know (a blocker, a half-done idea, a question).

Start each entry with `- **<date>, <short title>.**` so the status script can find it.

- **14 Dec 2026, foundation.** Built the site (7 pages, 6 widgets), the data (62 papers, 272 tagged problems, 40 units, 45 days), the model lessons S1 and C1, the templates, the checks and the workflows. Checked every answer in S1 and C1 by brute force, and every paper link against the research file. Next: lessons G1 and G2.
- **14 Dec 2026, upload pass.** English only: removed Dutch links and sources (parked in `docs/PARKED.md`); closing problems without an English solution get our own (`make solution`). Added `make` commands, `.venv` setup, `make next`, `make finish`, the link check, "What's new" on Home, strict checks for drafts, and the daily agent workflow. Next: `make next` (G1, G2 first).
- **14 Dec 2026, Day 1 run: G1, G2, N1, N2, UI refresh, handover.** New lessons G1, G2, N1 and N2, with four new widgets (`triangle-angles`, `shear-area`, `place-value`, `factor-tree`) and a shared drag helper; practice lists can now hand-pick problems (`ids=`). Checked every number in the four lessons with scripts (brute force where possible), tested every widget by script (drag, keys, sliders) and looked at all pages in light and dark mode at 1280 and 390 px. At the learner's request: a UI refresh with an Auto / Light / Dark button (D18), `docs/STATUS.md` (generated) and this log for handover, `make push`, and the browser smoke test in `deploy.yml`. The first pushes failed with HTTP 403 until the Claude GitHub App was connected; then everything was pushed to `main` with `make push`. Also: a shorter README, and `make setup` now reuses a browser that is already installed. Next: A1 and A2 (Day 4, new widgets `balance` and `rates`), then L1 and S2 (Day 5).
