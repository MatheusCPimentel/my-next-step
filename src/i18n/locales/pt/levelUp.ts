export default {
  page: {
    title: "LevelUp",
    subtitle:
      "Acompanhe seus pontos fracos e transforme-os em pontos fortes.",
  },
  stats: {
    openPoints: "Pontos abertos",
    mastered: "Dominados",
    fromRejections: "Vindos de rejeições",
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
    masterAria: 'Marcar "{{question}}" como dominada',
    unmasterAria: 'Marcar "{{question}}" como não dominada',
    editAria: 'Editar "{{question}}"',
    removeAria: 'Remover "{{question}}"',
  },
  editCategories: {
    enter: "Editar categorias",
    exit: "Sair do modo de edição",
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
      "Esta ação é permanente. A categoria desaparece, toda pergunta ou resposta dentro dela é perdida para sempre, sem como recuperar.",
    confirm: "Excluir categoria",
    cancel: "Manter",
    deleted: "Categoria excluída",
  },
} as const;
