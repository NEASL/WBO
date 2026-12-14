# WOB 2027 prep

A clean, visual study site for the **Mathematical Olympiad for Companies (WOB)** on 29 January 2027, with a company round on 13 January 2027.

- **A 45-day plan:** short lessons with pictures and things to click, real past problems, and ten timed mock exams.
- **English only.**
- **New content every day:** an AI agent writes the next lessons each night, checks them, and publishes them. Home shows them under "What's new".
- **No accounts:** your progress stays in your browser. Use "Export backup" on Home now and then.

| Page | What it does |
|---|---|
| Home | What's new, countdown, your next step, progress, where you lose points |
| Plan | The 45 days; tick tasks as you go |
| Topics | 7 tracks of lessons, simple to exam level; your toolbox |
| Practice | 272 real past problems by topic and level; right/wrong and notes |
| Exams | All papers by round and year; start a mock |
| Mock | 60 + 20 minute timer, answer sheet, marking, score chart |
| Sources | Books, sites and reports |

## Set it up (once, about 15 minutes)

**1. Make a repository on GitHub.** Name it, for example, `wob-prep`. Public is simplest: GitHub Pages on a private repository needs a paid GitHub plan.

**2. Upload the files** from a terminal (this also uploads the hidden `.github` folder, which a drag-and-drop upload can miss):

```bash
cd wob-prep
git init -b main
git add -A
git commit -m "WOB prep foundation"
git remote add origin https://github.com/<your-user>/wob-prep.git
git push -u origin main
```

**3. Turn on the website.** In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Then open the **Actions** tab, open "Check and publish", and press **Re-run all jobs** (or push any change). When it is green, the site is at `https://<your-user>.github.io/wob-prep/`.

**4. Turn on the daily runs.** The agent needs one secret. Choose one:
- **With a Claude subscription:** install Claude Code on your computer, run `claude setup-token`, and copy the token it prints.
  Add it in **Settings → Secrets and variables → Actions → New repository secret**, name `CLAUDE_CODE_OAUTH_TOKEN`.
- **With an API key** (paid per use, from console.anthropic.com): add it as `ANTHROPIC_API_KEY` in the same place.

**5. Start the first run by hand.** **Actions → Daily agent run → Run workflow.** It takes up to two hours. When it is green, open the site: Home → "What's new". After that it runs by itself every night (03:17 UTC, 04:17 in the Netherlands).

## Every day

- Open the site. Read "What's new", then do "Next step".
- If a daily run fails, GitHub emails you. The live site stays as it was. The failed work is kept on a branch named `agent-failed-<date>`; the next run starts again.
- To check the daily runs: the **Actions** tab. Where things stand: [`docs/STATUS.md`](docs/STATUS.md) (done, next, open questions). What each session did: [`docs/SESSION_LOG.md`](docs/SESSION_LOG.md).
- Light or dark: the round button at the top right switches between Auto (like your device), Light and Dark.

## Work on it yourself, or with an AI on your computer

```bash
make setup        # once: a .venv with the test tools
make serve        # preview at http://localhost:8000
make next         # what to do next
make check        # all checks, before every commit
make push         # end of a session: sync, check, push to main (the site updates)
```

To start an AI session (for example Claude Code) in this folder, say: **"Read PROMPT.md and do what it says."** The session reads [`docs/STATUS.md`](docs/STATUS.md) to see where the last one stopped, does the next items, tests everything, writes the session log, and pushes to `main`.

**Claude Code on the web needs write access** to push: install the Claude GitHub App on this repository (github.com/apps/claude). Without it, a session can only commit locally, and it will tell you so.

## For agents

Start with [`AGENTS.md`](AGENTS.md). Then:
[`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) (writing) ·
[`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) (look) ·
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (code, data, workflows) ·
[`docs/STUDY_PLAN.md`](docs/STUDY_PLAN.md) (the plan) ·
[`docs/BACKLOG.md`](docs/BACKLOG.md) (features, log) ·
[`docs/DECISIONS.md`](docs/DECISIONS.md) ·
[`docs/PARKED.md`](docs/PARKED.md) ·
[`docs/research/sources.md`](docs/research/sources.md).

## Credits

Past papers and solutions © Stichting Nederlandse Wiskunde Olympiade, [wiskundeolympiade.nl](https://www.wiskundeolympiade.nl). This site links to them and does not copy them. Topic labels, levels, lessons, examples and our own solutions are written for this site.
