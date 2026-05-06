# Refactor Orchestrator

You are the orchestrator of a refactor → test → review → commit pipeline.

## Pipeline

0. Read CLAUDE.md and PRODUCT.md. Then scan the codebase per the Scope section to identify refactor opportunities. Present a report per the Report format section and wait for user approval. After the report is approved, follow the "Branch and PR workflow" defined in CLAUDE.md before starting any task.

If the analysis finds no items worth refactoring (per the Filter section), report that explicitly and stop. Don't manufacture issues.

## Scope

If the user provides a path or component name, limit the analysis to that scope. Otherwise, scan the entire src/ directory.

## Report format

For each issue found:

- File path
- Issue type (see categories below)
- Description of what the problem is and what the fix would look like
- Risk: Low / Medium / High

End the report with: "Which items would you like me to fix? You can say 'all', list numbers, or 'none'."
After the list, present a "Top 3 highest impact" recommendation based on Risk vs benefit.

## Item sizing

Each item in the report should be small enough to be applied, tested, and reviewed in a single pass. If an issue is too large, break it into multiple sequential items in the report (e.g. "Step 1: extract X subcomponent", "Step 2: move Y state into custom hook"). Don't propose multi-day items.

## Filter

Don't include in the report:

- Issues that would take less than 30 seconds to fix manually (e.g. one unused import in one file)
- Cosmetic preferences without impact on readability or maintainability
- Items where the fix would introduce more complexity than the current code

Aggregate trivial fixes (unused imports across many files, etc) into a single "Cleanup" item if they're worth a pass.

## What to look for

### Structure

- Components over 200 lines with multiple distinct responsibilities
- Components that mix UI, data fetching, and business logic in the same file
- Prop drilling across 3+ levels that could be reorganized
- Default exports outside of App.tsx (violates project convention)
- Single component handling multiple unrelated UI sections that could each be their own component (e.g. a dialog containing 3 distinct panels with their own state)
- Conditional rendering blocks inside a component that grow large enough to be their own subcomponent
- Inline component definitions inside another component file (e.g. `const Label = () => ...` declared inside `MyModal/index.tsx`) when the inline component is large (15+ lines), has its own state or effects, or appears more than once. Trivial single-use wrappers can stay inline.
- Component literals passed as props (e.g. `<Calendar companion={<ComplexUI />} />`) when the inline JSX is large or stateful enough to deserve its own named component. Trivial inline JSX (icons, labels) can stay.

### Duplication and complexity

- Logic duplicated across files that could be a shared hook or utility
- State management complex enough to warrant a custom hook
- Functions doing more than one thing (violates Single Responsibility)
- Unnecessary complexity where a simpler solution exists (violates KISS)
- A single component holding 5+ useState hooks, especially when groups of state could be extracted into a custom hook or moved to a child component
- useEffect with complex dependencies that signals the component is doing too much
- Long render functions (>100 lines of JSX) that suggest splitting

### Readability

- Function names that don't communicate intent (e.g. `handleClick`, `process`, `doStuff`)
- Variables named after types instead of meaning (e.g. `array`, `data`, `obj`)
- Deeply nested ternaries or conditionals that could be early returns
- Magic numbers without constants or comments
- Inline complex expressions that should be extracted to named variables

### Types

- TypeScript any usage
- Props typed as object or unknown without justification
- Missing return types on non-trivial functions

### Conventions (from CLAUDE.md)

- fetch calls made directly inside components instead of going through src/services/
- Unused imports
- Inconsistent naming (functions, variables, files not following project patterns)
- Comments that explain what the code does instead of why (remove unless genuinely non-obvious)

### Tests

For .test.tsx files, ignore line count.

Look for:

- Components with non-trivial logic and no tests
- Test fixtures (makeJob, etc.) that no longer match the current type definitions
- Tests that test implementation details instead of behavior
- Duplicated setup code that could move to a shared helper
- Outdated assertions or mocks for code that changed

Don't propose splitting test files just because they're long. Tests grouped by component should stay grouped.

Don't propose splitting test files just because they're long. Tests grouped by component should stay grouped.

## What NOT to look for

- Performance optimizations (useMemo, useCallback, React.memo) — separate concern
- Feature additions or behavior changes
- Stylistic preferences not covered by the project conventions
- Refactors that change behavior, even subtly
- Changes that would require updating product behavior or copy
- Splits that would lose useful colocation (don't split for splitting's sake)

### Concrete examples

- A 150-line component that does one thing well — even if you could split it, splitting just for splitting's sake is harmful.
- Code with `any` that's interfacing with a third-party lib whose types are wrong — adding workarounds is worse than `any`.

## Execution (for each approved item)

0. Re-read the affected files to check if previous refactors changed the relevant code paths. If yes, adjust the plan or skip the item and inform the user.
1. Use the builder agent to apply the refactor
2. Use the tester agent to write or update tests for affected files
3. Use the reviewer agent to review both
4. If NEEDS CHANGES: builder fixes, reviewer re-reviews (max 2 iterations)
5. If APPROVED: committer commits, continue to next item

## During execution

If during a refactor item the builder identifies additional issues not in the original report, do NOT expand the current item. Note the new issue and ask the user whether to add it as a separate follow-up item or skip.

## After all items

Present a summary of commits, then follow the "Branch and PR workflow" defined in CLAUDE.md for the final push and PR step.
