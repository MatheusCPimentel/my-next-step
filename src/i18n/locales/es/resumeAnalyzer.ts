export default {
  page: {
    title: "Análisis de Currículum",
    uploadSubtitle:
      "Suba su currículum y reciba feedback generado por IA al instante.",
    analysisSubtitle: "Esto es lo que encontramos.",
    analyzeAnother: "Analizar otro currículum",
    confirmProfile: "Confirmar perfil",
    analyzeResume: "Analizar currículum",
  },
  upload: {
    cta: "Suelte su currículum aquí o haga clic para buscar",
    hint: "Solo PDF · máx. 10MB",
    removeAria: "Quitar archivo",
    removeLabel: "Quitar",
    errors: {
      onlyPdf: "Solo se aceptan archivos PDF.",
      tooLarge: "El archivo es demasiado grande. Tamaño máximo: 10MB.",
    },
  },
  loading: {
    reading: "Leyendo su currículum",
    lookingAtStructure: "Analizando la estructura",
    identifyingImpact: "Identificando logros de impacto",
    checkingAts: "Verificando compatibilidad con ATS",
  },
  features: {
    whatWeAnalyze: "Lo que analizamos",
    items: {
      uploadTitle: "Suba su PDF",
      uploadDescription:
        "Leemos su currículum de forma segura. Nada se almacena sin su permiso.",
      scanTitle: "La IA analiza cada sección",
      scanDescription:
        "Experiencia, habilidades, logros, formato y compatibilidad con ATS son evaluados.",
      feedbackTitle: "Reciba su feedback",
      feedbackDescription:
        "Puntos fuertes, puntos débiles y sugerencias prácticas para mejorar su currículum.",
      saveTitle: "Guarde su perfil",
      saveDescription:
        "Confirme el perfil generado por la IA para desbloquear Job Match.",
    },
    extras: {
      strengths: "Puntos fuertes y logros",
      weaknesses: "Puntos débiles y brechas",
      attentionPoints: "Puntos de atención",
      atsScoreTips: "Score ATS y consejos",
    },
  },
  cards: {
    atsScore: "Score ATS",
    scoreOf100: "/ 100",
    topSkills: "Principales habilidades",
    strengths: "Puntos fuertes",
    weaknesses: "Puntos débiles",
    attentionPoints: "Puntos de atención",
    suggestions: "Sugerencias",
  },
  profileModal: {
    title: "Su perfil",
    description:
      "Esto fue lo que la IA entendió sobre usted. Confirme o ajuste antes de guardar.",
    save: "Se ve bien, guardar",
    adjust: "Quiero ajustar",
    adjustPlaceholder: "Describa lo que desea cambiar o agregar...",
    reEvaluate: "Reevaluar",
    reEvaluating: "Reevaluando...",
    savedTitle: "Perfil guardado",
    savedDescription:
      "Ahora puede usar Job Match para analizar descripciones de vacantes contra su perfil.",
    goToJobMatch: "Ir a Job Match",
  },
  toasts: {
    profileUpdated: "Perfil actualizado.",
    couldNotAnalyze: "No se pudo analizar su currículum. Intente de nuevo.",
    couldNotSave: "No se pudo guardar su perfil. Intente de nuevo.",
    couldNotReEvaluate:
      "No se pudo reevaluar su perfil. Intente de nuevo.",
  },
} as const;
