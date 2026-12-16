# Ripple

An Atlassian Forge app (Codegeist 2026). When Jira work changes, Ripple finds the
Confluence pages that are now wrong and the Jira issues that depend on it, shows the
evidence, and helps you fix them. A Rovo agent lets you ask questions and approve fixes.

Status: phase 1 (walking skeleton). See [docs/PLAN.md](docs/PLAN.md) for the plan and who
does what, and [docs/CONTRACT.md](docs/CONTRACT.md) for the data shape shared by backend
and frontend.

## Layout

| Path | What | Owner |
|---|---|---|
| `manifest.yml` | Forge modules, scopes, runtime | A |
| `src/triggers/` | Runs when a Jira issue is updated | A |
| `src/resolvers/` | Backend calls used by the panel | A |
| `src/services/` | Storage and shared backend logic | A |
| `src/frontend/` | The Jira issue panel (UI Kit) | B |
| `docs/` | Plan and contract | both |

## Commands (run by the app owner)

```
npm install
forge lint
forge deploy
forge install --upgrade   # needed when scopes or modules change
forge tunnel              # hot-reload code changes (restart after manifest changes)
forge logs
```

See [Forge docs](https://developer.atlassian.com/platform/forge/).
