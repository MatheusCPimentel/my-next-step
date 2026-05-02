import type { Column, Job } from "@/pages/Board/types";

export { genId as newColumnId } from "@/lib/utils";

export const INITIAL_COLUMNS: Column[] = [
  { id: "applied", label: "Applied", locked: true },
  { id: "hr_interview", label: "HR Interview", locked: false },
  { id: "technical_interview", label: "Technical Interview", locked: false },
  { id: "offer", label: "Offer", locked: true },
];

export const INITIAL_JOBS: Job[] = [
  {
    id: "1",
    company: "Stripe",
    title: "Senior Frontend Engineer",
    description: "Build payments UI for Stripe's dashboard at scale.",
    requiredSkills: [
      { name: "React", variant: "neutral" },
      { name: "TypeScript", variant: "neutral" },
      { name: "CSS", variant: "neutral" },
      { name: "REST APIs", variant: "neutral" },
    ],
    niceToHaveSkills: [
      { name: "Ruby", variant: "neutral" },
      { name: "Stripe API", variant: "neutral" },
    ],
    columnId: "applied",
    createdAt: "2026-04-22T09:00:00.000Z",
    updatedAt: "2026-04-22T09:00:00.000Z",
    stageHistory: [{ stage: "Applied", date: "2026-04-22T09:00:00.000Z" }],
    fromJobMatch: false,
  },
  {
    id: "2",
    company: "Linear",
    title: "Product Engineer",
    description:
      "Ship product features end-to-end across web and desktop. You'll own surfaces from spec to release, work directly with design, and pair with a tight team that ships every week. The role spans the editor, sync engine, and integrations layer.",
    requiredSkills: [
      { name: "React", variant: "success" },
      { name: "TypeScript", variant: "success" },
      { name: "Electron", variant: "warning" },
      { name: "Tailwind", variant: "success" },
      { name: "PostgreSQL", variant: "neutral" },
      { name: "Node.js", variant: "success" },
    ],
    niceToHaveSkills: [
      { name: "Rust", variant: "neutral" },
      { name: "GraphQL", variant: "neutral" },
      { name: "WebSockets", variant: "neutral" },
      { name: "Vitest", variant: "neutral" },
      { name: "Storybook", variant: "neutral" },
    ],
    matchVerdict:
      "Strong fit on the frontend stack. Electron exposure is light but the rest aligns well with your last two roles.",
    contractType: "Full-time",
    salary: "$180k–$220k + equity",
    benefits:
      "Remote-first, unlimited PTO, $1k home office stipend, full health/dental/vision, 401k match.",
    jobUrl: "https://linear.app/careers/product-engineer",
    notes:
      "Recruiter (Sam) reached out via LinkedIn on Apr 14. Prefers async written interviews. Mentioned a take-home pairing exercise for round 2.",
    fromJobMatch: true,
    fitScore: 92,
    jobMatch: {
      fitScore: 92,
      opportunityScore: 84,
      environmentScore: 78,
      verdictBullets: [
        {
          text: "Strong overlap with your last two roles — React + TypeScript + Node are all daily drivers for you.",
          type: "positive",
        },
        {
          text: "The team explicitly values async written work, which matches how you describe yourself in your resume.",
          type: "positive",
        },
        {
          text: "Electron experience is light. Expect a learning curve on packaging, native menus, and IPC.",
          type: "warning",
        },
      ],
      environmentBullets: [
        {
          text: "Remote-first with a strong written-async culture.",
          type: "positive",
        },
        {
          text: "Compensation aligns with the upper end of your target range.",
          type: "positive",
        },
        {
          text: "Small team — fewer mentors, more ownership pressure.",
          type: "warning",
        },
      ],
      skillBreakdown: [
        { name: "React", score: 95, required: true },
        { name: "TypeScript", score: 92, required: true },
        { name: "Tailwind", score: 88, required: true },
        { name: "Node.js", score: 80, required: true },
        { name: "PostgreSQL", score: 55, required: true },
        { name: "Electron", score: 35, required: true },
        { name: "Rust", score: 20, required: false },
        { name: "GraphQL", score: 60, required: false },
        { name: "WebSockets", score: 70, required: false },
        { name: "Vitest", score: 85, required: false },
        { name: "Storybook", score: 75, required: false },
      ],
    },
    columnId: "applied",
    createdAt: "2026-04-15T14:30:00.000Z",
    updatedAt: "2026-04-15T14:30:00.000Z",
    stageHistory: [{ stage: "Applied", date: "2026-04-15T14:30:00.000Z" }],
  },
  {
    id: "3",
    company: "Vercel",
    title: "Software Engineer",
    description:
      "Work on the Vercel platform with Next.js and Go services. The team is responsible for build performance and edge deployment.",
    requiredSkills: [
      { name: "Next.js", variant: "success" },
      { name: "Go", variant: "warning" },
      { name: "Kubernetes", variant: "neutral" },
      { name: "TypeScript", variant: "success" },
      { name: "Docker", variant: "success" },
    ],
    niceToHaveSkills: [
      { name: "Turborepo", variant: "neutral" },
      { name: "Edge Functions", variant: "neutral" },
      { name: "Terraform", variant: "neutral" },
      { name: "AWS", variant: "neutral" },
    ],
    contractType: "Full-time",
    salary: "$170k–$200k",
    jobUrl: "https://vercel.com/careers",
    fromJobMatch: false,
    columnId: "applied",
    createdAt: "2026-04-08T11:15:00.000Z",
    updatedAt: "2026-04-08T11:15:00.000Z",
    stageHistory: [{ stage: "Applied", date: "2026-04-08T11:15:00.000Z" }],
  },
  {
    id: "4",
    company: "GitHub",
    title: "Senior Software Engineer",
    description:
      "Build developer-facing features on github.com. The team owns the code review experience: PRs, diffs, suggested changes, and the new AI-assisted review tooling. Expect to move across Ruby on Rails (backend), React/TypeScript (frontend), and a bit of Go for shared services.",
    requiredSkills: [
      { name: "Ruby", variant: "warning" },
      { name: "React", variant: "success" },
      { name: "TypeScript", variant: "success" },
      { name: "Rails", variant: "warning" },
      { name: "PostgreSQL", variant: "success" },
      { name: "Redis", variant: "success" },
      { name: "MySQL", variant: "neutral" },
    ],
    niceToHaveSkills: [
      { name: "GraphQL", variant: "neutral" },
      { name: "Sidekiq", variant: "neutral" },
      { name: "Go", variant: "neutral" },
      { name: "Kafka", variant: "neutral" },
      { name: "Elasticsearch", variant: "neutral" },
    ],
    matchVerdict:
      "Frontend skills are a strong match. Ruby/Rails will need a brush-up — they explicitly said it's a learn-on-the-job role.",
    contractType: "Full-time",
    salary: "$195k–$235k + RSUs",
    benefits:
      "Fully remote, 12 weeks parental leave, $5k learning budget, generous equity refresh.",
    jobUrl: "https://github.com/about/careers",
    notes:
      "HR call went well — Mariana said the team is 8 engineers, mix of US + EU. Next step: a 90-min systems design discussion focused on PR rendering performance. She'll send the calendar invite this week.",
    fromJobMatch: false,
    fitScore: 78,
    columnId: "hr_interview",
    createdAt: "2026-03-28T10:00:00.000Z",
    updatedAt: "2026-04-12T16:45:00.000Z",
    stageHistory: [
      { stage: "Applied", date: "2026-03-28T10:00:00.000Z" },
      { stage: "HR Interview", date: "2026-04-12T16:45:00.000Z" },
    ],
  },
  {
    id: "5",
    company: "Notion",
    title: "Frontend Engineer",
    description:
      "Improve the editor experience for Notion users. Focus on block-level performance and collaborative editing.",
    requiredSkills: [
      { name: "React", variant: "success" },
      { name: "TypeScript", variant: "success" },
      { name: "ProseMirror", variant: "danger" },
      { name: "CSS", variant: "success" },
      { name: "IndexedDB", variant: "warning" },
    ],
    niceToHaveSkills: [
      { name: "CRDTs", variant: "neutral" },
      { name: "Web Workers", variant: "neutral" },
      { name: "Yjs", variant: "neutral" },
      { name: "WebAssembly", variant: "neutral" },
    ],
    contractType: "Full-time",
    salary: "$165k–$195k",
    jobUrl: "https://notion.so/careers",
    notes: "ProseMirror gap is real — flagged it on the HR call.",
    fromJobMatch: false,
    fitScore: 65,
    columnId: "hr_interview",
    createdAt: "2026-03-20T08:30:00.000Z",
    updatedAt: "2026-04-05T13:00:00.000Z",
    stageHistory: [
      { stage: "Applied", date: "2026-03-20T08:30:00.000Z" },
      { stage: "HR Interview", date: "2026-04-05T13:00:00.000Z" },
    ],
  },
  {
    id: "6",
    company: "Figma",
    title: "Software Engineer",
    description: "Work on Figma's rendering and design tooling.",
    requiredSkills: [
      { name: "TypeScript", variant: "neutral" },
      { name: "WebGL", variant: "neutral" },
      { name: "C++", variant: "danger" },
      { name: "Canvas API", variant: "warning" },
    ],
    niceToHaveSkills: [
      { name: "Rust", variant: "neutral" },
      { name: "WebAssembly", variant: "neutral" },
    ],
    fromJobMatch: false,
    fitScore: 55,
    columnId: "technical_interview",
    createdAt: "2026-03-05T12:00:00.000Z",
    updatedAt: "2026-04-18T15:30:00.000Z",
    stageHistory: [
      { stage: "Applied", date: "2026-03-05T12:00:00.000Z" },
      { stage: "HR Interview", date: "2026-03-15T10:00:00.000Z" },
      { stage: "Technical Interview", date: "2026-04-18T15:30:00.000Z" },
    ],
  },
  {
    id: "7",
    company: "Anthropic",
    title: "Frontend Engineer",
    description:
      "Build product surfaces for Anthropic's Claude apps — claude.ai web, the Claude Code CLI's renderer, and internal tooling for the alignment team. The team is small, ships fast, and works closely with research.",
    requiredSkills: [
      { name: "React", variant: "success" },
      { name: "TypeScript", variant: "success" },
      { name: "Python", variant: "warning" },
      { name: "Tailwind", variant: "success" },
      { name: "Next.js", variant: "success" },
      { name: "Node.js", variant: "success" },
      { name: "REST APIs", variant: "success" },
    ],
    niceToHaveSkills: [
      { name: "FastAPI", variant: "neutral" },
      { name: "Streaming UIs", variant: "neutral" },
      { name: "Anthropic SDK", variant: "neutral" },
      { name: "Server-Sent Events", variant: "neutral" },
      { name: "PostgreSQL", variant: "neutral" },
    ],
    matchVerdict:
      "Excellent frontend match and the Python ask is light (mostly for prototyping internal tools). Team explicitly liked your past streaming UI work.",
    contractType: "Full-time",
    salary: "$210k–$255k base + equity + signing bonus",
    benefits:
      "Hybrid (SF, 3 days/week), full health/dental/vision, $2k wellness stipend, 4 weeks PTO, generous equity grant with a 4-year vest.",
    jobUrl: "https://anthropic.com/careers/frontend-engineer",
    notes:
      "Offer call with hiring manager (Priya) on Apr 21 — verbal offer of $230k base, 0.08% equity, $25k signing. Written offer arrives Monday. Decision deadline: 10 business days. Need to weigh against the GitHub process if they move fast.",
    fromJobMatch: true,
    fitScore: 88,
    jobMatch: {
      fitScore: 88,
      opportunityScore: 91,
      environmentScore: 82,
      verdictBullets: [
        {
          text: "Frontend stack is a near-perfect match — React, TypeScript, Tailwind, Next.js are all daily.",
          type: "positive",
        },
        {
          text: "Hiring manager flagged your past streaming UI work as a key reason they're moving fast.",
          type: "positive",
        },
        {
          text: "Python ask is light, mostly internal tooling — comfortable but not deep expertise.",
          type: "warning",
        },
      ],
      environmentBullets: [
        {
          text: "Compensation is well above your target with strong equity grant.",
          type: "positive",
        },
        {
          text: "Hybrid (3 days SF) — relocation cost not addressed in offer letter.",
          type: "warning",
        },
        {
          text: "Equity grants vest over 4 years; fast research cadence may dilute future offers.",
          type: "negative",
        },
      ],
      skillBreakdown: [
        { name: "React", score: 95, required: true },
        { name: "TypeScript", score: 92, required: true },
        { name: "Tailwind", score: 90, required: true },
        { name: "Next.js", score: 85, required: true },
        { name: "Node.js", score: 80, required: true },
        { name: "REST APIs", score: 88, required: true },
        { name: "Python", score: 50, required: true },
        { name: "FastAPI", score: 35, required: false },
        { name: "Streaming UIs", score: 78, required: false },
        { name: "Anthropic SDK", score: 30, required: false },
        { name: "Server-Sent Events", score: 65, required: false },
        { name: "PostgreSQL", score: 55, required: false },
      ],
    },
    columnId: "offer",
    createdAt: "2026-02-28T11:00:00.000Z",
    updatedAt: "2026-04-21T17:00:00.000Z",
    stageHistory: [
      { stage: "Applied", date: "2026-02-28T11:00:00.000Z" },
      { stage: "HR Interview", date: "2026-03-10T14:00:00.000Z" },
      { stage: "Technical Interview", date: "2026-03-25T16:00:00.000Z" },
      { stage: "Offer", date: "2026-04-21T17:00:00.000Z" },
    ],
  },
];
