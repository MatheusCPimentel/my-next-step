export default {
  page: {
    title: "LevelUp",
    subtitle: "Acompanhe seus pontos fracos e transforme-os em pontos fortes.",
  },
  stats: {
    openPoints: "Pontos abertos",
    mastered: "Dominados",
    fromRejections: "Vindos de rejeições",
    addedManually: "Adicionados manualmente",
  },
  toReview: "Para revisar",
  categories: {
    algorithms: "Algoritmos",
    "system-design": "System Design",
    behavioral: "Comportamental",
  },
  weakPoint: {
    questionLabel: "Pergunta",
    answerLabel: "Resposta",
    fromPrefix: "de: {{source}}",
    fromStage: "De {{stage}}",
    addedManually: "Adicionado manualmente",
    masterAria: 'Marcar "{{question}}" como dominada',
    unmasterAria: 'Marcar "{{question}}" como não dominada',
    editAria: 'Editar "{{question}}"',
    removeAria: 'Remover "{{question}}"',
    removedToast: "Pergunta removida",
    undo: "Desfazer",
  },
  addQuestion: {
    button: "Adicionar pergunta",
    questionPlaceholder: "Pergunta",
    answerPlaceholder: "Resposta",
    save: "Salvar",
    cancel: "Cancelar",
  },
  editCategories: {
    enter: "Editar categorias",
    exit: "Salvar e sair",
  },
  editCategory: {
    nameAria: "Nome da categoria",
    colorAria: "Alterar cor da categoria",
    dragHandleAria: "Reordenar categoria",
    deleteAria: "Excluir categoria",
  },
  addCategory: {
    button: "Adicionar nova categoria",
    placeholder: "Nome da nova categoria",
    submitAria: "Salvar categoria",
    created: "Categoria criada",
  },
  deleteCategory: {
    title: 'Excluir "{{name}}"?',
    description:
      "Esta ação é permanente. A categoria desaparece, toda pergunta e resposta dentro dela é perdida para sempre, sem ter como recuperar.",
    confirm: "Excluir categoria",
    cancel: "Manter",
    deleted: "Categoria excluída",
  },
} as const;
