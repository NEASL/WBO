# WOB 2027 prep

A visual study site for the **Mathematical Olympiad for Companies (WOB)** on Fri 29 Jan 2027, with the company round on Wed 13 Jan 2027. A 45-day plan with short lessons you can click, 342 real past problems and ten timed mocks. English only.

**Pages:** Home (next step, progress) · Plan (45 days) · Topics (lessons) · Practice (past problems) · Exams (all papers) · Mock (timer and marking) · Sources. The site is dark; the moon button at the top right switches to light and back. The time left until the internal round and the WOB updates by itself. Your progress stays in your browser: use **Export backup** on Home now and then, and before a break. (Safari can delete the data of a site that you do not open for 7 days.)

## Every day

- Open the site. Read "What's new", then do "Next step".
- Where things stand: [`docs/STATUS.md`](docs/STATUS.md). What each session did: [`docs/SESSION_LOG.md`](docs/SESSION_LOG.md).
- Something unclear, or a wish? Add a line under **Requests from the learner** in [`docs/BACKLOG.md`](docs/BACKLOG.md). The next session does it first.

## New content comes from AI sessions

Start a session (for example Claude Code) in this repository with one line: **"Read PROMPT.md and do what it says."**
The session reads `docs/STATUS.md`, writes the next lessons, tests everything, logs its work and pushes to `main`. A push to `main` publishes the site.
Claude Code needs the Claude GitHub App on this repository to push.

## One-time setup

- **Website:** Settings → Pages → Build and deployment → Source: **GitHub Actions**. The site is at `https://<user>.github.io/<repo>/`.
- **Optional nightly run in GitHub Actions** (`.github/workflows/daily-agent.yml`): add the secret `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`) or `ANTHROPIC_API_KEY`. Without it, that run is skipped. If its checks fail, the work goes to a branch `agent-failed-<date>` and the site stays as it was.

## Commands

```bash
make setup   # once: the test tools in .venv
make serve   # preview at http://localhost:8000
make next    # what to do next
make check   # all checks
make push    # end of a session: sync, check, push to main
```

Agents: start with [`AGENTS.md`](AGENTS.md).

## Credits

Past papers and solutions © Stichting Nederlandse Wiskunde Olympiade, [wiskundeolympiade.nl](https://www.wiskundeolympiade.nl). This site links to them and does not copy them. Topic labels, levels, lessons, examples and our own solutions are written for this site.
