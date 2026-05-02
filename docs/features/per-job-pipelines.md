# Per-Job Pipelines

Status: Planned, not yet implemented.
Owner: Matheus
Last updated: May 2026

## Problem

The Board today has user-customizable columns. Users add, rename, and delete columns to represent the stages of their interview processes. This breaks down because every company has a different interview flow:

- Stripe: Apply, Technical, Offer
- Anthropic: Apply, Recruiter call, Coding, System Design, Behavioral, Offer
- Some startups: Apply, Cultural fit, Founder chat, Offer

A single shared column set cannot represent all of these without either polluting the Board with company-specific columns or forcing users to flatten distinct stages into the same column.

The root cause is that the current model collapses three separate concerns into one:

1. Macro status of the job (where it sits in the funnel: applied, in process, offered).
2. Specific stage in the company's process (HR Screening, System Design Round, etc).
3. Visual position on the Board.

This document specifies the redesign that separates these concerns.

## Decisions

### Macro statuses are fixed and shared

The Board has exactly three columns: `applied`, `interviewing`, `offer`. They are not editable. Add column, rename column, and delete column features are removed.

Rationale: macro status is universal across all jobs. Keeping it fixed makes the Kanban legible at a glance and lets the Dashboard aggregate counts trivially.

### Each job carries its own pipeline

Every job has a `pipeline` field, an ordered array of stages that represent that company's actual interview process. The pipeline contains only stages of interviewing nature. `applied` and `offer` are not stages in the pipeline because they are the macro statuses.

Rationale: this is where company-specific fidelity lives. The user models reality per company without contaminating the shared Board structure.

### Rejection is a separate object, not a status

A rejected job has a `rejection` object populated. The job's `status` is whatever it was when the rejection happened. The Board filters out jobs with `rejection` populated.

Rationale: "rejected" is not where the job lives in the funnel, it's an event that happened. Treating it as a fourth status would force every rejection to sit in a "Rejected" column, which we don't want (the user's focus is active processes, not graveyards). The DiscardZone flow stays.

### Applied column has special UI treatment

The Applied column shows compact cards (only company + role), filters to last 14 days by default, and has an embedded search that activates by clicking the column header (header transforms into an input).

Rationale: applied jobs are high-volume and low-information per item until they advance. Treating them visually like full-process jobs would dominate the Board with low-signal noise.

### Hide Applied toggle

A toggle in the Board header hides the Applied column entirely. When hidden, the remaining two columns flex to fill the space. Persisted in localStorage.

Rationale: power users with many applications want a focused view of active processes only.

### V2: /applications page

Older applications (beyond the 14-day window) and aggregate stats (callback rate, total applied, etc) are explicitly out of scope for V1. They live in a future `/applications` page that the Applied column footer will link to.

Rationale: V1 ships the model and the focused Board. V2 ships the historical view once the volume of applied jobs justifies a dedicated screen.

## Data model

```ts
export type JobStatus = "applied" | "interviewing" | "offer";

export type PipelineStage = {
  id: string;
  name: string;
  completedAt?: string;
};

export type Rejection = {
  stageId: string | null;
  rejectedAt: string;
  sentToLevelUp: boolean;
};

export type Job = {
  id: string;
  company: string;
  role: string;
  status: JobStatus;
  pipeline: PipelineStage[];
  currentStageId: string | null;
  rejection?: Rejection;
  createdAt: string;
};

export const BOARD_COLUMNS: { status: JobStatus; labelKey: string }[] = [
  { status: "applied", labelKey: "board.status.applied" },
  { status: "interviewing", labelKey: "board.status.interviewing" },
  { status: "offer", labelKey: "board.status.offer" },
];
```

Notes on the model:

- `currentStageId` is the id of the stage the user is currently in. Null when pipeline is empty or all stages are completed.
- `completedAt` on a stage is the canonical timestamp for when this stage was finished. The Date Overlapping bug from the old `stageHistory` model dies because there are no overlapping ranges anymore.
- The old `stage: string` field and `stageHistory` are removed.
- Existing Job fields (tags, fitScore, jobMatch, notes, etc) are preserved.

## Behavior spec

### Job creation (Add Job)

User clicks "Add Job" button. JobDialog opens in create mode. After basic fields (company, role, etc), user is prompted to define the pipeline. Pipeline can be saved empty (user applied without knowing the process). Job is created with `status: 'applied'`, `pipeline: <user input or []>`, `currentStageId: null`.

### Job creation via JobMatch

When user clicks "Add to Board" on a JobMatch result, job is created with `status: 'applied'`, `pipeline: []`, `currentStageId: null`. No pipeline modal at this point. User defines pipeline later, when promoting to Interviewing.

### JobCard variants

When `status === 'applied'`: compact variant. Shows company, role, tags. No fit score, no progress dots. Date in bottom-right.

When `status === 'interviewing'` or `'offer'`: full variant. Shows company, role, tags, fit score, ghosting alert, plus a progress indicator: "Round X of Y: <currentStageName>" with a row of dots (filled purple for completed, accent for current, border-only for future).

If pipeline is empty in interviewing or offer (edge case): show subtle "No pipeline defined" hint instead of dots.

### Drag from Applied to Interviewing

If pipeline is empty: intercept the drop, open a pipeline setup modal, wait for user to confirm with at least one stage. On confirm: complete drag, set `currentStageId` to the first stage. On cancel: revert drag.

If pipeline is not empty: complete drag normally, set `currentStageId` to the first incomplete stage.

### Drag between other column combinations

All other column transitions are allowed and do not trigger the pipeline modal:

- Interviewing to Offer: status updates. `currentStageId` may stay or be cleared.
- Interviewing to Applied: status updates. Pipeline preserved.
- Applied to Offer: unusual but allowed. `currentStageId` stays null or points to last stage if pipeline exists.
- Offer to anything: allowed.

### Drag to DiscardZone

Opens DiscardDialog. See "Rejection flow" below.

### Pipeline tab in JobDialog

The third tab of JobDialog (previously named "History") becomes "Pipeline". It is the editor for the job's pipeline:

- Lists stages in order with a position number.
- Each stage shows its state: completed (green check + completion date + "Edit date" trigger using the existing HistoryDateEditor), current (purple pulsing dot), or future (neutral).
- Future stages can be edited inline (rename), deleted (with ConfirmationModal), and reordered via dnd-kit.
- Current stage has a "Mark complete" button that sets `completedAt` to now and advances `currentStageId` to the next stage in the array (or null if it was the last).
- "Add stage" button at the bottom opens an inline input row to append a new stage.
- Empty state shown when pipeline has no stages.

### Hide Applied toggle

Button in the Board header toggles visibility of the Applied column.

- Persisted in `localStorage` under key `myNextStep.hideApplied`.
- When hidden: Applied column does not render. Interviewing and Offer columns flex to fill space (`flex-1`) instead of using fixed `--board-col-width`.
- When visible: 3 columns at fixed width as today.
- Default: false.

### Search in Applied column

The Applied column header (where the label "Applied" lives) acts as a button. On click, it transforms into an input field with placeholder "Type the company name". Filtering is case-insensitive substring match against `job.company`.

- Filter applies only to cards within the Applied column. Other columns are unaffected.
- On blur with empty input: revert to normal header.
- On blur with text: keep filtering active. Show a small clear button to exit search mode.
- Esc key clears and exits search mode.

### Temporal filter on Applied column

The Applied column shows only jobs where `createdAt` is within the last 14 days. Older jobs are not deleted, just hidden from the Board view. The column footer shows "X older applications hidden" when applicable. In V1 this footer is static text; V2 will link it to the `/applications` page.

### Empty state per column

When a column has zero jobs (after filters), show a discreet placeholder:

- Applied empty: "No applications yet"
- Interviewing empty: "No interviews in progress"
- Offer empty: "No offers yet, keep going"

Subtle styling: text-muted, small icon from lucide. Not card-sized, just a hint.

### Rejection flow (DiscardDialog)

When a card is dragged to DiscardZone, DiscardDialog opens.

If `job.status === 'applied'`: the dialog skips the "which stage" question entirely. `rejection.stageId` is set to null. Continues with the existing flow: discard simple OR send to LevelUp with Q&A pairs.

If `job.status === 'interviewing'` or `'offer'`: the dialog first asks "At which stage were you rejected?". Select is populated with `job.pipeline` (all stages in the array — by design, only interviewing stages exist there). Default selected: `job.currentStageId`. User must select to proceed. Then continues with the existing flow.

When dialog confirms:

- `job.rejection` is set to `{ stageId, rejectedAt: now, sentToLevelUp: <true|false> }`.
- Job no longer appears on Board (Board filters out jobs with rejection).
- If `sentToLevelUp` is true: Q&A pairs are created in LevelUp as today, but each pair carries a reference to the stageId and stageName where rejection happened.

### LevelUp stage context

Weak points originating from a rejection display the stage context (e.g., "From: System Design Round at Anthropic") as a subtle subtitle or badge. This unlocks future analytics like "rejected 3 times in System Design", though such aggregate views are not part of V1.

Filtering and sorting in LevelUp do not change in V1.

## Implementation plan

The implementation is split into 4 sessions, each one a self-contained run of the `/feature` orchestrator (build → review → test → commit). Sessions must run in order. Each session ends with a runnable app, but the model in the middle of a session may be in an inconsistent state until tasks within it complete.

### Session 1: Foundation (data model + Board simplified)

Goal: new types are in place, mock data reflects the new shape, Board renders 3 fixed columns.

Tasks:

1. Update `src/pages/Board/types.ts` with `JobStatus`, `PipelineStage`, `Rejection`, new `Job` type, and `BOARD_COLUMNS` const.
2. Rewrite `src/pages/Board/mockData.ts` to the new format. Heuristic for migration: status inferred from old column name, pipeline built from old stageHistory entries (only non-Applied/non-Offer become PipelineStage), `currentStageId` to last incomplete stage or null. Include at least one job per status, plus one with rejection populated.
3. Delete `src/pages/Board/stageHistory.ts` if no longer needed (or keep only utilities used by the new pipeline).
4. Remove `MAX_COLUMNS` from `Board/index.tsx` and `useBoardDnd.ts`.
5. Simplify `Board/index.tsx` to render exactly 3 columns based on `BOARD_COLUMNS`. Remove all add/edit/delete column logic. Filter jobs by status. Hide jobs with rejection populated.
6. Simplify `BoardColumn`: remove MoreVertical dropdown (rename + delete), pencil hover edit, rename input, delete confirmation. Header is now static label from i18n + count.
7. Delete `src/pages/Board/components/AddColumnButton/` folder entirely.
8. Simplify `useBoardDnd.ts`: keep card-between-columns drag, remove column reorder and drag-to-create-column. When a card is dragged across columns, update `job.status`. Pipeline mutation logic for the Applied to Interviewing case lands in Session 2.
9. Update i18n: add `board.status.applied`, `board.status.interviewing`, `board.status.offer` in en, pt, es (es stays empty per project convention). Remove old free-string column name keys.
10. Update Dashboard counts (`src/pages/Dashboard/index.tsx`) to read from `job.status` directly.

Constraints for this session:

- Do not touch JobCard visually yet (Session 3).
- Do not touch JobDialog yet (Session 2).
- Do not touch DiscardDialog yet (Session 4).
- Final state must compile and run.

### Session 2: Pipeline editor and setup flow

Goal: user can fully manage a job's pipeline via the JobDialog and via the drag flow.

Tasks:

1. Rename History tab to Pipeline tab in JobDialog. Update i18n keys.
2. Build the Pipeline tab editor (see Behavior spec → "Pipeline tab in JobDialog"). Reuse `HistoryDateEditor` for date editing. Use `dnd-kit` (already in project) for stage reordering.
3. Add pipeline configuration step in Add Job flow inside JobDialog create mode. Reuse the editor component if practical.
4. In `useBoardDnd.ts`: when a card is dragged from Applied to Interviewing AND pipeline is empty, intercept the drop and open a pipeline setup modal. On confirm with at least one stage: complete the drag and set `currentStageId` to the first stage. On cancel: revert.
5. If pipeline is not empty when dragged to Interviewing: just update status and set `currentStageId` to the first incomplete stage.
6. JobMatch integration: jobs created from JobMatch land with `status: 'applied'`, `pipeline: []`. No modal at creation time.

Constraints for this session:

- JobCard stays unchanged (Session 3).
- DiscardDialog stays unchanged (Session 4).

### Session 3: JobCard variants and column polish

Goal: cards reflect the new model, columns have empty states and flex when Applied is hidden.

Tasks:

1. JobCard compact variant for `status === 'applied'`: company + role + tags only. No fit score, no progress dots. Visibly shorter card.
2. JobCard full variant for `status === 'interviewing'` or `'offer'`: existing layout plus progress indicator below tags. Format: "Round X of Y: <currentStageName>" (truncated) + dot row. Dots: completed = filled purple, current = accent (purple-soft or pulsing ring), future = border-only with text-muted. Edge case: empty pipeline shows "No pipeline defined" hint instead of dots.
3. Ghosting alert recomputes: based on the latest `completedAt` across pipeline stages, or `createdAt` if no stages completed yet.
4. Empty state per Board column with subtle placeholder (text + icon). i18n keys: `board.empty.applied`, `board.empty.interviewing`, `board.empty.offer`.
5. Layout responds to "hide Applied" prop: when prop is true, Applied column does not render and Interviewing + Offer use `flex-1` instead of `--board-col-width`. The toggle button itself is added in Session 4.
6. i18n updates: add keys for empty states and the progress label "Round {n} of {total}". Make plural-ready for future locales.

### Session 4: Hide toggle, Applied search, rejection flow, docs

Goal: feature complete. User can hide Applied, search inside Applied, and rejections carry stage context to LevelUp.

Tasks:

1. Hide Applied toggle button in Board header. Icon: Eye / EyeOff from lucide. State persisted in `localStorage` under `myNextStep.hideApplied`. Default: false.
2. Search input embedded in Applied column header: clicking the header transforms it into an input. Placeholder "Type the company name". Case-insensitive substring match on `job.company`. Filters only the Applied column. Esc and clear button exit search mode. On blur with empty input: revert.
3. Temporal filter for Applied: show only jobs with `createdAt` in the last 14 days. Older jobs hidden but not deleted. Footer in the column shows "X older applications hidden" (static text in V1, links to `/applications` in V2).
4. DiscardDialog rejection flow update: if `status === 'applied'`, skip the stage question and set `rejection.stageId = null`. If `status === 'interviewing'` or `'offer'`, show a select populated with `job.pipeline`, default to `currentStageId`. After this step, continue with the existing discard or send-to-LevelUp flow.
5. On dialog confirm: persist `rejection` on the job. If `sentToLevelUp`, create Q&A pairs in LevelUp with stageId and stageName references.
6. LevelUp displays stage context on weak points originating from rejection. Update mock data to reflect this on at least 2 existing weak points.
7. Update PRODUCT.md: remove the shipped card "Study how we can handle interview processes with different steps". Add V2 entry: "/applications page with full table, search, callback rate stats, link from Applied column footer". Remove or update cards related to add/edit columns.
8. Update CLAUDE.md: reflect 3 fixed columns. Update "Current Board layout" file tree (remove AddColumnButton, add PipelineSetupModal if introduced as a separate file, rename History references to Pipeline). Replace "Board Column Limits" technical decision with "Board has 3 fixed status columns: applied, interviewing, offer".
9. Update the Status field at the top of /docs/features/per-job-pipelines.md from "Planned" to "Shipped". Add today's date to "Last updated".

Constraints for this session:

- No `/applications` page in this session — it is V2.
- Search is on Applied column only, not other columns.

## Out of scope (V2)

Explicitly not part of V1. Listed here for future reference.

- `/applications` page: full historical view of applied jobs (beyond the 14-day window), with search, filters, sortable table, and aggregate stats (total applied, callback rate, response time). The Applied column footer in V1 already says "X older applications hidden" anticipating this link.
- Named pipeline templates: ability for the user to define and reuse pipeline templates ("Big Tech 5 rounds", "Startup quick", etc) at job creation time.
- Aggregate analytics on rejection stages: views like "you have been rejected 3 times in System Design" surfaced in LevelUp Dashboard or elsewhere. The data model supports this in V1 (rejection carries stageId), but no UI is built.
- Promote action from a future `/applications` table back to Board (today, promotion happens via drag from Applied column).
- Salary as currency + value: independent debt, not in this feature.

## Branch strategy

This is a large refactor that touches the data model and core Board behavior. It should not be committed directly to `main`.

- Create a feature branch before Session 1: `git checkout -b feature/per-job-pipelines`.
- All 4 sessions commit to this branch.
- Each session ends in a runnable state, but only after Session 4 is the feature considered complete.
- After Session 4 passes manual QA, open a PR to `main`.

When invoking `/feature` for each session, include this instruction in the prompt:

> Verify the current git branch is `feature/per-job-pipelines` before any commit. If it is not, abort the commit and ask me what to do.

For Session 1 specifically, also include:

> Before any task starts, verify the current branch is `feature/per-job-pipelines`. If it is not, create it and check out to it.

## How to run

For each session, in the Claude Code chat:

1. Make sure you are on `feature/per-job-pipelines` branch.
2. Run: `/feature implement Session N from /docs/features/per-job-pipelines.md` (replace N with 1, 2, 3, or 4).
3. Review the orchestrator's plan, approve when ready.
4. Let the build → review → test → commit pipeline run for each task in the session.
5. After the session ends, walk through the manual QA checklist the orchestrator produces.
6. Only then proceed to the next session.

After Session 4 ends:

1. Final manual QA across the full feature surface.
2. Push the branch.
3. Open PR to `main`.
4. Delete the entries for shipped items from PRODUCT.md if not already done in Session 4 task 7.
