# Ripple test cases

Change issue: SCRUM-6, "Raise workspace user limit from 50 to 100"

## Pages Ripple MUST flag
| Page | Outdated sentence | Expected fix |
|---|---|---|
| Plan limits and pricing | Each workspace can have up to 50 users. | 50 users becomes 100 users |
| Admin guide: inviting users | You cannot invite more than 50 people to a workspace. | 50 people becomes 100 people |
| Sales FAQ | A workspace supports a maximum of 50 members. | 50 members becomes 100 members |

## Pages Ripple must NOT flag
- Onboarding checklist (mentions the limit, no number)
- Support guide: common account issues (mentions the limit, no number)
- Holiday calendar 2027 (unrelated)
- Brand guidelines (unrelated)
- Expense policy (says 50 dollars, not users)

## Issues affected (only if the dependency tab is built)
- SCRUM-7: invite flow stops at 50 invites
- SCRUM-8: progress bar assumes 50 users