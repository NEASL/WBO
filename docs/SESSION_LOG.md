# Session log

One entry per session, **newest at the bottom**. `docs/STATUS.md` shows the last three.

Write 3–5 lines at the end of every session:
- **what you did** (lessons, fixes, features), with the ids;
- **what you checked** (for example: "N1: checked every number by brute force");
- **what is next**, and anything the next session must know (a blocker, a half-done idea, a question).

Start each entry with `- **<date>, <short title>.**` so the status script can find it.

- **14 Dec 2026, foundation.** Built the site (7 pages, 6 widgets), the data (62 papers, 272 tagged problems, 40 units, 45 days), the model lessons S1 and C1, the templates, the checks and the workflows. Checked every answer in S1 and C1 by brute force, and every paper link against the research file. Next: lessons G1 and G2.
- **14 Dec 2026, upload pass.** English only: removed Dutch links and sources (parked in `docs/PARKED.md`); closing problems without an English solution get our own (`make solution`). Added `make` commands, `.venv` setup, `make next`, `make finish`, the link check, "What's new" on Home, strict checks for drafts, and the daily agent workflow. Next: `make next` (G1, G2 first).
- **14 Dec 2026, Day 1 run: G1, G2, N1, N2.** Four lessons with new widgets (`triangle-angles`, `shear-area`, `place-value`, `factor-tree`); practice lists can hand-pick problems (`ids=`). Every number checked by script, every widget tested, all pages seen in light and dark. For the learner: a UI refresh with a theme button, `docs/STATUS.md` for handover, `make push`. Pushed to `main` after the GitHub App was connected (I-001). Next: A1, A2, L1, S2.
- **14 Dec 2026, rules for a clean month.** At the learner's request: commit messages without links or trailers, push only to `main`, `docs/ISSUES.md` for technical problems, "Requests from the learner" in `docs/BACKLOG.md` (shown under "Do first" in STATUS), and AGENTS.md sections 8 and 9 (stay on track, keep the repo clean). `make check` now fails on stray files and bad issue headings. Next: A1 and A2 (Day 4).
- **14 Dec 2026, Day 4 and the plan by day number.** Lessons A1 and A2 with new widgets `balance` and `rates`; every number checked by script. At the learner's request, the Plan page and Home show days by number only (no dates), with a numbered day picker and a Start button on each day (D20). Publishing now retries once (I-002). Next: L1 and S2 (Day 5).
- **14 Dec 2026, design v2.** At the learner's request: dark by default (no automatic theme; a button switches to light), hairline dividers and calmer tints, a menu button under 900 px for phones and the iPad mini, a live countdown on Home, Plan and in the header, the Apple font or self-hosted Inter, and a design lock in `make check` (D21). Smoke test now at 1280, 768 and 390 px. Checked on iPhone and iPad mini in a browser; fixed a menu bug (I-007). Next: L1 and S2 (Day 5).
- **15 Dec 2026, Day 2 run: L1, S2, C2, S5, C3.** Five lessons, each with a new reusable widget: `truth-toggle`, `option-tester`, `number-grid`, `flash-cards`, `pick-orders`. Every number checked by script (all 169 flash cards, every pick-orders case); every page seen wide and narrow, dark and light. The official paper site is blocked here, so practice picks use the `desc` lines (question in BACKLOG, section 6). Next: G3 and G4 (Day 9).
