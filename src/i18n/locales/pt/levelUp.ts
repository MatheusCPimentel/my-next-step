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
} as const;
