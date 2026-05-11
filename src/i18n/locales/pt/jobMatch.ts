export default {
  page: {
    title: "Job Match",
    subtitle:
      "Cole uma descrição de vaga e descubra o quanto ela combina com o seu perfil.",
  },
  form: {
    titleLabel: "Cargo da vaga",
    titlePlaceholder: "Engenheiro Frontend Sênior na Acme",
    descriptionLabel: "Descrição da vaga",
    descriptionPlaceholder: "Cole aqui a descrição completa da vaga...",
    additionalContextLabel: "Contexto adicional",
    additionalContextPlaceholder:
      "Algo que a descrição não cobre — informações do recrutador, impressões sobre a cultura da empresa, por que você está interessado...",
    analyze: "Analisar",
  },
  validation: {
    titleRequired: "O cargo é obrigatório",
    descriptionRequired: "A descrição é obrigatória",
    descriptionMax: "A descrição precisa ter menos de 8000 caracteres",
    additionalContextMax: "O contexto adicional precisa ter menos de 1000 caracteres",
  },
  loading: {
    analyzingJob: "Analisando esta vaga",
    identifyingSkills: "Identificando habilidades necessárias",
    comparingProfile: "Comparando com seu perfil",
    scoringEnvironment: "Avaliando o ambiente",
    generatingVerdict: "Gerando veredito",
  },
  pitchLoading: {
    composing: "Compondo seu pitch",
    highlighting: "Destacando seus pontos fortes",
  },
  explainer: {
    howItWorksTitle: "Como funciona",
    steps: {
      pasteTitle: "Cole a descrição da vaga",
      pasteDescription:
        "Copie a descrição completa de qualquer site de vagas — LinkedIn, Greenhouse, Lever, onde for.",
      compareTitle: "A IA compara com o seu perfil",
      compareDescription:
        "Seu perfil salvo é comparado com as habilidades obrigatórias e desejáveis da vaga.",
      scoresTitle: "Receba seus scores e veredito",
      scoresDescription:
        "Veja os scores de fit, ambiente e oportunidade junto com uma recomendação final.",
      pitchTitle: "Gere seu pitch de fit",
      pitchDescription:
        "Após a análise, gere uma resposta personalizada para a pergunta Por que você é um bom fit? — pronta para colar em qualquer formulário de candidatura.",
    },
    whatYoullGet: "O que você vai receber",
    exampleOutput: "Exemplo de saída",
    extras: {
      skillsBreakdown: "Detalhamento de habilidades",
      environmentSignals: "Sinais sobre o ambiente",
      contractAndSalary: "Contrato e salário",
      benefits: "Benefícios",
      finalVerdict: "Veredito final",
    },
  },
  result: {
    analyzeAnother: "Analisar outra vaga",
    addToBoard: "Adicionar ao Board",
    pitch: {
      generating: "Gerando...",
      generated: "Gerado",
      whyFit: "Por que sou um bom fit?",
      tooltipAria: "O que isso gera?",
      tooltipText:
        "Gera uma resposta personalizada para a pergunta Por que você é um bom fit? com base no seu perfil e nesta descrição de vaga. Pronta para colar em qualquer formulário de candidatura.",
      copyAria: "Copiar pitch para a área de transferência",
      copiedAria: "Pitch copiado",
    },
    jobOverview: "Visão geral da vaga",
    skillsBreakdown: "Habilidades técnicas",
    compensationFormat: "Remuneração e modalidade",
    requiredSkills: "Habilidades obrigatórias",
    niceToHaveSkills: "Habilidades desejáveis",
    salary: "Salário",
    contractType: "Tipo de contrato",
    workType: "Modelo de trabalho",
    benefits: "Benefícios",
    envSignalsFooter: {
      positive_one: "{{count}} positivo",
      positive_other: "{{count}} positivos",
      warning_one: "{{count}} alerta",
      warning_other: "{{count}} alertas",
      negative_one: "{{count}} negativo",
      negative_other: "{{count}} negativos",
    },
    skillsBreakdownFooter: {
      fit_one: "{{count}} compatível",
      fit_other: "{{count}} compatíveis",
      partial_one: "{{count}} parcial",
      partial_other: "{{count}} parciais",
      missing_one: "{{count}} ausente",
      missing_other: "{{count}} ausentes",
    },
  },
  scoreCard: {
    opportunityScore: "Score de oportunidade",
    scoreOf100: "/ 100",
    fitScore: "Fit score",
    fitSublabel: "Match de habilidades",
    environment: "Ambiente",
    environmentSublabel: "O quão saudável é este lugar",
    environmentAssessment: "Avaliação do ambiente",
    opportunityLabels: {
      notWorth: "Não vale a pena se candidatar",
      borderline: "No limite",
      partial: "Oportunidade parcial",
      good: "Boa oportunidade",
      excellent: "Excelente oportunidade",
    },
  },
  scoreBar: {
    opportunityScore: "Score de oportunidade",
    opportunitySublabel: "Vale se candidatar?",
    fitScore: "Fit score",
    fitSublabel: "Match de habilidades",
    environment: "Ambiente",
    environmentSublabel: "O quão saudável é este lugar",
  },
  toasts: {
    couldNotCopy: "Não foi possível copiar. Tente selecionar o texto manualmente.",
    couldNotAnalyze: "Não foi possível analisar a vaga. Tente novamente.",
    couldNotGeneratePitch: "Não foi possível gerar o pitch. Tente novamente.",
    couldNotAddToBoard: "Não foi possível adicionar a vaga ao Board. Tente novamente.",
  },
  gate: {
    title: "Analise seu currículo primeiro",
    description:
      "Para ter resultados precisos no Job Match, precisamos entender seu perfil primeiro. Conclua a Análise de Currículo e nós cuidamos do resto.",
    primary: "Analisar meu currículo",
    secondary: "Faço isso depois",
    devBypass: "Dev: pular gate",
  },
  addedToBoard: {
    title: "Vaga adicionada ao Board!",
    description: "Sua candidatura foi adicionada à coluna Aplicadas.",
    primary: "Ir para o Board",
    secondary: "Adicionar outra vaga",
  },
} as const;
