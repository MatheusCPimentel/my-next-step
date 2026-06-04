import { genId } from "@/lib/utils";
import type { Job, PipelineStage } from "@/pages/Board/types";

const anthropicPipeline: PipelineStage[] = [
  {
    id: genId(),
    name: "Recruiter call",
    completedAt: "2026-04-10T15:00:00.000Z",
  },
  {
    id: genId(),
    name: "Coding round",
    completedAt: "2026-04-18T17:30:00.000Z",
    notes:
      "Solved both problems with clean state machines. Interviewer asked about scaling streaming token rendering — got positive signal.",
  },
  {
    id: genId(),
    name: "System design",
    startedAt: "2026-04-25T15:00:00.000Z",
  },
  { id: genId(), name: "Behavioral" },
];

const figmaPipeline: PipelineStage[] = [
  { id: genId(), name: "Technical screen" },
  { id: genId(), name: "Onsite" },
  { id: genId(), name: "Team match" },
];

const stripePipeline: PipelineStage[] = [
  { id: genId(), name: "Apply", completedAt: "2026-02-28T11:00:00.000Z" },
  {
    id: genId(),
    name: "Technical",
    completedAt: "2026-03-25T16:00:00.000Z",
  },
  {
    id: genId(),
    name: "Behavioral",
    completedAt: "2026-04-21T17:00:00.000Z",
  },
];

const notionPipeline: PipelineStage[] = [
  {
    id: genId(),
    name: "Recruiter call",
    completedAt: "2026-03-10T13:00:00.000Z",
  },
  {
    id: genId(),
    name: "Take-home",
    completedAt: "2026-03-22T18:00:00.000Z",
    notes:
      "Spent ~6 hours on the take-home (block editor with undo/redo). Reviewer feedback was positive on architecture, light on test coverage.",
  },
  { id: genId(), name: "System design" },
];

export const INITIAL_JOBS: Job[] = [
  {
    id: genId(),
    company: "Linear",
    title: "Product Engineer",
    description:
      "Ship product features end-to-end across web and desktop. You'll own surfaces from spec to release, work directly with design, and pair with a tight team that ships every week.",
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
    ],
    contractType: "Full-time",
    salary: { min: 180000, max: 220000, currency: "USD", period: "year" },
    benefits: "Equity grant.",
    jobUrl: "https://linear.app/careers/product-engineer",
    notes:
      "Recruiter (Sam) reached out via LinkedIn on Apr 22. Prefers async written interviews.",
    fromJobMatch: false,
    status: "applied",
    pipeline: [],
    currentStageId: null,
    createdAt: "2026-04-22T14:30:00.000Z",
    updatedAt: "2026-04-22T14:30:00.000Z",
  },
  {
    id: genId(),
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
    ],
    contractType: "Full-time",
    salary: { min: 170000, max: 200000, currency: "USD", period: "year" },
    jobUrl: "https://vercel.com/careers",
    fromJobMatch: false,
    status: "applied",
    pipeline: [],
    currentStageId: null,
    createdAt: "2026-04-02T11:15:00.000Z",
    updatedAt: "2026-04-02T11:15:00.000Z",
  },
  {
    id: genId(),
    company: "Anthropic",
    title: "Frontend Engineer",
    description:
      "Build product surfaces for Anthropic's Claude apps — claude.ai web, the Claude Code CLI's renderer, and internal tooling. The team is small, ships fast, and works closely with research.",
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
    ],
    matchVerdict:
      "Excellent frontend match and the Python ask is light. Team explicitly liked your past streaming UI work.",
    contractType: "Full-time",
    salary: { min: 210000, max: 255000, currency: "USD", period: "year" },
    benefits:
      "Hybrid (SF, 3 days/week), full health/dental/vision, $2k wellness stipend, 4 weeks PTO. Equity grant, signing bonus.",
    jobUrl: "https://anthropic.com/careers/frontend-engineer",
    notes:
      "Coding round went well per recruiter. Next up: 90-min system design focused on streaming UI architecture.",
    fromJobMatch: true,
    fitScore: 88,
    jobMatch: {
      fitScore: 88,
      opportunityScore: 91,
      environmentScore: 82,
      verdict:
        "Excellent match. Frontend stack (React, TypeScript, Tailwind, Next.js) is daily-driver territory and the hiring manager flagged your streaming UI work as a key reason they're moving fast. Python ask is light — mostly for internal tooling.",
      environmentBullets: [
        {
          text: "Compensation is well above your target with strong equity grant.",
          type: "positive",
        },
        {
          text: "Hybrid (3 days SF) — relocation cost not addressed.",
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
      ],
    },
    status: "interviewing",
    pipeline: anthropicPipeline,
    currentStageId: anthropicPipeline[2].id,
    createdAt: "2026-04-01T11:00:00.000Z",
    updatedAt: "2026-04-18T17:30:00.000Z",
  },
  {
    id: genId(),
    company: "Figma",
    title: "Software Engineer",
    description:
      "Work on Figma's rendering and design tooling. The team owns the canvas runtime and is investing in WebGL2/WebGPU performance improvements.",
    requiredSkills: [
      { name: "TypeScript", variant: "success" },
      { name: "WebGL", variant: "neutral" },
      { name: "C++", variant: "danger" },
      { name: "Canvas API", variant: "warning" },
    ],
    niceToHaveSkills: [
      { name: "Rust", variant: "neutral" },
      { name: "WebAssembly", variant: "neutral" },
    ],
    contractType: "Full-time",
    salary: { min: 190000, max: 230000, currency: "USD", period: "year" },
    fromJobMatch: false,
    fitScore: 55,
    status: "interviewing",
    pipeline: figmaPipeline,
    currentStageId: figmaPipeline[0].id,
    createdAt: "2026-04-12T12:00:00.000Z",
    updatedAt: "2026-04-12T12:00:00.000Z",
  },
  {
    id: genId(),
    company: "Stripe",
    title: "Senior Frontend Engineer",
    description:
      "Build payments UI for Stripe's dashboard at scale. Focus on the merchant-facing checkout configuration surfaces.",
    requiredSkills: [
      { name: "React", variant: "success" },
      { name: "TypeScript", variant: "success" },
      { name: "CSS", variant: "success" },
      { name: "REST APIs", variant: "success" },
    ],
    niceToHaveSkills: [
      { name: "Ruby", variant: "neutral" },
      { name: "Stripe API", variant: "neutral" },
    ],
    contractType: "Full-time",
    salary: { min: 200000, max: 240000, currency: "USD", period: "year" },
    benefits:
      "Hybrid (SF/NYC), full health/dental/vision, generous parental leave, 401k match. Equity grant.",
    jobUrl: "https://stripe.com/jobs",
    notes:
      "Verbal offer extended Apr 21 — written offer expected Monday. Decision deadline 10 business days.",
    fromJobMatch: false,
    fitScore: 90,
    status: "offer",
    pipeline: stripePipeline,
    currentStageId: null,
    createdAt: "2026-02-28T11:00:00.000Z",
    updatedAt: "2026-04-21T17:00:00.000Z",
  },
  {
    id: genId(),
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
    ],
    contractType: "Full-time",
    salary: { min: 165000, max: 195000, currency: "USD", period: "year" },
    jobUrl: "https://notion.so/careers",
    notes:
      "System design round didn't land — interviewer pushed hard on CRDT internals and ProseMirror plugin model.",
    fromJobMatch: false,
    fitScore: 65,
    status: "interviewing",
    pipeline: notionPipeline,
    currentStageId: notionPipeline[2].id,
    outcome: {
      kind: "rejected",
      stageId: notionPipeline[2].id,
      at: "2026-04-05T19:00:00.000Z",
      sentToLevelUp: true,
      questions: [],
    },
    createdAt: "2026-03-01T08:30:00.000Z",
    updatedAt: "2026-04-05T19:00:00.000Z",
  },
];
