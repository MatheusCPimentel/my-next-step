export default {
  greeting: {
    morning: "Bom dia",
    afternoon: "Boa tarde",
    evening: "Boa noite",
    line: "{{greeting}}, {{name}}",
  },
  subtitle: "Veja como você está hoje.",
  sections: {
    pipeline: "Pipeline",
    levelUp: "LevelUp",
    quickActions: "Ações rápidas",
    recentActivity: "Atividade recente",
  },
  stats: {
    applied: "Aplicadas",
    interviewing: "Entrevistando",
    offers: "Ofertas",
    weakPoints: "Pontos fracos",
  },
  quickActions: {
    board: {
      label: "Board",
      description: "Acompanhe candidaturas entre etapas.",
    },
    resume: {
      label: "Análise de Currículo",
      description: "Feedback de IA no seu currículo.",
    },
    jobMatch: {
      label: "Job Match",
      description: "Avalie o quanto uma vaga combina com você.",
    },
    levelUp: {
      label: "LevelUp",
      description: "Transforme rejeições em um plano de estudos.",
    },
  },
  activity: {
    moved: "Você moveu <strong>{{company}}</strong> para {{target}}",
    added: "Você adicionou <strong>{{company}}</strong> em Aplicadas",
    discarded: "Você descartou <strong>{{company}}</strong>",
  },
} as const;
