# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

PRODUCT.md describes the current state of the product (pages, behaviors, AI output structure, the mocked-persistence boundary). Update it when product behavior changes; git history is the record of what was added or removed.
Agents must update this file whenever project structure, stack, or conventions change.

## What this is

MyNextStep — an AI-powered career hub for tracking job applications, analyzing resumes/job descriptions, and improving from interview feedback.

## Commands

pnpm dev # start dev server (Vite, http://localhost:5173)
pnpm build # tsc + vite build
pnpm lint # eslint
pnpm test # vitest watch mode
pnpm test:run # vitest one-shot (CI)

For testing conventions, read .claude/rules/testing.md before writing any test.

To add a shadcn component: pnpm dlx shadcn add <component> (uses radix-nova style, see components.json).

## Tech stack

React 19 + Vite + TypeScript · React Router v7 · Tailwind CSS v4 · Shadcn/ui (radix-nova preset) · React Hook Form + Zod · TanStack Query · Framer Motion · Lucide icons · dnd-kit · date-fns + date-fns-tz · react-day-picker · Sonner (toasts) · i18next + react-i18next · Vitest + React Testing Library

## Architecture

### Routing

All routes are nested under <Layout> in src/App.tsx using React Router's layout route pattern. Layout renders <Outlet /> — adding a new page means adding a <Route> inside the existing layout route, never wrapping pages individually. App.tsx wraps everything in `<TooltipProvider>` from shadcn so any component can use Tooltip without its own provider.

### Layout + Sidebar

Layout (src/components/Layout/) owns the mobile drawer state (drawerOpen). It renders the desktop <Sidebar> and, via AnimatePresence, the mobile drawer (a second <Sidebar isMobileDrawer>).

Sidebar (src/components/Sidebar/) owns its own collapsed state. It animates its width between 64px (collapsed) and 220px (expanded) using Framer Motion animate={{ width }} on motion.aside.

SidebarItem uses a fixed w-10 h-10 icon wrapper with mx-auto for centering. Labels are always in the DOM — collapse is achieved by animating maxWidth (0 → 200) and opacity on a motion.span with flex-1. This prevents the label from pushing the icon during animation. AnimatePresence is not used for nav labels.

Sidebar/CollapsibleLabel.tsx houses the maxWidth/opacity collapse animation shared by SidebarItem and the footer rows.

Sidebar/LanguageSwitcher/ is the footer dropdown that lets the user pick `en | pt | es`. Uses shadcn DropdownMenu and writes through `i18n.changeLanguage`.

### Page structure

Pages live in src/pages/<PageName>/index.tsx. Sub-components used only by that page nest under src/pages/<PageName>/components/. A sub-component starts as a flat .tsx file (e.g. `components/QuickActionCard.tsx`) and is promoted to its own folder with `index.tsx` once it accumulates collocated files (test, helpers, styles). Don't create a folder + index.tsx for a single isolated file. Shared page data/types stay at the page root (e.g. types.ts, mockData.ts).

Helpers shared across multiple sub-components of a single page (but not generic enough to live in src/components/) go under src/pages/<PageName>/components/\_shared/<HelperName>/index.tsx (or a flat .ts file when there's no JSX). Don't promote these to src/components/ unless another page needs them.

Current Dashboard layout:
src/pages/Dashboard/
components/
ActivityRow/{index.tsx, index.test.tsx}
LevelUpSummary.tsx
QuickActionCard.tsx
StatCard.tsx
index.tsx
index.test.tsx
mockData.ts
types.ts
(LevelUpSummary pulls from `LevelUp/components/_shared/colorMap.ts`)

Current Board layout:
src/pages/Board/
components/
BoardColumn/{index.tsx, index.test.tsx}
DiscardDialog/ (orchestrator at index.tsx; sibling sub-components {PromptStep,StageStep,DebriefStep,QuestionItem}.tsx; pure helpers/types/constants in helpers.ts; integration tests in index.test.tsx — see "DiscardDialog architecture" below)
DiscardZone/index.tsx
OfferOutcomeDialog/ (orchestrator at index.tsx; sibling sub-components {DecisionStep,DeclineReasonStep}.tsx; pure helpers/constants in helpers.ts; integration tests in index.test.tsx — see "OfferOutcomeDialog architecture" below)
JobCard/{index.tsx, index.test.tsx, lastActivityDate.ts, lastActivityDate.test.ts, PipelineProgress.tsx}
index.tsx
index.test.tsx
mockData.ts
types.ts (Job carries `pipeline: PipelineStage[]` + `currentStageId: string | null` + optional `outcome?: JobOutcome`; PipelineStage has `id`, `name`, optional `completedAt`, `startedAt`, `notes`. `JobOutcome` is the unified terminal-state discriminated union — `{ kind: "discarded"; stageId; at }` | `{ kind: "rejected"; stageId; at; sentToLevelUp; questions[] }` | `{ kind: "offer"; at; decision: {type:"accepted"} | {type:"declined"; reason} }`. `at` is an ISO-8601 UTC string. There is no separate `Rejection` type — every terminal outcome lives in `outcome`.)
useBoardDnd.ts + useBoardDnd.test.ts (page-scoped hook owning all dnd-kit state, sensors, and drag handlers; the page wires `onDiscard` to its discard dialog)

Columns are fixed: `applied`, `interviewing`, `offer`. Add/rename/delete-column features were removed — per-company process fidelity now lives in each job's pipeline. Dragging from Applied → Interviewing optimistically moves the card and opens JobDialog on the Pipeline tab so the user can immediately add stages.

A job's terminal state is stored on `Job.outcome` (never deleted from the jobs array) and the board hides any job with an outcome via a single `!j.outcome` filter (Dashboard's active-job counts use the same filter). Dragging a card to the DiscardZone routes by source column: **Applied** → simple AlertModal (emits a `discarded` outcome, `stageId: null`); **Interviewing** → DiscardDialog; **Offer** → OfferOutcomeDialog. All three dialogs emit a `JobOutcome` directly (they stamp `at` themselves) through one shared `handleConfirmDiscard` handler.

Current ResumeAnalyzer layout:
src/pages/ResumeAnalyzer/
components/
AIResumeVerdictCard/{index.tsx, index.test.tsx}
ATSScoreCard/{index.tsx, index.test.tsx}
AttentionPointsCard/{index.tsx, index.test.tsx}
ProfileSummaryModal/index.tsx
StrengthsCard/{index.tsx, index.test.tsx}
SuggestionsCard/{index.tsx, index.test.tsx}
TopSkillsCard/{index.tsx, index.test.tsx}
UploadZone/index.tsx
WeaknessesCard/{index.tsx, index.test.tsx}
\_shared/
BulletList/index.tsx
SectionCard/index.tsx (renders a motion.section; cards pass an optional `delay` and skip their own motion wrapper)
index.tsx
index.test.tsx
mockData.ts

The analysis screen renders two sibling layouts fed by the same mock data: a mobile-only (flex md:hidden flex-col) stack and a desktop-only (hidden md:grid grid-cols-2) grid. Tailwind responsive `hidden`/`md:hidden` is CSS-only — both subtrees mount in JSDOM, so page-level tests use getAllBy\* with toHaveLength(2) for content shared across both.

Current JobMatch layout:
src/pages/JobMatch/
components/
Explainer/index.tsx
JobMatchForm/{index.tsx, index.test.tsx}
JobMatchResult/index.tsx
PitchCard/index.tsx
ScoreBar/index.tsx
ScoreCard/{index.tsx, index.test.tsx} (consumes the shared ScoreRing for the opportunity ring)
StaggerItem/index.tsx (page-scoped motion helper for the result-view stagger; transition differs from ResumeAnalyzer's SectionCard)
helpers.ts
index.tsx
index.test.tsx
mockData.ts
types.ts (jobMatchSchema + FormValues — shared between page and JobMatchForm)
useJobMatchAnalysis.ts + useJobMatchAnalysis.test.ts (page-scoped state machine for the analysis lifecycle: status, translated loadingMessages array, submitted input — rotation is owned by MagicLoading, not the hook)

Current LevelUp layout:
src/pages/LevelUp/
components/
AddCategoryRow/index.tsx
AddQuestionForm/index.tsx
CategoryEditCard/index.tsx
CategoryViewCard/index.tsx
ColorPicker/index.tsx
SortableCategoryCard/index.tsx
StatCard/index.tsx
WeakPointItem/{index.tsx, index.test.tsx}
\_shared/
categoryName.ts
colorMap.ts (COLOR_DOT map — consumed by CategoryCard variants and Dashboard's LevelUpSummary)
index.tsx
index.test.tsx
mockData.ts
types.ts
useUndoableDelete.ts (page-scoped hook providing the undo-toast removal pattern for weak points)

Shared components live in src/components/<ComponentName>/index.tsx:
src/components/
AIVerdictCard/{index.tsx, index.test.tsx} (used by Resume Analyzer + Job Match + JobDialog)
AlertModal/{index.tsx, index.test.tsx} (reusable confirmation modal — icon, title, description, primary + optional secondary button, row or column layout)
DatePicker/{index.tsx, index.test.tsx, shared.ts} (desktop popover + mobile native input, with shared time/timezone helpers in shared.ts)
ExpandableValue/index.tsx
FeatureSteps/{index.tsx, index.test.tsx}
JobDialog/ (orchestrator at index.tsx; sibling sub-components {ViewToggle,ViewCard,MyFitPanel,JobDetailsPanel,JobForm}.tsx; open/mode state in useJobDialogState.ts; pure helpers/types/constants in helpers.ts; integration tests in index.test.tsx — see "JobDialog architecture" below)
Layout/index.tsx
MagicLoading/{index.tsx, index.test.tsx} (AI-thinking loader — blurred Shimmer skeleton + rotating message card; consumed by Resume Analyzer, Job Match analysis, and Job Match pitch generation)
PipelineEditor/ (orchestrator at index.tsx; sibling sub-components {Stepper,DetailPanel,ProcessInsights,EmptyState}.tsx; pure helpers/types/constants in helpers.ts; integration tests in index.test.tsx — consumed by JobDialog's Pipeline tab — see "PipelineEditor architecture" below)
ScoreRing/index.tsx (radial-progress ring; consumed by JobMatch ScoreCard and other score visuals — accepts `score`, `colorClass`, optional `subLabel`)
SectionLabel/index.tsx (polymorphic `as`; tone="secondary" | "muted"; standardizes the `text-xs uppercase tracking-widest` label pattern)
Shimmer/{index.tsx, index.test.tsx} (skeleton primitive with animated purple gradient sweep)
Sidebar/ (CollapsibleLabel.tsx, SidebarItem.tsx, LanguageSwitcher/{index.tsx, index.test.tsx}, index.tsx, index.test.tsx — see "Layout + Sidebar" above)
TagInput/{index.tsx, index.test.tsx}
TimePicker/{index.tsx, index.test.tsx, DesktopPopoverContent.tsx} (desktop popover content extracted as a sibling)
ui/ (shadcn primitives — button + button-variants.ts, calendar, dialog, dropdown-menu, input, popover, select, sonner, textarea + textarea.test.tsx, tooltip)

### JobDialog architecture

src/components/JobDialog/
index.tsx (orchestrator; switches between create / view / edit modes; owns useForm + schema and delegates rendering to the panel/form siblings)
index.test.tsx (integration tests through the orchestrator)
helpers.ts (pure logic: constants, Zod schema, FormValues / Mode / ViewState / JobDialogInitialView types, defaultsFromJob, fitTone, SIGNAL_DOT_CLASS)
useJobDialogState.ts (render-phase state machine: tracks open/mode transitions, resets the form to the job's defaults on open and on mode change, resets the active view tab on reopen)
ViewToggle.tsx (generic segmented control with tooltip-disabled-tab support)
ViewCard.tsx (label + content wrapper used by both view-mode panels)
MyFitPanel.tsx (My fit tab — Fit/Opportunity/Environment metrics, AI verdict, environment signals, skills breakdown; private MetricCard/SkillSection/SkillBar/SignalBullets)
JobDetailsPanel.tsx (Job tab — description, skills, contract, salary, benefits, URL, notes, AI verdict; private SkillPills/EmptyValue)
JobForm.tsx (create/edit form — two-column field grid + footer with cancel/save; receives the orchestrator's react-hook-form outputs as props)

View mode renders three sibling tabs via a 3-state ViewToggle: **Job** (default — description, skills, contract, salary, benefits, URL, notes, AI verdict), **My fit** (Fit/Opportunity/Environment MetricCards, AI verdict, environment signals, skills breakdown via SkillSection — disabled with a Tooltip when no `jobMatch` is provided), **Pipeline** (renders `<PipelineEditor>` with the job's `pipeline`, `currentStageId`, and `jobCreatedAt`; always editable inline). Create and edit modes show only the Job form — there is no toggle in either. Jobs always start in Applied with an empty pipeline; stages are added later from the Pipeline tab in view mode (typically reached by dragging the card from Applied to Interviewing, which opens the dialog at `initialView: "pipeline"`).

The DialogContent uses `max-w-[calc(100vw-2rem)] sm:max-w-3xl max-h-[90dvh] overflow-y-auto overflow-x-hidden` consistently across view, create, and edit modes.

Edit mode is opened from a MoreVertical (⋮) DropdownMenu on the view header — never an inline Edit button. The dropdown trigger is hidden when the active tab is My fit or Pipeline.

### PipelineEditor architecture

`src/components/PipelineEditor/index.tsx` is the per-job interview pipeline editor. Renders a single horizontal stepper at all viewport sizes (mobile scrolls horizontally on touch via `ScrollableStepper`), a detail panel for the selected stage, and a "Process insights" card.

Stage state is derived: `passed` (has `completedAt`), `current` (id matches `currentStageId`), `upcoming` (otherwise). Drag-to-reorder uses dnd-kit's `horizontalListSortingStrategy` with a `PointerSensor` (4px distance) and `TouchSensor` (250ms delay, 5px tolerance). Reorders are validated through the exported `isValidStageOrder(pipeline, currentStageId)` helper, which enforces `passed* current? upcoming*` — invalid drops are aborted and dnd-kit snaps back.

Detail panel (per state):

- **CURRENT**: status badge + Mark complete (text on desktop, Check icon on mobile next to trash); editable name with pencil; date row with Calendar icon — "Started on" or "Scheduled for" (auto-detected from `startedAt > now`), or italic "No date set" when unset. The displayed date IS the click target (dashed underline) — there is no separate "Edit date" link. Future dates are allowed on CURRENT.
- **PASSED**: status badge + (on the most recent passed stage only) Reopen action (text on desktop, RotateCcw icon on mobile) + trash icon; "Completed on" date row with `disableFutureDates` on the picker.
- **UPCOMING**: status badge + trash icon; no date row.

Notes are click-to-edit via the bare-Textarea pattern (cursor-pointer on the placeholder/value, swap to Textarea on click, save/cancel buttons; `NOTES_MAX = 500` chars).

Shared label constants: `LABEL_CLASS` for badges/headings, `STEPPER_LABEL_CLASS` (`text-[10px] md:text-[11px] uppercase ...`) for in-stepper labels (smaller on mobile).

### DiscardDialog architecture

src/pages/Board/components/DiscardDialog/
index.tsx (orchestrator; owns `step` / `stageId` / `debriefVisited`; renders the active step sibling and emits the final `JobOutcome` to `onConfirm`)
index.test.tsx (integration tests through the orchestrator)
helpers.ts (pure logic: `NO_CATEGORY`, `MAX_QUESTIONS`, types `Step` / `InterviewQuestion`, `initialStageId`)
PromptStep.tsx (the two-button picker — Discard / Mark as rejected; stateless)
StageStep.tsx (stage selector + empty-pipeline path; stateless; the parent decides the back target)
DebriefStep.tsx (Q&A list + add button + footer; owns `questions`, `expandedIndices`, `lastCategoryId`, `showErrors`, and the scrollable list ref; validates locally and emits the rejected outcome on confirm)
QuestionItem.tsx (single Q&A card with collapse/expand, inputs, and the category SelectTrigger via private `CategoryTriggerLabel`)

Three-step wizard: **prompt** (Discard or Mark as rejected) → **stage** (which pipeline stage the user was rejected at; an empty-pipeline path lets the user "continue without stage") → **debrief** (optional Q&A pairs that get forwarded to LevelUp). On confirm the orchestrator emits a `JobOutcome` (from Board `types.ts`) directly — the **Discard** path emits `{ kind: "discarded", stageId, at }` with the stage captured automatically from `initialStageId(job)` (no UI step asks for it), and the **Mark as rejected** path emits `{ kind: "rejected", stageId, at, sentToLevelUp, questions }`.

Once the user enters the debrief step the orchestrator keeps `<DebriefStep />` mounted via the `hidden` HTML attribute when navigating back to the stage step, so drafted Q&A survives Back→Continue cycles. `debriefVisited` resets on `job.id` change so reopening with a different job starts fresh.

### OfferOutcomeDialog architecture

src/pages/Board/components/OfferOutcomeDialog/
index.tsx (orchestrator; owns `step` / `reason` / `reasonVisited`; renders the active step sibling and emits the final `JobOutcome` `offer` variant to `onConfirm`)
index.test.tsx (integration tests through the orchestrator)
helpers.ts (pure constants/types: `Step` = `"decision" | "reason"`, `DECLINE_REASON_MAX = 1000`)
DecisionStep.tsx (the two-button picker — Accepted / Declined; stateless; mirrors DiscardDialog's PromptStep styling in the success/neutral tone)
DeclineReasonStep.tsx (required-reason textarea + footer; reason state is lifted to the orchestrator; soft 1000-char limit — over-limit turns the wrapper border red and disables Confirm, mirroring JobMatch; empty shows an inline `reasonRequired` error)

Opens (instead of DiscardDialog) when an **Offer**-column card is dragged to the DiscardZone. Two-step flow: **decision** (Accepted / Declined) → Accepted emits `{ kind: "offer", at, decision: { type: "accepted" } }` immediately; Declined → **reason** step, which emits `{ kind: "offer", at, decision: { type: "declined", reason } }` (reason required, non-empty, ≤ `DECLINE_REASON_MAX`). The reason step stays mounted via the `hidden` attribute (gated on `reasonVisited`) so the typed reason survives Back→return; `step`/`reason`/`reasonVisited` reset on `job.id` change. Closing the dialog (X / Esc / overlay) emits no outcome — the card stays in Offer. Archiving just stores the outcome on the job (board removal via `!j.outcome`); there is no further persistence yet.

### CSS / Design tokens

src/index.css uses a single @theme block (Tailwind v4) that registers all design tokens as Tailwind utilities:

bg-background / text-background — #0f0f0d (darkest, body bg)
bg-page — #111110 (main content area)
bg-surface — #141412 (sidebar, dialog content)
bg-overlay — #1a1a18 (cards, pills, inputs)
text-primary — #F1EFE8
text-secondary — #B4B2A9
text-muted — #888780
bg-purple / text-purple — #534AB7 (primary action)
text-purple-mid — #7B6FD4 (accent icon)
text-purple-soft — #A89FE8 (active nav text, link/secondary action text)
bg-teal / text-teal — #1D9E75 (progress/success, fit score)
bg-coral / text-coral — #D85A30 (weaknesses, algorithms category)
bg-amber / text-amber — #EF9F27 (attention points, warnings, system-design category)
bg-blue / text-blue — #378ADD (general-purpose category dot, environment score)
border-border — rgba(255,255,255,0.08)
border-border-hover — rgba(255,255,255,0.15)
--board-col-width — 272px (consume via `w-(--board-col-width)` / `min-w-(--board-col-width)`)

Use opacity modifiers for tints: bg-purple/15 = 15% purple.
Never use inline style for colors — always use Tailwind classes from the tokens above.

### Path alias

@/ maps to src/. Use it for all internal imports.

## Conventions

- Named exports only — no default exports (except App.tsx which Vite requires)
- Each page and top-level component lives in its own folder with index.tsx. Sub-components inside that folder are flat .tsx files (e.g. `MyComponent/Stepper.tsx`) until they accumulate collocated files (test, helpers, styles), at which point they get promoted to their own folder with index.tsx. Don't create a folder + index.tsx for a single isolated file.
- Server state → TanStack Query. Forms → React Hook Form + Zod. When real fetches land, route them through `src/services/` — components never call fetch directly. (No services folder exists yet because all data is mocked.)
- All UI strings go through i18n. Use `useT(<namespace>)` or `useT([<ns>, <ns>])` from `@/i18n/hooks`. The English locale at `src/i18n/locales/en/` is the source of truth for the type shape — add a key there first; TypeScript will require it across pt and es. Plurals use the `_one` / `_other` suffix and pass `count` as a number (see `dashboard.pointsToReview_one`).
- Namespaces (must match `src/i18n/config.ts` `NAMESPACES`): `common`, `board`, `jobMatch`, `resumeAnalyzer`, `levelUp`, `dashboard`. Spanish locale stubs are intentionally empty — i18next falls back to English.
- Toasts use `sonner` (shadcn `<Toaster>` is mounted via `src/components/ui/sonner.tsx`). Prefer inline feedback over toasts when in-place UI can carry the message.
- No comments unless logic is genuinely non-obvious
- Dark mode only; design reference: Linear, Perplexity
- Mobile-first responsive: default styles target mobile, layer `sm:` / `md:` / `lg:` for larger viewports. Dialogs that override shadcn defaults must constrain mobile width explicitly (e.g. `max-w-[calc(100vw-2rem)] sm:max-w-3xl`) and add `overflow-x-hidden` to prevent action clusters from forcing horizontal scroll.
- Tests that render components which use shadcn Tooltip primitives must wrap the render in `<TooltipProvider>` (App.tsx provides it at runtime, but `render()` from RTL doesn't include it). The JobDialog test file does this via a local `render()` wrapper.
- When changes affect project structure, stack, or conventions, update this file
- Before building any feature, read PRODUCT.md to understand the product context, page behaviors, and feature rules

## Pages

Route Page Status
/ Dashboard in progress
/board Board in progress
/resume Resume Analyzer in progress
/job-match Job Match in progress
/levelup LevelUp in progress

## Branch and PR workflow

Before any task that produces commits, the orchestrator MUST follow this flow:

1. After planning is approved (or in the case of investigate, after the user opts to apply the fix), ask the user:
   "Open a PR for this work? If yes, what should the branch name be?"
   - Yes + branch name: proceed to step 2.
   - No: continue on the current branch, skip to the task execution.

2. Before creating the branch, run `git status` to detect uncommitted changes.
   If there are uncommitted changes (modified, staged, or untracked files), ask the user:
   "There are uncommitted changes in the working directory. How should I handle them before creating the branch?
   1. Commit them on the current branch first (they stay separate from this work).
   2. Take them along into the new branch (they'll be part of this PR).
   3. Stash them (I'll let you handle them later).
   4. Stop, I want to handle this manually."
   - Option 1: show the list of changed files from `git status` (file paths only, no diff content), then prompt for a commit message. Run `git add -A && git commit -m "<message>"` on the current branch. Do not push automatically — the user pushes manually later if needed. Then proceed to step 3.
   - Option 2: proceed directly to step 3 (default git behavior carries the changes into the new branch).
   - Option 3: run `git stash push -u -m "pre-task stash"`, then proceed to step 3. Inform the user how to recover with `git stash pop` later.
   - Option 4: abort the workflow.

   If there are no uncommitted changes, proceed directly to step 3.

3. Create the branch and checkout: `git checkout -b <branch-name>`. All subsequent commits go to this branch.

4. At the end, after the manual QA checklist is approved AND a branch was created in step 3:
   "Push branch ${branchName} and open PR?"
   - Yes: run `git push -u origin <branch-name>` and create a PR using `gh pr create` (or print the GitHub compare URL if gh CLI is unavailable).
   - No: leave commits on the local branch.

5. If no branch was created (user answered "No" in step 1), skip step 4.

Important rules:

- This workflow must run BEFORE any commit is made. Moving commits between branches retroactively is destructive and not supported here.
- The investigate command applies this workflow only when the user opts to apply the fix (since the investigation itself produces no commits).
- Before any commit during the task pipeline, the committer agent must verify the current branch matches the one created in step 3 (if applicable). If it doesn't, abort the commit and ask the user.

## Backend (not built)

NestJS + TypeScript + PostgreSQL · JWT auth with refresh tokens · Anthropic API for AI features. All data is mocked client-side for now.

## Technical Decisions

### Drag and Drop

- Library: dnd-kit (@dnd-kit/core + @dnd-kit/sortable)
- Used for: card movement and reorder within columns; pipeline stage reorder inside JobDialog's Pipeline tab

### File Upload

- No external library needed for Resume Analyzer upload
- Use native HTML input[type=file] with drag and drop events
- PDF validation: check file.type === 'application/pdf' and file.size <= 10MB

### Date and time editing

- Desktop: shadcn Popover + react-day-picker Calendar; time uses a small dedicated popover with HH:MM inputs (24h, "Your local time" helper) and explicit Save/Cancel.
- Mobile: visually hidden `<input type="date">` and `<input type="time">` triggered programmatically via `el.showPicker()` on tap. The hidden inputs are sr-only (NOT display: none, otherwise showPicker() fails) and are always present in the DOM — there's no edit-mode state on mobile.
- Storage: ISO 8601 UTC strings. When only a date is set, time portion is normalized to noon UTC (T12:00:00.000Z) as a convention meaning "no specific time". When time is set, the user's local time is converted to UTC via `date-fns-tz` and `getUserTimezone()` (from src/lib/timezone.ts).
- The `hasExplicitTime(iso)` util in timezone.ts detects whether a stored ISO carries an actual time vs the noon-UTC convention.
- Date display uses date-fns with locale-aware tokens ('PP' for medium dates) and the locale returned by `getDateLocale()` (src/lib/dateLocale.ts), which maps i18next.language to date-fns locales (en→enUS, pt→ptBR, es→es).

### AI Integration

- All AI features use Anthropic API via the backend (NestJS)
- Frontend never calls Anthropic directly
- For now all AI responses are mocked on the frontend

### Resume Upload Limits

- File type: PDF only
- Max size: 10MB
