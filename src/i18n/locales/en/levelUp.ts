export default {
  page: {
    title: "Level Up",
    subtitle: "Track your weak points and turn them into strengths.",
  },
  stats: {
    openPoints: "Open points",
    mastered: "Mastered",
    fromRejections: "From rejections",
  },
  toReview: "To review",
  categories: {
    algorithms: "Algorithms",
    "system-design": "System Design",
    behavioral: "Behavioral",
  },
  weakPoint: {
    questionLabel: "Question",
    answerLabel: "Answer",
    fromPrefix: "from: {{source}}",
    masterAria: 'Mark "{{question}}" as mastered',
    unmasterAria: 'Mark "{{question}}" as not mastered',
    editAria: 'Edit "{{question}}"',
    removeAria: 'Remove "{{question}}"',
  },
} as const;
