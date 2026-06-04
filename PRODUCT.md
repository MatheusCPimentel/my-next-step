# PRODUCT.md — MyNextStep

## What it is

MyNextStep is an AI-powered career hub for tracking job applications end to end. Users analyze their resume, score job descriptions against their profile, manage applications on a kanban board with per-job interview pipelines, and turn interview rejections into a structured study plan. AI features are mocked client-side today; the response shapes are designed so a real backend can replace the mocks without UI changes.

## Current state

All AI features and cross-page persistence are mocked client-side. The data shapes (AI responses, weak point structure, activity feed events) are intentional and stable — a real NestJS + PostgreSQL backend will replace the mocks without UI changes. Saved profile, recent activity, rejection-to-LevelUp persistence, and Job Match → Board handoff all wait for that backend.

## How a job flows through the app

A typical job moves through several pages:

1. **Resume Analyzer** comes first. The user uploads their resume, sees an AI-generated analysis, and saves a profile summary. The saved profile gates Job Match.
2. **Job Match** scores a specific job description against the saved profile. The user can paste a job, get a fit score and verdict, and click "Add to Board" — which opens a pre-filled job creation dialog.
3. **Board** is where the job lives once added. It starts in **Applied**. The user drags it to **Interviewing** when a recruiter responds; this optimistically moves the card and opens the JobDialog directly on the Pipeline tab so the user can add stages.
4. The **Pipeline tab** lets the user track each interview stage (Recruiter call, Coding round, etc.), mark stages complete, schedule next steps, and add notes per stage.
5. From Interviewing the job either advances to **Offer**, or the user discards it onto the **discard zone** that appears while dragging.
6. **Discarding** an Interviewing card opens a 3-step dialog: Discard outright (the stage is captured automatically), or **Mark as rejected** (with which stage the rejection happened at, plus an optional debrief of questions that tripped them up).
7. Debrief Q&A is tagged with category and stage and is intended to flow into **LevelUp** as weak points to study. Once archived, the job is removed from the Board's columns.
8. At **Offer**, the user records the final decision — **accepted** or **declined** (with a required reason) — which archives the job. Every terminal state (discarded, rejected, offer decision) is stored in one unified `outcome` object on the job.
9. **LevelUp** groups weak points by category (Algorithms, System Design, Behavioral, Data Structures, …). Users mark questions as mastered as they study them. The page also surfaces a summary on the Dashboard.

---

## Pages

### Dashboard (/)

The landing page. Greets the user by name with a time-of-day greeting (morning / afternoon / evening) and gives a high-level snapshot of where they stand.

**Displays:**

- Pipeline stats grid (4 cards): Applied count, Interviewing count, Offers count, Weak points total. Counts are derived from the Board's active jobs (any job with a recorded outcome — discarded, rejected, or an offer decision — is excluded).
- Quick actions grid: 4 large cards linking to Board, Resume Analyzer, Job Match, and LevelUp.
- Recent activity feed: the 3 most recent activities (job moved, job added, job discarded) with company, target column, and a relative timestamp.
- LevelUp summary: top 4 categories with their weak-point counts and color dot. Tapping a row navigates to LevelUp.

---

### Board (/board)

The kanban for tracking jobs across three fixed columns: **Applied**, **Interviewing**, **Offer**. Add/rename/delete columns is intentionally not supported — per-company process variation lives inside each job's pipeline rather than as columns.

**Add a job:** "Add Job" in the header opens the JobDialog in create mode. Jobs always start in Applied with an empty pipeline and no current stage.

**Job cards:**

- In Applied: compact card with just company and title.
- In Interviewing / Offer: full card with company, title, a fit-score pill (color-coded by tier), up to 6 required-skill chips, the date the job was added, and a pipeline-progress strip (one dot per stage; filled for completed, pulsing for current, outlined for upcoming).
- Cards in Interviewing / Offer that have had no activity in 7+ days show a "ghosting" warning triangle next to the date. Offer cards never show this.
- Cards without an analyzed fit show a red "Not analyzed" pill instead.

**Click a card** to open JobDialog in view mode (Job / My fit / Pipeline tabs).

**Applied column extras:**

- Inline search by company name (click the search icon in the column header).
- Jobs in Applied with empty pipelines older than 14 days are auto-hidden; a footer surfaces the hidden count with a tooltip explaining the behavior.

**Drag and drop:**

- Cards reorder within a column and move between columns.
- Dragging a card from Applied to Interviewing optimistically moves it and immediately opens the JobDialog on the Pipeline tab so the user can add stages.
- Dragging a card from Interviewing into the column already updates `currentStageId` to the first non-completed stage in its pipeline (if any).
- A dashed **Discard Zone** fades in below the columns while dragging. Dropping a card there opens the discard flow.

**Outcomes (archiving a job):** every terminal action stores a single `outcome` object on the job and removes it from the active board. The board hides any job that has an outcome via one filter (the Dashboard counts use the same filter). The dialog that opens when a card is dropped on Discard depends on the **source column**:

- **Applied** → a simple AlertModal — Applied is for jobs the user just applied to, not interviewed at, so there's nothing to debrief. Confirming records a `discarded` outcome (no stage).
- **Interviewing** → the 3-step DiscardDialog:
  1. **Prompt:** "Discard" (just archive) or "Mark as rejected" (capture details).
  2. **Stage:** which pipeline stage was the rejection at? If the pipeline is empty, a "continue without stage" button skips the stage selection.
  3. **Debrief:** optional Q&A pairs (up to 10). Each pair has question text, answer text, and an optional category. Adding at least one valid pair flags the rejection as `sentToLevelUp`, intended to feed LevelUp.
     The plain **Discard** path records a `discarded` outcome and now captures the stage the user was at automatically (from the job's current stage — no extra UI step). The **Mark as rejected** path records a `rejected` outcome with the stage and debrief.
- **Offer** → the OfferOutcomeDialog (see below).

Rejected and discarded jobs don't move to a separate column — they disappear from the Board view. The outcome stays on the job so a future backend can persist it.

**Offer outcome:** dragging a card from the **Offer** column onto Discard opens the OfferOutcomeDialog to record the final decision:

- **Accepted the offer** → archives immediately (records an `accepted` offer outcome), no second step.
- **Declined the offer** → a second step asks **why** — a required free-text reason (max 1000 chars; the field turns red and Confirm is blocked if empty or over the limit). Going Back and returning preserves the typed reason. Confirming records a `declined` offer outcome with the reason.
- Closing the dialog (X / Esc / overlay) records nothing — the card stays in Offer.

---

### Resume Analyzer (/resume)

Two-phase flow: upload a PDF resume, then review an AI analysis and save a profile summary.

**Upload phase:**

- Drag-and-drop zone or click to pick a file. Validates PDF only, 10MB max, with inline error messages for the wrong type or oversize files.
- Side panel ("What we analyze") explains what the AI will look at: upload step, scan step, feedback step, save step, plus accent dots for Strengths / Weaknesses / Attention points / ATS score.

**Analysis phase** (mocked ~6s loading screen with rotating status messages and blurred skeleton, then renders):

- **AI verdict card** — short summary of the resume.
- **ATS score card** — numeric score (0–100) with a badge label ("Good", "Needs work", etc.) and a 1–2 sentence explanation.
- **Strengths card** — bullet list of things the resume does well.
- **Weaknesses card** — bullet list of areas that hurt the resume.
- **Attention points card** — bullet list of things to keep an eye on (sparse education, too many unrelated skills, etc.).
- **Top skills card** — skills the AI extracted, each with a 0–100 confidence/level bar.
- **Suggestions card** — bullet list of concrete actions to improve the resume.

The mobile and desktop layouts both render all of these cards in different orderings. The AI output shape is mocked client-side but designed for backend integration — a real Claude API response should produce the same shape.

**Saving the profile:**

- "Confirm profile" opens the Profile Summary Modal. The modal shows an AI-generated paragraph summary of the candidate.
- The user can save as-is, or click "Adjust" to add feedback (max 500 chars) and click "Re-evaluate". Re-evaluation merges feedback into a new summary (mocked ~1.5s).
- On save, a confirmation modal appears with a "Go to Job Match" CTA.

"Analyze another" resets the page to the upload phase.

---

### Job Match (/job-match)

Score a specific job description against the saved profile. The page is gated behind Resume Analyzer — until the user completes the resume flow, an AlertModal blocks access with two CTAs: "Go to Resume" or "Back to Dashboard". A small dev-only bypass button shows in development.

**Form:**

- Job title (required).
- Job description (required, max 8000 chars).
- Additional context (optional, max 1000 chars) — for things like "this is a Brazilian fintech, in-office, 4 days/week".

Submit triggers a mocked ~7.5s loading state with rotating status messages and blurred skeleton, then renders the result.

**Result layout (rendered from mock data — backend should return the same shape):**

1. **AI final verdict card** — combines fit, environment, and any caveats. A "Why I'm a fit" button on the verdict (only shown when fit ≥ 60) generates a short pitch the user can copy to use in cover letters. Pitch generation is mocked (~3s) and shows a MagicLoading skeleton in place of the PitchCard while pending; the copy button shows a checkmark for 5 seconds after copying.
2. **Score card** — three signals together:
   - **Opportunity score** (0–100) in a radial ring. A label categorizes it ("Not worth", "Borderline", "Partial", "Good fit", "Excellent fit").
   - **Fit score bar** — how well the candidate matches the role's required skills (teal bar).
   - **Environment score bar** — culture/work pace signals (gray bar).
   - **Environment assessment** — bullet list of signals tagged positive (green dot), warning (amber dot), or negative (red dot). Examples: "Remote-first, async culture", "Fast-paced environment mentioned twice".
3. **Job overview** — short paragraph describing what the role involves and the stack.
4. **Required skills** — color-coded chips:
   - `success` → user has the skill.
   - `warning` → partial match.
   - `danger` → missing.
5. **Nice-to-have skills** — same chip variants.
6. **Salary / Contract type / Work type card** — salary headline, then a two-column grid for contract (e.g. Full-time) and work type (e.g. Remote).
7. **Benefits** — bullet list extracted from the job description.

**Fit score color mapping** (used both in Job Match and on Board cards):

| Score range | Label         | Text class        | Pill / dot      |
| ----------- | ------------- | ----------------- | --------------- |
| < 50        | Not a fit     | `text-red-500`    | `bg-red-500`    |
| 50–59       | Borderline    | `text-orange-400` | `bg-orange-400` |
| 60–69       | Partial fit   | `text-yellow-400` | `bg-yellow-400` |
| 70–79       | Good fit      | `text-teal`       | `bg-teal`       |
| 80+         | Excellent fit | `text-green-400`  | `bg-green-400`  |

The same five tiers are used for the opportunity score label.

**Post-analysis actions:**

- "Add to Board" opens the JobDialog in create mode, pre-filled with job title, description, AI verdict, required and nice-to-have skills, contract type, salary, benefits, plus `fromJobMatch: true` and `fitScore`.
- After the user confirms the dialog, an AlertModal appears with two CTAs: "Add another job" (resets the page) or "Go to Board".
- "Analyze another" resets the form and result.

---

### LevelUp (/levelup)

Track interview weak points and turn them into a study plan. Each weak point is a question + answer pair that tripped the user up, grouped by category.

**Stats grid (4 cards):**

- Open points — questions not yet mastered.
- Mastered — questions checked off as known.
- From rejections — questions sourced from a rejected job's debrief.
- Added manually — questions the user added on this page directly.

**Category list:**

- Each category has a name, a color (coral / purple / teal / amber / blue), and a count badge.
- Click a category header to expand its weak points; each weak point shows the question first, expand to see the answer plus the source job and stage.
- Per weak point: toggle mastered (a checkmark; mastered items render with line-through and dimmed), edit, or remove. Removing shows an undo toast.
- Each category has an inline "Add question" form (question + answer fields).

**Edit categories mode** (toggled from a button in the section header):

- Drag-to-reorder categories (vertical sortable list).
- Rename, change color, or delete each category. Deleting a category removes its weak points and shows a confirmation modal first.
- Add a new category from a row at the top: name + color picker.

**Data source:**

- Each weak point carries: `categoryId`, `question`, `answer`, `sourceJob` (a label like `"Senior Frontend @ Nubank"` or the constant `__manual__` for manually-added items), an optional `sourceStage` (the pipeline stage where the question was asked), and a `mastered` boolean.
- The intended primary loop is: rejection on the Board → DiscardDialog debrief → questions added to LevelUp tagged with the source job and stage. The DiscardDialog already emits questions with the right shape and category metadata.

---

## Cross-cutting components

These shared components are referenced by multiple pages and shape the user-visible behavior:

- **JobDialog** — opens in create / view / edit mode. View mode has three tabs: **Job** (description, skills, salary, benefits, URL, notes, AI verdict), **My fit** (Fit / Opportunity / Environment metric cards plus environment signals and skill breakdown — disabled with a tooltip when the job has no `jobMatch`), and **Pipeline**. Edit mode is reached from a `⋮` menu on the Job tab only. Pipeline tab is always inline-editable.
- **PipelineEditor** — the per-job interview pipeline. Stages are derived as `passed` (has a `completedAt`), `current` (matches `currentStageId`), or `upcoming`. Drag-to-reorder enforces the `passed* current? upcoming*` invariant; invalid drops snap back. The detail panel offers Mark complete (current), Reopen (most recent passed only), name editing, date editing (start date for current stages can be in the future = "Scheduled for"; completed dates can't), notes (max 500 chars), and delete-with-confirm. A "Process insights" card at the bottom shows started-X-days-ago, time at current stage, and the X-of-N completed count.
- **AlertModal** — reusable confirmation modal used for the Resume saved confirmation, Job Match gate, post-Add-to-Board confirmation, and the discard-an-applied-job flow. Supports an icon, primary + optional secondary button, and a column or row button layout.
