# Ripple

**Ripple finds the Confluence pages and Jira issues that go stale when a piece of work is finished, shows the evidence, and fixes them after a person approves.**

Built for Atlassian Codegeist 2026 as a Forge app for Jira and Confluence.

## The problem

A ticket like "Raise workspace user limit from 50 to 100" gets marked Done. Nobody remembers that the pricing page, the admin guide and the sales FAQ still say 50, or that the onboarding wizard and the usage dashboard were built around 50. Documentation drifts, and dependent work is built on old assumptions.

## What Ripple does

When a Jira issue is resolved, Ripple automatically:

1. **Finds outdated documentation.** It searches Confluence for pages related to the change and checks each one. A page is flagged only when Ripple can quote the outdated sentence from the page and the matching proof from the ticket.
2. **Finds dependent issues.** It checks the other open issues in the project and flags the ones that rely on the old behaviour, with a reason and the assignee as owner.
3. **Shows the result in a panel on the issue**, under the name **Ripple**, so the team sees it where they already work.
4. **Applies the fix when a person approves it.** Nothing is changed without a click.

## Features

- **Issue panel** on every Jira issue with two tabs: **Docs** and **Issues and teams**.
- **Diff-style doc cards:** what the page says now (struck through), the suggested fix, the evidence from the ticket, the space the page lives in (so same-titled pages in different spaces can be told apart), and a link to open the page.
- **Approve and apply:** edits the sentence on the Confluence page and saves it as a new page version with the message "Updated by Ripple".
- **Dependency cards:** issue, summary, owner, reason, and the suggested link ("is blocked by" the changed issue).
- **Accept link:** creates a real Jira "Blocks" link between the changed issue and the dependent one.
- **Dismiss** on any card. Reviewed cards collapse and keep their status.
- **Evidence rule:** every finding must quote both the page and the ticket. The quotes are verified in code, so a finding the model cannot back up is dropped instead of shown.
- **Fires on resolution only,** so routine edits do not trigger analysis.

## How it works in real time

```
Jira issue is resolved
        |
        v
Forge trigger (avi:jira:updated:issue)       runs only when a resolution is set
        |
        v
Gather   read ticket (summary, description, comments)
         Claude proposes 8-12 search terms
         Confluence CQL search, one query per term, pages ranked by how many terms match
         read the body of up to 12 pages
        |
        v
Judge    Claude checks each page in parallel (one finding per page)
         code verifies the quoted page text and ticket evidence exist
Depends  JQL lists open issues in the same project (up to 50)
         Claude picks the dependent ones, code verifies the quoted evidence
        |
        v
Save     one record per issue in Forge Key-Value Storage (impact:<ISSUE-KEY>)
        |
        v
Panel    the Ripple panel loads the record; a person approves or dismisses
```

Jira delivers update events within about three minutes. After the event arrives, the analysis itself takes roughly 10 seconds in our tests. Reload the issue to see the result.

## Built with

- **Atlassian Forge** (Node.js runtime, no external servers or network calls)
- **Forge UI Kit** (`@forge/react`) for the issue panel module `jira:issuePanel`
- **Forge LLM** (`@forge/llm`, Claude) for search-term generation and judging
- **Forge Key-Value Storage** (`@forge/kvs`) for impact records
- **Forge product triggers** (`avi:jira:updated:issue`)
- **Forge Resolver and Bridge** (`@forge/resolver`, `@forge/bridge`) to connect the panel to the backend
- **Jira Cloud REST API v3** (issue read, JQL search, issue links)
- **Confluence Cloud REST APIs** (CQL search, v2 pages read and update, v2 spaces)
- **ESLint** for linting

## Permissions

| Scope | Why |
|---|---|
| `read:jira-work` | Read the resolved issue, its comments, and other open issues |
| `write:jira-work` | Create the issue link when a person accepts a dependency |
| `read:page:confluence`, `read:content-details:confluence` | Search and read pages |
| `read:space:confluence` | Show which space a page is in |
| `read:user:confluence` | Required with the page and content read scopes |
| `write:page:confluence` | Update a page after a person approves the fix |
| `storage:app` | Store impact records |

Reads for analysis run as the app. **Changes to pages and issue links run as the person who clicked Approve,** so Ripple cannot edit anything that person is not allowed to edit.

## Try it

The install link and testing steps are in the Codegeist submission. To reproduce the demo on your own site:

1. Install Ripple on a site with **Jira and Confluence**.
2. Create a Confluence space with these pages, each sentence typed as plain text in its own paragraph:
   - *Plan limits and pricing:* "Each workspace can have up to 50 users."
   - *Admin guide: inviting users:* "You cannot invite more than 50 people to a workspace."
   - *Sales FAQ:* "A workspace supports a maximum of 50 members."
   - Decoys: *Onboarding checklist* (mentions the limit without a number) and *Expense policy* ("Claims under 50 dollars do not need approval.").
3. In a Jira project, create:
   - **Raise workspace user limit from 50 to 100**, with the description "Increase the maximum number of users per workspace on the Team plan from 50 to 100."
   - **Onboarding wizard: allow inviting the whole team**, "The invite step stops at 50 users, which matches the current workspace limit."
   - **Admin dashboard: show seats used**, "The progress bar assumes a maximum of 50 users."
   - An unrelated issue, for example a holiday calendar update.
4. Move the first issue to **Done**, wait up to three minutes, and open its **Ripple** panel.
5. Expect three pages and two issues, and none of the decoys.
6. Click **Approve and apply** on a page and open it to see the new version. Click **Accept link** on an issue and check **Linked work items**.

## Project layout

| Path | What |
|---|---|
| `manifest.yml` | Modules, scopes, runtime, LLM |
| `src/triggers/issue-updated.js` | Runs the analysis when an issue is resolved |
| `src/services/gather.js` | Search terms and candidate pages |
| `src/services/judge.js`, `judgePrompt.js` | Page judging and quote verification |
| `src/services/dependencies.js` | Dependent issue detection |
| `src/services/confluence.js`, `jira.js` | Confluence and Jira API calls |
| `src/services/impact.js` | Record storage |
| `src/services/apply.js` | Approve actions: page edit and issue link |
| `src/services/llm.js` | Forge LLM wrapper and JSON parsing |
| `src/resolvers/index.js` | Backend calls used by the panel |
| `src/frontend/` | The Ripple panel (UI Kit) |
| `docs/` | Data contract, judge prompt notes, test cases |

## Development

```
npm install
forge lint
forge deploy
forge install --upgrade    # needed when scopes or modules change
forge tunnel               # hot reload while developing
forge logs                 # follow the analysis step by step
```

## Roadmap

- A Rovo agent to ask "what did this issue make outdated?" and approve fixes from chat
- Analysis on scope and due-date changes
- A health score for documentation across a space
- Multiple findings per page

## License

MIT
