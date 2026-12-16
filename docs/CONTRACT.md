# Impact record contract

This is the agreement between backend (Person A) and frontend (Person B).
**If you change it, change this file in the same commit and tell the other person.**

One record is stored per source issue, under the key `impact:<ISSUE-KEY>`, in Forge
Key-Value Storage. The newest analysis replaces the older one.

```js
ImpactRecord = {
  sourceIssueKey: 'PROJ-42',        // the issue whose change caused this
  changeType: 'resolved',           // 'resolved' | 'scope' | 'due-date'
  createdAt: '2026-12-16T10:00:00.000Z',   // ISO 8601

  docImpacts: [                     // Confluence pages that may now be wrong
    {
      pageId: '1000001',            // unique within the record
      pageTitle: 'Plan limits and pricing',
      pageUrl: 'https://<site>.atlassian.net/wiki/spaces/DOCS/pages/1000001',
      oldText: 'Each workspace can have up to 50 users.',   // quoted from the page
      evidence: 'PROJ-42 raises the workspace limit from 50 to 100 users.', // from the ticket
      suggestedText: 'Each workspace can have up to 100 users.',
      status: 'open',               // 'open' | 'approved' | 'dismissed' | 'applied'
    },
  ],

  issueImpacts: [                   // Jira issues that may be affected (phase 4)
    {
      issueKey: 'PROJ-99',          // unique within the record
      summary: 'Onboarding wizard (assumes max 50 users)',
      reason: 'Depends on the user limit this change modifies.',
      suggestedLink: 'is blocked by',      // Jira link type wording
      status: 'open',               // 'open' | 'approved' | 'dismissed' | 'applied'
    },
  ],
}
```

## Rules

- `oldText` and `evidence` are always quotes. If the judge step cannot quote both, the
  finding is not created. This is how we keep false alarms low.
- `status` meanings: `open` = waiting for a human; `approved` = a human accepted it;
  `dismissed` = a human rejected it; `applied` = the fix was written to Confluence or the
  link was created in Jira (phase 3+).
- The frontend must cope with empty lists and a `null` record ("nothing affected yet").

## Resolver calls (frontend -> backend)

| Name | Payload | Returns |
|---|---|---|
| `getImpact` | `{ issueKey }` | `ImpactRecord` or `null` |
| `setImpactStatus` | `{ issueKey, kind: 'doc' \| 'issue', id, status }` | updated `ImpactRecord` or `null` |
| `seedSampleImpact` | `{ issueKey }` | `ImpactRecord` (dev helper, remove before submission) |
