export default {
  page: {
    title: "Resume Analyzer",
    uploadSubtitle: "Upload your resume and get AI-powered feedback instantly.",
    analysisSubtitle: "Here's what we found.",
    analyzeAnother: "Analyze another resume",
    confirmProfile: "Confirm profile",
    analyzeResume: "Analyze resume",
  },
  upload: {
    cta: "Drop your resume here or click to browse",
    hint: "PDF only · max 10MB",
    removeAria: "Remove file",
    removeLabel: "Remove",
    errors: {
      onlyPdf: "Only PDF files are supported.",
      tooLarge: "File is too large. Max size is 10MB.",
    },
  },
  loading: {
    reading: "Reading your resume...",
    analyzingExperience: "Analyzing experience...",
    checkingAts: "Checking ATS compatibility...",
    preparingFeedback: "Preparing your feedback...",
  },
  features: {
    whatWeAnalyze: "What we analyze",
    items: {
      uploadTitle: "Upload your PDF",
      uploadDescription:
        "We read your resume securely. Nothing is stored without your permission.",
      scanTitle: "AI scans every section",
      scanDescription:
        "Experience, skills, achievements, formatting and ATS compatibility are all checked.",
      feedbackTitle: "Get your feedback",
      feedbackDescription:
        "Strengths, weaknesses, and actionable suggestions to improve your resume.",
      saveTitle: "Save your profile",
      saveDescription:
        "Confirm your AI-generated profile to unlock Job Match.",
    },
    extras: {
      strengths: "Strengths & achievements",
      weaknesses: "Weaknesses & gaps",
      attentionPoints: "Attention points",
      atsScoreTips: "ATS score & tips",
    },
  },
  cards: {
    atsScore: "ATS score",
    scoreOf100: "/ 100",
    topSkills: "Top skills",
    strengths: "Strengths",
    weaknesses: "Weaknesses",
    attentionPoints: "Attention points",
    suggestions: "Suggestions",
  },
  profileModal: {
    title: "Your profile",
    description:
      "This is what the AI understood about you. Confirm or adjust before saving.",
    save: "Looks good, save",
    adjust: "I want to adjust",
    adjustPlaceholder: "Describe what you want to change or add...",
    reEvaluate: "Re-evaluate",
    reEvaluating: "Re-evaluating...",
    savedTitle: "Profile saved",
    savedDescription:
      "You can now use Job Match to analyze job descriptions against your profile.",
    goToJobMatch: "Go to Job Match",
  },
  toasts: {
    profileUpdated: "Profile updated.",
    couldNotAnalyze: "Could not analyze your resume. Please try again.",
    couldNotSave: "Could not save your profile. Please try again.",
    couldNotReEvaluate:
      "Could not re-evaluate your profile. Please try again.",
  },
} as const;
