export default {
  page: {
    title: "Board",
    addJob: "Add Job",
  },
  column: {
    deleteAria: "Delete column",
    renameLabel: "Rename",
    renameAria: "Rename column",
    deleteLabel: "Delete",
    moreOptionsAria: "More options",
    insertNamePlaceholder: "Insert column name",
    addColumnAria: "Add column",
    addColumnLabel: "Add column",
    columnNamePlaceholder: "Column name",
    emptyTitle: "No applications yet",
    emptyAppliedHint: "Analyze a job in Job Match to get started",
    blockDelete: {
      title: "Cannot delete column",
      description: "Move or discard the jobs in this column first.",
    },
    confirmDelete: {
      title: 'Delete "{{label}}"?',
      description: "This can't be undone.",
    },
  },
  jobCard: {
    fitSuffix: "% fit",
    notAnalyzed: "Not analyzed",
    ghostingTooltip: "Hasn't moved in 7+ days — still on your radar?",
  },
  discardZone: {
    label: "Drop here to archive this job",
  },
  discardDialog: {
    chooseTitle: "Remove {{company}}?",
    chooseDescription:
      "Choose how to archive this job. Rejected will capture the stage for LevelUp.",
    stageTitle: "Which stage were you rejected at?",
    stageDescription: "Pick the stage where the rejection happened.",
    debriefTitle: "What went wrong?",
    debriefDescription:
      "Optional. Adding questions helps you improve later in LevelUp. Skip if you don't want to add anything.",
    discardOption: {
      title: "Discard",
      description: "No longer interested or found something better.",
    },
    rejectedOption: {
      title: "Rejected",
      description: "Failed at a stage. We'll capture which one.",
    },
    noStages: "No interview stages yet. Add a stage before discarding as rejected.",
    selectStage: "Select",
    questionPlaceholder: "Question they asked",
    answerPlaceholder: "What should the answer have been?",
    addQuestion: "Add question",
    questionLabel: "Question {{n}}",
    removeQuestionAria: "Remove question",
    fillAllFields: "Please fill in all fields before confirming",
    answerTooLong: "Answers must be {{max}} characters or fewer",
    categoryAriaLabel: "Category",
    noCategory: "No category",
  },
} as const;
