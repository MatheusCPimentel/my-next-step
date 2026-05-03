export default {
  page: {
    title: "Level Up",
    subtitle: "Track your weak points and turn them into strengths.",
  },
  stats: {
    openPoints: "Open points",
    mastered: "Mastered",
    fromRejections: "From rejections",
    addedManually: "Added manually",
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
    fromStage: "From {{stage}}",
    addedManually: "Added manually",
    masterAria: 'Mark "{{question}}" as mastered',
    unmasterAria: 'Mark "{{question}}" as not mastered',
    editAria: 'Edit "{{question}}"',
    removeAria: 'Remove "{{question}}"',
    removedToast: "Question removed",
    undo: "Undo",
  },
  addQuestion: {
    button: "Add question",
    questionPlaceholder: "Question",
    answerPlaceholder: "Answer",
    save: "Save",
    cancel: "Cancel",
  },
  editCategories: {
    enter: "Edit categories",
    exit: "Save & exit",
  },
  editCategory: {
    nameAria: "Category name",
    colorAria: "Change category color",
    dragHandleAria: "Reorder category",
    deleteAria: "Delete category",
  },
  addCategory: {
    button: "Add new category",
    placeholder: "New category name",
    submitAria: "Save category",
    created: "Category created",
  },
  deleteCategory: {
    title: 'Delete "{{name}}"?',
    description:
      "This is permanent. The category disappears, every question and answer inside it is lost forever, with no way to recover.",
    confirm: "Delete category",
    cancel: "Keep it",
    deleted: "Category deleted",
  },
} as const;
