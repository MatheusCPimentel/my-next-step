export default {
  greeting: {
    morning: "Bom dia",
    afternoon: "Boa tarde",
    evening: "Boa noite",
    line: "{{greeting}}, {{name}}",
  },
  subtitle: "Veja como você está hoje.",
  sections: {
    overview: "Visão geral",
    quickActions: "Ações rápidas",
    recentActivity: "Atividade recente",
  },
  stats: {
    openProcesses: "Processos abertos",
    improvementPoints: "Pontos de melhoria",
  },
  quickActions: {
    board: {
      label: "Quadro",
      description:
        "Seu pipeline em um relance. Arraste cartões entre etapas, adicione novas candidaturas e arquive vagas quando elas fecharem.",
    },
    resume: {
      label: "Análise de Currículo",
      description:
        "Envie seu currículo e receba feedback da IA sobre pontos fortes, fracos e compatibilidade com ATS antes de se candidatar.",
    },
    jobMatch: {
      label: "Match de Vaga",
      description:
        "Cole uma descrição de vaga para avaliar o quanto ela combina com seu perfil, identificar sinais de alerta e gerar um pitch para abordagem.",
    },
    levelUp: {
      label: "Evolução",
      description:
        "Transforme entrevistas rejeitadas em um plano de estudos. Acompanhe as perguntas que te pegaram de surpresa e marque-as como dominadas com o tempo.",
    },
  },
  activity: {
    moved: "Você moveu <strong>{{company}}</strong> para {{target}}",
    added: "Você adicionou <strong>{{company}}</strong> em Aplicadas",
    discarded: "Você descartou <strong>{{company}}</strong>",
  },
} as const;
