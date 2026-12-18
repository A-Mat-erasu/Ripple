// Fake data for designing the panel. Must match docs/CONTRACT.md.

export const mockImpactRecord = {
  sourceIssueKey: 'SCRUM-6',
  changeType: 'resolved',
  createdAt: '2026-12-18T10:00:00.000Z',
  docImpacts: [
    {
      pageId: '1000001',
      pageTitle: 'Plan limits and pricing',
      pageUrl: 'https://parththikrul-codegeist26.atlassian.net/wiki/home',
      oldText: 'Each workspace can have up to 50 users.',
      evidence: 'Increase the maximum number of users per workspace on the Team plan from 50 to 100.',
      suggestedText: 'Each workspace can have up to 100 users.',
      status: 'open',
    },
    {
      pageId: '1000002',
      pageTitle: 'Admin guide: inviting users',
      pageUrl: 'https://parththikrul-codegeist26.atlassian.net/wiki/home',
      oldText: 'You cannot invite more than 50 people to a workspace.',
      evidence: 'Increase the maximum number of users per workspace on the Team plan from 50 to 100.',
      suggestedText: 'You cannot invite more than 100 people to a workspace.',
      status: 'open',
    },
    {
      pageId: '1000003',
      pageTitle: 'Sales FAQ',
      pageUrl: 'https://parththikrul-codegeist26.atlassian.net/wiki/home',
      oldText: 'A workspace supports a maximum of 50 members.',
      evidence: 'Increase the maximum number of users per workspace on the Team plan from 50 to 100.',
      suggestedText: 'A workspace supports a maximum of 100 members.',
      status: 'open',
    },
  ],
  issueImpacts: [
    {
      issueKey: 'SCRUM-7',
      summary: 'Onboarding wizard: allow inviting the whole team',
      reason: 'The wizard stops at 50 invites, which matches the old limit.',
      suggestedLink: 'is blocked by',
      status: 'open',
    },
    {
      issueKey: 'SCRUM-8',
      summary: 'Admin usage dashboard: show seats used',
      reason: 'The progress bar assumes a maximum of 50 users.',
      suggestedLink: 'is blocked by',
      status: 'open',
    },
  ],
};