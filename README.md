# 5 AI agents, 1 app: Claude Code agent teams

![TaskBoard, light theme](docs/taskboard-light.png)

*The reference build on the `solution` branch: what the team should end up with.*

<details><summary>Dark theme</summary>

![TaskBoard, dark theme](docs/taskboard-dark.png)

</details>

Demo for the Thetips4you video **"5 AI Agents Built This App: Claude Code Agent Teams"**.
One lead and 4 teammates (backend, frontend, tester, devops) build **TaskBoard**, a small kanban app, in parallel.

- `main` = the starter you give the team: spec, rules, settings, hook and the prompt.
- `solution` = one finished result, so you can compare (`git checkout solution`).

## What you need

- Claude Code (a Claude plan or an API account), Node.js 20+, Git.
- Agent teams are **experimental** and use **significantly more tokens** than one session. Start small.

## Run it

```bash
git clone https://github.com/shazforiot/claude-agent-teams-demo
cd claude-agent-teams-demo
claude
```

1. `.claude/settings.json` already switches agent teams on (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`),
   pre-approves `npm test` / `npm start` and file edits, and adds a `TaskCompleted` hook.
2. Paste the prompt from [`prompts/team-prompt.md`](prompts/team-prompt.md).
3. Watch the agent panel under the prompt:
   - **Up / Down** select a teammate, **Enter** open it and message it directly, **Esc** back.
   - **Ctrl+T** toggles the shared task list, **x** stops the selected teammate.
4. When the lead reports back: `npm test`, then `npm start` and open http://localhost:3000.

Split panes (one pane per agent) need tmux or iTerm2: `claude --teammate-mode tmux`.
They don't work in VS Code's terminal, Windows Terminal or Ghostty; the default in-process mode works everywhere.

## Files

| File | Why it matters |
|---|---|
| `SPEC.md` | The contract every teammate builds against (API table, UI, tests, DevOps). |
| `CLAUDE.md` | Loaded by every teammate: who owns which files (no two agents edit the same file). |
| `prompts/team-prompt.md` | The spawn prompt: 4 named teammates, Sonnet each, about 5 tasks each. |
| `.claude/settings.json` | Agent teams flag, pre-approved commands, the `TaskCompleted` hook. |
| `.claude/hooks/require-tests.sh` | Blocks "task completed" (exit 2) while `npm test` fails, and tells the teammate why. |

## Tips (from the official docs)

- 3-5 teammates is the sweet spot; give each its own files.
- If the lead starts coding itself: "Wait for your teammates to complete their tasks before proceeding".
- Stop a teammate by name: "Ask the tester teammate to shut down".
- No nested teams, one team per session, and `/resume` doesn't bring in-process teammates back.

Docs: https://code.claude.com/docs/en/agent-teams

MIT licensed. Video: Thetips4you on YouTube.
