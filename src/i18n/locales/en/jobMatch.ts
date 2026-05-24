export default {
  page: {
    title: "Job Match",
    subtitle:
      "Paste a job description and find out how well it fits your profile.",
  },
  form: {
    titleLabel: "Job title",
    titlePlaceholder: "Senior Frontend Engineer at Acme",
    descriptionLabel: "Job description",
    descriptionPlaceholder: "Paste the full job description here...",
    additionalContextLabel: "Additional context",
    additionalContextPlaceholder:
      "Anything the job description doesn't cover — recruiter info, company culture impressions, why you're interested...",
    analyze: "Analyze",
  },
  validation: {
    titleRequired: "Title is required",
    descriptionRequired: "Description is required",
    descriptionMax: "Description must be under 8000 characters",
    additionalContextMax: "Additional context must be under 1000 characters",
  },
  loading: {
    analyzingJob: "Analyzing this job",
    identifyingSkills: "Identifying required skills",
    comparingProfile: "Comparing with your profile",
    scoringEnvironment: "Scoring environment signals",
    generatingVerdict: "Generating verdict",
  },
  pitchLoading: {
    composing: "Composing your pitch",
    highlighting: "Highlighting your strengths",
  },
  explainer: {
    howItWorksTitle: "How it works",
    steps: {
      pasteTitle: "Paste the job description",
      pasteDescription:
        "Copy the full JD from any job board — LinkedIn, Greenhouse, Lever, anywhere.",
      compareTitle: "AI compares with your profile",
      compareDescription:
        "Your saved resume profile is matched against the required and nice-to-have skills.",
      scoresTitle: "Get your scores and verdict",
      scoresDescription:
        "See fit, environment, and opportunity scores with a final recommendation.",
      pitchTitle: "Generate your fit statement",
      pitchDescription:
        "After the analysis, generate a personalized answer to the Why are you a good fit? question — ready to paste into any application form.",
    },
    whatYoullGet: "What you'll get",
    exampleOutput: "Example output",
    extras: {
      skillsBreakdown: "Skills breakdown",
      environmentSignals: "Environment signals",
      contractAndSalary: "Contract & salary",
      benefits: "Benefits",
      finalVerdict: "Final verdict",
    },
  },
  result: {
    analyzeAnother: "Analyze another job",
    addToBoard: "Add to Board",
    pitch: {
      generating: "Generating...",
      generated: "Generated",
      whyFit: "Why am I a fit?",
      tooltipAria: "What does this generate?",
      tooltipText:
        "Generates a personalized answer to the Why are you a good fit? question based on your profile and this job description. Ready to paste into any application form.",
      copyAria: "Copy pitch to clipboard",
      copiedAria: "Pitch copied",
    },
    jobOverview: "Job overview",
    skillsBreakdown: "Skills breakdown",
    compensationFormat: "Compensation & format",
    requiredSkills: "Required skills",
    niceToHaveSkills: "Nice to have skills",
    salary: "Salary",
    contractType: "Contract type",
    workType: "Work type",
    benefits: "Benefits",
    envSignalsFooter: {
      positive_one: "{{count}} positive",
      positive_other: "{{count}} positive",
      warning_one: "{{count}} warning",
      warning_other: "{{count}} warnings",
      negative_one: "{{count}} negative",
      negative_other: "{{count}} negative",
    },
    skillsBreakdownFooter: {
      fit_one: "{{count}} fit",
      fit_other: "{{count}} fit",
      partial_one: "{{count}} partial",
      partial_other: "{{count}} partial",
      missing_one: "{{count}} missing",
      missing_other: "{{count}} missing",
    },
  },
  scoreCard: {
    opportunityScore: "Opportunity score",
    scoreOf100: "/ 100",
    fitScore: "Fit score",
    fitSublabel: "Skills match",
    environment: "Environment",
    environmentSublabel: "How healthy is this place",
    environmentAssessment: "Environment assessment",
    opportunityLabels: {
      notWorth: "Not worth applying",
      borderline: "Borderline",
      partial: "Partial opportunity",
      good: "Good opportunity",
      excellent: "Excellent opportunity",
    },
  },
  scoreBar: {
    opportunityScore: "Opportunity score",
    opportunitySublabel: "Worth applying?",
    fitScore: "Fit score",
    fitSublabel: "Skills match",
    environment: "Environment",
    environmentSublabel: "How healthy is this place",
  },
  toasts: {
    couldNotCopy: "Could not copy. Try selecting the text manually.",
    couldNotAnalyze: "Could not analyze the job. Please try again.",
    couldNotGeneratePitch: "Could not generate pitch. Please try again.",
    couldNotAddToBoard: "Could not add job to Board. Please try again.",
  },
  gate: {
    title: "Analyze your resume first",
    description:
      "To get accurate job match results, we need to understand your profile first. Complete the Resume Analyzer and we'll take care of the rest.",
    primary: "Analyze my resume",
    secondary: "I'll do this later",
    devBypass: "Dev: bypass gate",
  },
  addedToBoard: {
    title: "Job added to Board!",
    description: "Your application has been added to the Applied column.",
    primary: "Go to Board",
    secondary: "Add another job",
  },
} as const;
