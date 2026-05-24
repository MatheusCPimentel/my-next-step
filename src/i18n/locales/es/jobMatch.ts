export default {
  page: {
    title: "Job Match",
    subtitle:
      "Pegue una descripción de vacante y descubra qué tan bien se ajusta a su perfil.",
  },
  form: {
    titleLabel: "Cargo de la vacante",
    titlePlaceholder: "Ingeniero Frontend Senior en Acme",
    descriptionLabel: "Descripción de la vacante",
    descriptionPlaceholder: "Pegue aquí la descripción completa de la vacante...",
    additionalContextLabel: "Contexto adicional",
    additionalContextPlaceholder:
      "Algo que la descripción no cubre — información del reclutador, impresiones sobre la cultura de la empresa, por qué le interesa...",
    analyze: "Analizar",
  },
  validation: {
    titleRequired: "El cargo es obligatorio",
    descriptionRequired: "La descripción es obligatoria",
    descriptionMax: "La descripción debe tener menos de 8000 caracteres",
    additionalContextMax: "El contexto adicional debe tener menos de 1000 caracteres",
  },
  loading: {
    analyzingJob: "Analizando esta vacante",
    identifyingSkills: "Identificando habilidades necesarias",
    comparingProfile: "Comparando con su perfil",
    scoringEnvironment: "Evaluando señales del ambiente",
    generatingVerdict: "Generando veredicto",
  },
  pitchLoading: {
    composing: "Componiendo su pitch",
    highlighting: "Destacando sus puntos fuertes",
  },
  explainer: {
    howItWorksTitle: "Cómo funciona",
    steps: {
      pasteTitle: "Pegue la descripción de la vacante",
      pasteDescription:
        "Copie la descripción completa de cualquier sitio de vacantes — LinkedIn, Greenhouse, Lever, donde sea.",
      compareTitle: "La IA compara con su perfil",
      compareDescription:
        "Su perfil de currículum guardado se compara con las habilidades obligatorias y deseables.",
      scoresTitle: "Obtenga sus scores y veredicto",
      scoresDescription:
        "Vea los scores de fit, ambiente y oportunidad junto con una recomendación final.",
      pitchTitle: "Genere su pitch de fit",
      pitchDescription:
        "Después del análisis, genere una respuesta personalizada para la pregunta ¿Por qué es usted un buen fit? — lista para pegar en cualquier formulario de postulación.",
    },
    whatYoullGet: "Lo que recibirá",
    exampleOutput: "Ejemplo de salida",
    extras: {
      skillsBreakdown: "Detalle de habilidades",
      environmentSignals: "Señales del ambiente",
      contractAndSalary: "Contrato y salario",
      benefits: "Beneficios",
      finalVerdict: "Veredicto final",
    },
  },
  result: {
    analyzeAnother: "Analizar otra vacante",
    addToBoard: "Agregar al Board",
    pitch: {
      generating: "Generando...",
      generated: "Generado",
      whyFit: "¿Por qué soy un buen fit?",
      tooltipAria: "¿Qué genera esto?",
      tooltipText:
        "Genera una respuesta personalizada para la pregunta ¿Por qué es usted un buen fit? con base en su perfil y esta descripción de vacante. Lista para pegar en cualquier formulario de postulación.",
      copyAria: "Copiar pitch al portapapeles",
      copiedAria: "Pitch copiado",
    },
    jobOverview: "Resumen de la vacante",
    skillsBreakdown: "Detalle de habilidades",
    compensationFormat: "Remuneración y modalidad",
    requiredSkills: "Habilidades obligatorias",
    niceToHaveSkills: "Habilidades deseables",
    salary: "Salario",
    contractType: "Tipo de contrato",
    workType: "Modalidad de trabajo",
    benefits: "Beneficios",
    envSignalsFooter: {
      positive_one: "{{count}} positivo",
      positive_other: "{{count}} positivos",
      warning_one: "{{count}} alerta",
      warning_other: "{{count}} alertas",
      negative_one: "{{count}} negativo",
      negative_other: "{{count}} negativos",
    },
    skillsBreakdownFooter: {
      fit_one: "{{count}} compatible",
      fit_other: "{{count}} compatibles",
      partial_one: "{{count}} parcial",
      partial_other: "{{count}} parciales",
      missing_one: "{{count}} ausente",
      missing_other: "{{count}} ausentes",
    },
  },
  scoreCard: {
    opportunityScore: "Score de oportunidad",
    scoreOf100: "/ 100",
    fitScore: "Fit score",
    fitSublabel: "Match de habilidades",
    environment: "Ambiente",
    environmentSublabel: "Qué tan saludable es este lugar",
    environmentAssessment: "Evaluación del ambiente",
    opportunityLabels: {
      notWorth: "No vale la pena postularse",
      borderline: "Al límite",
      partial: "Oportunidad parcial",
      good: "Buena oportunidad",
      excellent: "Excelente oportunidad",
    },
  },
  scoreBar: {
    opportunityScore: "Score de oportunidad",
    opportunitySublabel: "¿Vale la pena postularse?",
    fitScore: "Fit score",
    fitSublabel: "Match de habilidades",
    environment: "Ambiente",
    environmentSublabel: "Qué tan saludable es este lugar",
  },
  toasts: {
    couldNotCopy: "No se pudo copiar. Intente seleccionar el texto manualmente.",
    couldNotAnalyze: "No se pudo analizar la vacante. Intente de nuevo.",
    couldNotGeneratePitch: "No se pudo generar el pitch. Intente de nuevo.",
    couldNotAddToBoard: "No se pudo agregar la vacante al Board. Intente de nuevo.",
  },
  gate: {
    title: "Analice su currículum primero",
    description:
      "Para obtener resultados precisos en Job Match, necesitamos entender su perfil primero. Complete el Análisis de Currículum y nos encargamos del resto.",
    primary: "Analizar mi currículum",
    secondary: "Lo haré después",
    devBypass: "Dev: omitir bloqueo",
  },
  addedToBoard: {
    title: "¡Vacante agregada al Board!",
    description: "Su postulación fue agregada a la columna Postuladas.",
    primary: "Ir al Board",
    secondary: "Agregar otra vacante",
  },
} as const;
