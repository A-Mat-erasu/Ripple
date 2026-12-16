# Ripple: team plan

**Idea:** when a Jira issue is resolved or changes scope, Ripple finds the Confluence pages
that are now wrong (with the quoted sentence, the evidence and a suggested fix) and the
Jira issues that depend on it. A human approves; Ripple applies the fix. Rovo is the chat
front door and the approve/apply layer.

**Person A** (owner of the Forge app, has the CLI): backend, deploys, Rovo.
**Person B** (frontend and story, no CLI): panel UI, demo data, submission.

## How we work together

- Folder ownership: A owns `src/resolvers`, `src/services`, `src/triggers`, `manifest.yml`.
  B owns `src/frontend`, `docs/`, and the submission material.
- `docs/CONTRACT.md` is the shared agreement. Change it before changing the shape of data.
- B works on a branch (`b/ui`, `b/demo-data`, ...) and pushes. A checks out that branch,
  runs `forge tunnel` (code changes hot-reload; restart the tunnel after any manifest
  change) or `forge deploy`, and sends B a screenshot or screen recording.
- B can design with fake data: set `USE_MOCK = true` in `src/frontend/index.jsx`. A can
  deploy the branch like that to review it. Set it back to `false` before merging.
- Small commits, merge to `main` often. If both need the manifest, tell each other first.

## Phase 1: walking skeleton (do this first)

Goal: **resolving an issue makes a record appear in the Ripple panel.** No AI yet.

### Person A, in order

1. Copy these files over the repo, then `npm install`.
2. `forge lint`. Fix any manifest errors (this skeleton was not validated against the CLI).
3. `forge deploy`, then `forge install --upgrade` (we added scopes and a trigger, so a
   plain deploy is not enough). Install on Jira. Confluence comes in phase 3.
4. Open any issue. The Ripple panel should say "Nothing affected yet". Click **Create
   sample impact (dev only)**. A card should appear. Click Approve and Dismiss: the
   status should change and survive a refresh.
5. Resolve an issue. Wait up to ~3 minutes, then reload it. Run `forge logs` and look for
   `ripple: issue updated event`. **Confirm where the issue key is in the event**
   (the code assumes `event.issue.key`) and that the panel really gets it from
   `context.extension.issue.key` (check the browser console log `ripple: panel context.extension`).
   If either is different, fix it and tell B.
6. Tell B it works.

### Person B, in parallel

1. Read the Codegeist rules and submission form. Write the deadline and the mandatory
   requirements (Rovo? Runs on Atlassian? video length?) at the top of this file.
2. Search the Atlassian Marketplace and past Codegeist entries for similar apps
   (doc drift, stale docs, dependency detection). Note what they do and how we differ.
3. Build the **demo site content** (shared with A, who needs it for phase 2):
   - Confluence space with about 8 pages: 3 that really describe the changed behaviour,
     2 that mention it only in passing, 3 unrelated decoys (to prove we do not over-flag).
   - Jira project with the change issue (for example "Raise workspace limit from 50 to 100
     users"), 2 dependent issues, and some unrelated ones.
   - Write down the expected result ("these 3 pages, these 2 issues") so we can test the AI.
4. Improve the panel with `USE_MOCK = true`: spacing, wording, empty and long-text cases.
   Components allowed are listed in `AGENTS.md`. Keep it in UI Kit.
5. Add yourself a notes file for the demo story (the 3-minute flow).

## Phase 2: real intelligence

- **A:** add the `llm` module to the manifest early (adding Forge LLMs later is a major
  version upgrade needing admin approval; confirm in the Forge LLM docs). Gather: read the
  changed issue (Jira REST) and search Confluence (CQL) and Jira (JQL) for related items.
  Judge: call `@forge/llm` with a prompt that must return JSON in the contract shape and
  must quote both `oldText` and `evidence`; drop any finding that lacks them. Replace the
  sample record in `src/triggers/issue-updated.js` with the real pipeline. Test against
  B's demo data.
- **B:** turn A's real outputs into good UI: confidence or reasoning display if A adds
  it, better empty and error states, loading feedback. Review false alarms and missed
  pages and report them to A with examples.

## Phase 3: act and ask

- **A:** `applyDocFix` resolver (Confluence update, needs a write scope and the Confluence
  install), `rovo:agent` with actions (ask, approve and apply), Docs Health calculation
  (uses `listImpacts`).
- **B:** Confluence page marker module, Docs Health view with the chart components, "Ask
  Ripple" button using the Rovo bridge (`rovo.open()`; check the docs for the exact API).

## Phase 4: dependencies (only if phase 3 is solid)

Second judge pass for `issueImpacts`; the Issues tab already exists.

## Phase 5: polish and submit

Remove the dev helper (`seedSampleImpact` and its button), review scopes (request only
what is used), write the README, record the demo video, fill in the submission.

## Things to verify (not confirmed yet)

- Exact manifest keys (`forge lint` will tell you).
- Where Jira puts the issue key in the trigger event and in the panel context.
- Whether judges' test sites have both Jira and Confluence.
- Whether the `-next` pre-release package versions in `package.json` came from the Forge
  template on purpose. If they cause trouble, try the latest stable versions.
