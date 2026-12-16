// Fake data for designing the panel. Must match docs/CONTRACT.md.
// Person B: add more entries here to see long lists, long text, empty lists...

export const mockImpactRecord = {
  sourceIssueKey: 'PROJ-42',
  changeType: 'resolved',
  createdAt: '2026-12-16T10:00:00.000Z',
  docImpacts: [
    {
      pageId: '1000001',
      pageTitle: 'Plan limits and pricing',
      pageUrl: 'https://example.atlassian.net/wiki/spaces/DOCS/pages/1000001',
      oldText: 'Each workspace can have up to 50 users.',
      evidence: 'PROJ-42 raises the workspace limit from 50 to 100 users.',
      suggestedText: 'Each workspace can have up to 100 users.',
      status: 'open',
    },
    {
      pageId: '1000002',
      pageTitle: 'Admin guide: inviting users',
      pageUrl: 'https://example.atlassian.net/wiki/spaces/DOCS/pages/1000002',
      oldText: 'You cannot invite more than 50 people to a workspace.',
      evidence: 'PROJ-42 raises the workspace limit from 50 to 100 users.',
      suggestedText: 'You cannot invite more than 100 people to a workspace.',
      status: 'approved',
    },
  ],
  issueImpacts: [
    {
      issueKey: 'PROJ-99',
      summary: 'Onboarding wizard (assumes max 50 users)',
      reason: 'Depends on the user limit this change modifies.',
      suggestedLink: 'is blocked by',
      status: 'open',
    },
  ],
};
