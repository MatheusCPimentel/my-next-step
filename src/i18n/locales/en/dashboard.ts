export default {
  greeting: {
    morning: "Good morning",
    afternoon: "Good afternoon",
    evening: "Good evening",
    line: "{{greeting}}, {{name}}",
  },
  subtitle: "Here's where you stand today.",
  sections: {
    pipeline: "Pipeline",
    levelUp: "LevelUp",
    quickActions: "Quick actions",
    recentActivity: "Recent activity",
  },
  stats: {
    applied: "Applied",
    interviewing: "Interviewing",
    offers: "Offers",
    weakPoints: "Weak points",
  },
  quickActions: {
    board: {
      label: "Board",
      description: "Track applications across stages.",
    },
    resume: {
      label: "Resume Analyzer",
      description: "AI feedback on your resume.",
    },
    jobMatch: {
      label: "Job Match",
      description: "Score how well a job fits.",
    },
    levelUp: {
      label: "LevelUp",
      description: "Turn rejections into a study plan.",
    },
  },
  activity: {
    moved: "You moved <strong>{{company}}</strong> to {{target}}",
    added: "You added <strong>{{company}}</strong> to Applied",
    discarded: "You discarded <strong>{{company}}</strong>",
  },
} as const;
