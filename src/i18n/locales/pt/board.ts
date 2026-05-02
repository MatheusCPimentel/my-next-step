export default {
  page: {
    title: "Board",
    addJob: "Adicionar vaga",
  },
  search: {
    placeholder: "Digite o nome da empresa",
    exitAria: "Limpar busca",
  },
  applied: {
    olderHidden_one:
      "Candidaturas com mais de 14 dias estão ocultas — você tem {{count}} oculta",
    olderHidden_other:
      "Candidaturas com mais de 14 dias estão ocultas — você tem {{count}} ocultas",
  },
  status: {
    applied: "Aplicadas",
    interviewing: "Entrevistando",
    offer: "Oferta",
  },
  empty: {
    applied: "Nenhuma candidatura ainda",
    interviewing: "Nenhuma entrevista em andamento",
    offer: "Sem ofertas ainda, continue tentando",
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
    roundOfTotal_one: "Rodada {{n}} de {{count}}",
    roundOfTotal_other: "Rodada {{n}} de {{count}}",
    noPipeline: "Sem pipeline definido",
    pipelineComplete: "Todas as etapas concluídas",
  },
  discardZone: {
    label: "Solte aqui para arquivar esta vaga",
  },
  discardApplied: {
    title: "Descartar candidatura para {{company}}?",
    body: "Esta candidatura será removida do seu board. Esta ação não pode ser desfeita.",
  },
  discardDialog: {
    intentTitle: "O que aconteceu?",
    intentDescription:
      "Escolha como registrar isso para que possamos te ajudar do jeito certo.",
    intentDiscarded: "Eu descartei esta oportunidade",
    intentRejected: "Eu fui rejeitado",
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
      description: "Remover do Board sem acompanhamento do LevelUp.",
    },
    rejectedOption: {
      title: "Rejeitada",
      description:
        "Capture as perguntas que te pegaram para que o LevelUp possa te ajudar a se preparar.",
    },
    noStages: "Nenhuma etapa do pipeline definida.",
    noStagesContinue: "Continuar sem etapa",
    selectStage: "Selecionar",
    stageContinue: "Continuar",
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
  pipelineSetup: {
    title: "Configure o pipeline para {{company}}",
    description:
      "Adicione as etapas que esta empresa promove. A primeira etapa será sua etapa atual.",
    confirm: "Iniciar entrevistas",
  },
  jobView: {
    myFit: "Meu encaixe",
    job: "Vaga",
    showMore_one: "Ver mais {{count}}",
    showMore_other: "Ver mais {{count}}",
    showLess: "Ver menos",
    closeAria: "Fechar",
    moreOptionsAria: "Mais opções",
    myFitDisabledTooltip:
      "Esta vaga não foi analisada pelo Job Match, então não há análise de encaixe disponível.",
    noInformation: "Nenhuma informação fornecida",
    aiVerdict: "Veredito da IA",
    description: "Descrição",
    requiredSkills: "Habilidades obrigatórias",
    niceToHave: "Desejáveis",
    contract: "Contrato",
    salary: "Salário",
    benefits: "Benefícios",
    jobUrl: "URL da vaga",
    notes: "Anotações",
    fit: "Encaixe",
    opportunity: "Oportunidade",
    environment: "Ambiente",
    environmentAssessment: "Avaliação do ambiente",
    skills: "Habilidades",
    editDate: "Editar data",
    pipeline: {
      pipeline: "Pipeline",
      markComplete: "Marcar como concluído",
      addStage: "Adicionar etapa",
      addStagePlaceholder: "Nome da nova etapa",
      renameStageAria: "Renomear etapa",
      deleteStageAria: "Excluir etapa",
      deleteStageTitle: "Excluir esta etapa?",
      deleteStageDescription:
        "{{name}} será removida do pipeline. Esta ação não pode ser desfeita.",
      reorderStageAria: "Reordenar etapa",
      emptyTitle: "Nenhuma etapa ainda",
      emptyHint:
        "Adicione a primeira etapa para começar a acompanhar o processo.",
      stageNumber: "Etapa {{n}}",
    },
  },
} as const;
