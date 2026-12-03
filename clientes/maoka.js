// Dados do cliente para o app PIRC U.AI.
// Hoje: valores ilustrativos para demonstração. Na implantação, este arquivo passa a ser gerado
// automaticamente a partir da base do cliente (planilha/Drive) toda manhã.
window.PIRC_CLIENTE = {
  cliente: { nome: "MAOKA Cenografia", curto: "Maoka", socios: ["Miguel", "George"] },
  modulos: ["Financeiro", "Comercial", "Produção"],
  ilustrativo: true,
  referencia: "2026-11-30",          // "hoje" para os cálculos de prazo
  atualizadoEm: "segunda, 30/11 · 08:30",

  caixa: {
    hoje: 48200,
    // saldo previsto no fim de cada semana (8 semanas)
    semanas: [
      { inicio: "30/11", entra: 31000, sai: 21500 },
      { inicio: "07/12", entra: 12500, sai: 18900 },
      { inicio: "14/12", entra: 26000, sai: 24300 },
      { inicio: "21/12", entra: 18000, sai: 9300 },
      { inicio: "28/12", entra: 9000, sai: 22600 },
      { inicio: "04/01", entra: 34000, sai: 19800 },
      { inicio: "11/01", entra: 15000, sai: 17200 },
      { inicio: "18/01", entra: 22000, sai: 16400 }
    ]
  },

  aPagar: [
    { fornecedor: "Madeireira Central", projeto: "Projeto C", valor: 6800, vence: "2026-12-02", status: "aprovar" },
    { fornecedor: "Impressão Grande Formato", projeto: "Projeto F", valor: 3900, vence: "2026-12-02", status: "aprovar" },
    { fornecedor: "Freela montagem (equipe 3)", projeto: "Projeto C", valor: 3200, vence: "2026-12-03", status: "aprovar" },
    { fornecedor: "Locação de iluminação", projeto: "Projeto H", valor: 2450, vence: "2026-12-03", status: "aprovar" },
    { fornecedor: "Transporte e frete", projeto: "Projeto F", valor: 1600, vence: "2026-12-04", status: "agendado" },
    { fornecedor: "Tintas e acabamento", projeto: "Projeto K", valor: 1250, vence: "2026-12-04", status: "agendado" },
    { fornecedor: "Serralheria", projeto: "Projeto H", valor: 1100, vence: "2026-12-05", status: "agendado" },
    { fornecedor: "Aluguel do galpão (parcela)", projeto: "Estrutura", valor: 800, vence: "2026-12-05", status: "agendado" },
    { fornecedor: "Software e assinaturas", projeto: "Estrutura", valor: 400, vence: "2026-12-05", status: "agendado" }
  ],

  aReceber: [
    { cliente: "Cliente Premiação 1", projeto: "Projeto A", valor: 18000, vence: "2026-11-27", status: "pago" },
    { cliente: "Cliente Corporativo 2", projeto: "Projeto D", valor: 14000, vence: "2026-11-24", status: "atrasado" },
    { cliente: "Cliente Entretenimento 3", projeto: "Projeto B", valor: 12000, vence: "2026-12-04", status: "lembrete" },
    { cliente: "Cliente Comercial 4", projeto: "Projeto G", valor: 8000, vence: "2026-12-10", status: "lembrete" }
  ],

  // horasPrev = orçadas; horasUsadas = até agora; horasSemana = registradas nesta semana
  projetos: [
    { nome: "Projeto A", tipo: "Premiações", fase: "Desmontagem", valor: 72000, custo: 47500, horasPrev: 420, horasUsadas: 395, horasSemana: 18, entrega: "2026-12-01" },
    { nome: "Projeto B", tipo: "Entretenimento", fase: "Montagem", valor: 58000, custo: 41800, horasPrev: 360, horasUsadas: 290, horasSemana: 34, entrega: "2026-12-08" },
    { nome: "Projeto C", tipo: "Premiações", fase: "Montagem", valor: 64000, custo: 49900, horasPrev: 400, horasUsadas: 360, horasSemana: 42, entrega: "2026-12-14" },
    { nome: "Projeto D", tipo: "Corporativo", fase: "Entregue", valor: 41000, custo: 27100, horasPrev: 240, horasUsadas: 228, horasSemana: 0, entrega: "2026-11-20" },
    { nome: "Projeto E", tipo: "Comercial", fase: "Produção", valor: 26000, custo: 15600, horasPrev: 160, horasUsadas: 92, horasSemana: 16, entrega: "2026-12-12" },
    { nome: "Projeto F", tipo: "Entretenimento", fase: "Produção", valor: 47000, custo: 33400, horasPrev: 300, horasUsadas: 176, horasSemana: 28, entrega: "2026-12-18" },
    { nome: "Projeto G", tipo: "Comercial", fase: "Montagem", valor: 22000, custo: 14300, horasPrev: 130, horasUsadas: 104, horasSemana: 14, entrega: "2026-12-05" },
    { nome: "Projeto H", tipo: "Corporativo", fase: "Produção", valor: 38000, custo: 24700, horasPrev: 220, horasUsadas: 120, horasSemana: 22, entrega: "2026-12-16" },
    { nome: "Projeto I", tipo: "Premiações", fase: "Projeto", valor: 55000, custo: 34100, horasPrev: 340, horasUsadas: 60, horasSemana: 12, entrega: "2027-01-22" },
    { nome: "Projeto J", tipo: "Corporativo", fase: "Projeto", valor: 19000, custo: 11800, horasPrev: 110, horasUsadas: 24, horasSemana: 8, entrega: "2027-01-15" },
    { nome: "Projeto K", tipo: "Comercial", fase: "Produção", valor: 31000, custo: 20800, horasPrev: 190, horasUsadas: 150, horasSemana: 20, entrega: "2026-12-11" },
    { nome: "Projeto L", tipo: "Entretenimento", fase: "Projeto", valor: 44000, custo: 30400, horasPrev: 280, horasUsadas: 40, horasSemana: 10, entrega: "2027-02-05" },
    { nome: "Projeto M", tipo: "Corporativo", fase: "Montagem", valor: 17000, custo: 10900, horasPrev: 100, horasUsadas: 86, horasSemana: 12, entrega: "2026-12-04" },
    { nome: "Projeto N", tipo: "Comercial", fase: "Projeto", valor: 12000, custo: 7400, horasPrev: 70, horasUsadas: 12, horasSemana: 6, entrega: "2027-01-10" },
    { nome: "Projeto O", tipo: "Premiações", fase: "Produção", valor: 49000, custo: 35800, horasPrev: 310, horasUsadas: 214, horasSemana: 24, entrega: "2026-12-19" },
    { nome: "Projeto P", tipo: "Entretenimento", fase: "Projeto", valor: 36000, custo: 24100, horasPrev: 230, horasUsadas: 30, horasSemana: 8, entrega: "2027-02-12" },
    { nome: "Projeto Q", tipo: "Corporativo", fase: "Produção", valor: 24000, custo: 15100, horasPrev: 150, horasUsadas: 70, horasSemana: 10, entrega: "2026-12-20" },
    { nome: "Projeto R", tipo: "Comercial", fase: "Projeto", valor: 15000, custo: 9300, horasPrev: 90, horasUsadas: 18, horasSemana: 6, entrega: "2027-01-08" },
    { nome: "Projeto S", tipo: "Corporativo", fase: "Projeto", valor: 21000, custo: 13200, horasPrev: 130, horasUsadas: 10, horasSemana: 4, entrega: "2027-01-29" },
    { nome: "Projeto T", tipo: "Entretenimento", fase: "Produção", valor: 29000, custo: 21300, horasPrev: 190, horasUsadas: 132, horasSemana: 14, entrega: "2026-12-15" },
    { nome: "Projeto U", tipo: "Premiações", fase: "Projeto", valor: 61000, custo: 37800, horasPrev: 370, horasUsadas: 22, horasSemana: 6, entrega: "2027-03-02" },
    { nome: "Projeto V", tipo: "Comercial", fase: "Montagem", valor: 18000, custo: 12100, horasPrev: 110, horasUsadas: 101, horasSemana: 10, entrega: "2026-12-03" },
    { nome: "Projeto W", tipo: "Corporativo", fase: "Produção", valor: 27000, custo: 17600, horasPrev: 170, horasUsadas: 84, horasSemana: 12, entrega: "2026-12-17" },
    { nome: "Projeto X", tipo: "Entretenimento", fase: "Projeto", valor: 33000, custo: 22000, horasPrev: 210, horasUsadas: 14, horasSemana: 6, entrega: "2027-02-20" }
  ],

  comercial: {
    etapas: ["Novo contato", "Briefing", "Proposta enviada", "Negociação"],
    propostas: [
      { cliente: "Agência de eventos 1", tipo: "Premiações", valor: 42000, etapa: "Negociação", proximo: "Ajustar prazo de montagem", data: "2026-12-02" },
      { cliente: "Marca de bebidas", tipo: "Comercial", valor: 18000, etapa: "Negociação", proximo: "Ligar para fechar", data: "2026-12-01" },
      { cliente: "Produtora de TV", tipo: "Entretenimento", valor: 28000, etapa: "Proposta enviada", proximo: "Follow-up D+7", data: "2026-12-03" },
      { cliente: "Banco (evento interno)", tipo: "Corporativo", valor: 16000, etapa: "Proposta enviada", proximo: "Follow-up D+14", data: "2026-12-07" },
      { cliente: "Festival de música", tipo: "Entretenimento", valor: 21000, etapa: "Proposta enviada", proximo: "Enviar revisão", data: "2026-11-28" },
      { cliente: "Shopping (Natal)", tipo: "Comercial", valor: 9000, etapa: "Proposta enviada", proximo: "Follow-up D+7", data: "2026-12-04" },
      { cliente: "Associação médica", tipo: "Corporativo", valor: 12000, etapa: "Briefing", proximo: "Visita técnica", data: "2026-12-02" },
      { cliente: "Prêmio regional", tipo: "Premiações", valor: 8000, etapa: "Briefing", proximo: "Mandar proposta", data: "2026-12-01" },
      { cliente: "Loja conceito", tipo: "Comercial", valor: 5000, etapa: "Briefing", proximo: "Fechar escopo", data: "2026-12-05" },
      { cliente: "Indicação do Projeto A", tipo: "Premiações", valor: 4000, etapa: "Novo contato", proximo: "Primeira conversa", data: "2026-12-01" },
      { cliente: "Contato pelo Instagram", tipo: "Corporativo", valor: 2000, etapa: "Novo contato", proximo: "Primeira conversa", data: "2026-12-02" }
    ],
    ano: { enviadas: 96, fechadas: 88 }
  }
};
