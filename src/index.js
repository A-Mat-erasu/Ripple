// Entry point. Every Forge function in manifest.yml points at an export here.
//
//   manifest function key "resolver"       -> export `handler`
//   manifest function key "issue-updated"  -> export `onIssueUpdated`

export { handler } from './resolvers';
export { onIssueUpdated } from './triggers/issue-updated';

