export default {
  greeting: {
    morning: "Buenos días",
    afternoon: "Buenas tardes",
    evening: "Buenas noches",
    line: "{{greeting}}, {{name}}",
  },
  subtitle: "Esto es donde está hoy.",
  sections: {
    pipeline: "Pipeline",
    levelUp: "LevelUp",
    quickActions: "Acciones rápidas",
    recentActivity: "Actividad reciente del Board",
  },
  stats: {
    applied: "Postuladas",
    interviewing: "Entrevistando",
    offers: "Ofertas",
    weakPoints: "Puntos débiles",
  },
  quickActions: {
    board: {
      label: "Board",
      description:
        "Su pipeline de un vistazo. Arrastre tarjetas entre etapas, agregue nuevas postulaciones y archive vacantes cuando se cierren.",
    },
    resume: {
      label: "Análisis de Currículum",
      description:
        "Suba su currículum y reciba feedback de la IA sobre puntos fuertes, puntos débiles y compatibilidad con ATS antes de postularse.",
    },
    jobMatch: {
      label: "Job Match",
      description:
        "Pegue una descripción de vacante para evaluar qué tan bien se ajusta a su perfil, detectar señales de alerta y generar un pitch para contactar.",
    },
    levelUp: {
      label: "LevelUp",
      description:
        "Convierta las entrevistas rechazadas en un plan de estudio. Siga las preguntas que lo sorprendieron y márquelas como dominadas con el tiempo.",
    },
  },
  levelUpSummary: {
    pointsToReview_one: "{{count}} punto para revisar",
    pointsToReview_other: "{{count}} puntos para revisar",
  },
  activity: {
    moved: "Movió <strong>{{company}}</strong> a {{target}}",
    added: "Agregó <strong>{{company}}</strong> a Postuladas",
    discarded: "Descartó <strong>{{company}}</strong>",
  },
} as const;
