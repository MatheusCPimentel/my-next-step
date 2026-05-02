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
    recentActivity: "Recent board activity",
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
      description:
        "Your pipeline at a glance. Drag cards across stages, add new applications, and archive jobs when they close.",
    },
    resume: {
      label: "Resume Analyzer",
      description:
        "Upload your resume and get AI feedback on strengths, weaknesses, and ATS compatibility before you apply anywhere.",
    },
    jobMatch: {
      label: "Job Match",
      description:
        "Paste a job description to score how well it fits your profile, surface red flags, and generate a pitch for outreach.",
    },
    levelUp: {
      label: "LevelUp",
      description:
        "Turn rejected interviews into a study plan. Track the questions that tripped you up and mark them mastered over time.",
    },
  },
  levelUpSummary: {
    pointsToReview_one: "{{count}} point to review",
    pointsToReview_other: "{{count}} points to review",
  },
  activity: {
    moved: "You moved <strong>{{company}}</strong> to {{target}}",
    added: "You added <strong>{{company}}</strong> to Applied",
    discarded: "You discarded <strong>{{company}}</strong>",
  },
} as const;
