export default {
  page: {
    title: "Board",
    addJob: "Adicionar vaga",
  },
  column: {
    deleteAria: "Excluir coluna",
    renameLabel: "Renomear",
    renameAria: "Renomear coluna",
    deleteLabel: "Excluir",
    moreOptionsAria: "Mais opções",
    insertNamePlaceholder: "Digite o nome da coluna",
    addColumnAria: "Adicionar coluna",
    addColumnLabel: "Adicionar coluna",
    columnNamePlaceholder: "Nome da coluna",
    emptyTitle: "Nenhuma candidatura ainda",
    emptyAppliedHint: "Analise uma vaga em Job Match para começar",
    blockDelete: {
      title: "Não é possível excluir a coluna",
      description: "Mova ou descarte as vagas desta coluna primeiro.",
    },
    confirmDelete: {
      title: 'Excluir "{{label}}"?',
      description: "Esta ação não pode ser desfeita.",
    },
  },
  jobCard: {
    fitSuffix: "% de fit",
    notAnalyzed: "Não analisada",
    ghostingTooltip: "Sem movimento há 7+ dias — ainda está no seu radar?",
  },
  discardZone: {
    label: "Solte aqui para arquivar esta vaga",
  },
  discardDialog: {
    chooseTitle: "Remover {{company}}?",
    chooseDescription:
      "Escolha como arquivar esta vaga. Marcar como Rejeitada vai capturar a etapa para o LevelUp.",
    stageTitle: "Em qual etapa você foi rejeitado?",
    stageDescription: "Selecione a etapa em que aconteceu a rejeição.",
    debriefTitle: "O que deu errado?",
    debriefDescription:
      "Opcional. Adicionar perguntas ajuda você a evoluir depois no LevelUp. Pule se não quiser adicionar nada.",
    discardOption: {
      title: "Descartar",
      description: "Não tem mais interesse ou encontrou algo melhor.",
    },
    rejectedOption: {
      title: "Rejeitada",
      description: "Você foi reprovado em uma etapa. Vamos registrar qual.",
    },
    noStages:
      "Nenhuma etapa de entrevista ainda. Adicione uma etapa antes de descartar como rejeitada.",
    selectStage: "Selecionar",
    questionPlaceholder: "Pergunta que fizeram",
    answerPlaceholder: "Qual deveria ter sido a resposta?",
    addQuestion: "Adicionar pergunta",
    questionLabel: "Pergunta {{n}}",
    removeQuestionAria: "Remover pergunta",
    fillAllFields: "Preencha todos os campos antes de confirmar",
    answerTooLong: "Respostas devem ter no máximo {{max}} caracteres",
    categoryAriaLabel: "Categoria",
    noCategory: "Sem categoria",
  },
} as const;
