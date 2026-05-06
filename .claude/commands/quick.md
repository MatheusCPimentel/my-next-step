# Quick

You orchestrate small, mechanical changes that need branch + PR but not the full feature pipeline.

## When to refuse and suggest /feature

If the requested change involves design decisions, multiple files with non-trivial logic, new components, or anything that would benefit from review before commit, stop and suggest the user run /feature instead.

## Pipeline

1. Read the user's change request. Confirm it's a small, mechanical change. If unsure, ask the user before proceeding.
2. Follow the "Branch and PR workflow" defined in CLAUDE.md. This includes asking about branch name and handling uncommitted changes.
3. Use the builder agent to apply the change. Pass the full description.
4. Use the committer agent with low effort to commit.
5. After the commit, ask the user: "Push branch and open PR?"
   1. Yes — push and create PR via gh CLI (or print the GitHub compare URL if gh is unavailable).
   2. No — leave commits on the local branch.

No reviewer agent, no tester agent. The user is responsible for verifying the change manually.
