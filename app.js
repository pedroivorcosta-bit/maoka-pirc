/* PIRC U.AI · app do cliente
   Uma base para todos os clientes. Os dados vêm de clientes/<cliente>.js (window.PIRC_CLIENTE).
   Telas comuns: Início e Caixa. Telas por tipo de negócio:
     - serviços por projeto (ex.: Maoka): Projetos e Comercial  → dados "projetos" e "comercial"
     - restaurante (ex.: Costa e Freitas): Vendas e Custos       → dados "vendas" e "custos" */
(function () {
  const D = window.PIRC_CLIENTE;
  if (!D) { document.body.innerHTML = '<p style="padding:24px">Cliente não encontrado.</p>'; return; }

  // ---------- utilidades ----------
  const brl = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");
  const preco = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mil = (v) => (v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil";
  const pct = (v) => Math.round(v * 100) + "%";
  const pct1 = (v) => (v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dia = (iso) => new Date(iso + "T12:00:00");
  const hoje = dia(D.referencia);
  const diasAte = (iso) => Math.round((dia(iso) - hoje) / 86400000);
  const dataCurta = (iso) => { const d = dia(iso); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); };
  const semanaDia = (iso) => ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][dia(iso).getDay()];
  const soma = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const tri = '<svg class="tri" viewBox="0 0 120 104" aria-hidden="true"><path d="M60 0L120 104H0Z"/></svg>';
  const $ = (id) => document.getElementById(id);
  const cartao = (ir, rotulo, valor, sub) => `<button class="cartao" data-ir="${ir}"><div class="rotulo">${rotulo}</div><div class="valor num">${valor}</div><div class="sub">${sub}</div></button>`;

  // ---------- telas e navegação ----------
  const ICONES = {
    inicio: ["Início", '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    caixa: ["Caixa", '<path d="M3 17l5-5 4 4 8-8"/><path d="M15 8h5v5"/>'],
    projetos: ["Projetos", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>'],
    comercial: ["Comercial", '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>'],
    vendas: ["Vendas", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
    custos: ["Custos", '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>']
  };
  const telas = D.telas || ["inicio", "caixa", "projetos", "comercial"];
  $("nav").innerHTML = telas.map((t) => `<button data-tela="${t}"><svg viewBox="0 0 24 24">${ICONES[t][1]}</svg>${ICONES[t][0]}<span class="ponto"></span></button>`).join("");
  $("telas").innerHTML = telas.map((t) => `<section class="tela" id="t-${t}"></section>`).join("");

  // ---------- topo ----------
  $("cliente").textContent = D.cliente.nome;
  $("atualizado").textContent = "Atualizado " + D.atualizadoEm;
  document.title = D.cliente.curto + " · PIRC U.AI";
  if (!D.ilustrativo) $("aviso").remove();

  // ---------- caixa (comum) ----------
  let saldo = D.caixa.hoje;
  const semanas = D.caixa.semanas.map((s) => { saldo += s.entra - s.sai; return { ...s, saldo }; });
  const previsto30 = semanas[3] ? semanas[3].saldo : saldo;
  const pagar = D.aPagar;
  const pagarTotal = soma(pagar, (c) => c.valor);
  const aprovar = pagar.filter((c) => c.status === "aprovar");
  const receber = D.aReceber || [];
  const recebido = receber.filter((r) => r.status === "pago");
  const atrasados = receber.filter((r) => r.status === "atrasado");

  const alertas = [];      // { cor: "vermelho" | "amarelo", txt }
  const cartoes = [];      // cartões da tela Início

  // ---------- serviços por projeto ----------
  if (D.projetos) {
    const ativos = D.projetos.filter((p) => p.fase !== "Entregue");
    const uso = (p) => p.horasUsadas / p.horasPrev;
    const margem = (p) => (p.valor - p.custo) / p.valor;
    ativos.filter((p) => uso(p) >= 0.85 && p.fase !== "Desmontagem").sort((a, b) => uso(b) - uso(a)).forEach((p) => {
      const d = diasAte(p.entrega);
      alertas.push({ cor: "vermelho", txt: `<b>${esc(p.nome)}</b> já usou ${pct(uso(p))} das horas previstas e faltam ${d <= 7 ? d + " dias" : Math.round(d / 7) + " semanas"} para a entrega.` });
    });
    cartoes.push(cartao("projetos", "Projetos rodando", ativos.length, `${soma(D.projetos, (p) => p.horasSemana)} h nesta semana`));

    const tipos = [...new Set(D.projetos.map((p) => p.tipo))];
    let filtro = "Todos";
    const telaProjetos = () => {
      const lista = ativos.filter((p) => filtro === "Todos" || p.tipo === filtro).sort((a, b) => uso(b) - uso(a));
      const porTipo = tipos.map((t) => {
        const ps = D.projetos.filter((p) => p.tipo === t);
        const v = soma(ps, (p) => p.valor), c = soma(ps, (p) => p.custo);
        return { t, n: ps.length, ticket: v / ps.length, margem: (v - c) / v };
      }).sort((a, b) => b.margem - a.margem);
      $("t-projetos").innerHTML = `
        <h2>Projetos</h2>
        <p class="lead">${ativos.length} em execução, ordenados por quanto das horas previstas já foi usado.</p>
        <div class="filtros">${["Todos", ...tipos].map((t) => `<button class="filtro ${t === filtro ? "ativo" : ""}" data-filtro="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        <ul class="lista">${lista.map((p) => {
          const u = uso(p), cls = u >= 0.85 ? "alto" : u >= 0.7 ? "medio" : "";
          return `<li class="item"><div><div class="nome">${esc(p.nome)}</div><div class="meta">${esc(p.tipo)} · ${esc(p.fase)} · entrega ${dataCurta(p.entrega)}</div>
            <div class="barra ${cls}"><i style="width:${Math.min(100, u * 100)}%"></i></div></div>
            <div class="dir"><div class="v num">${pct(u)} das horas</div><div class="meta num">${p.horasUsadas} de ${p.horasPrev} h · margem ${pct(margem(p))}</div></div></li>`;
        }).join("")}</ul>
        <h3>Margem por tipo de projeto</h3>
        <table class="tabela"><thead><tr><th>Tipo</th><th>Projetos</th><th>Ticket médio</th><th>Margem</th></tr></thead>
        <tbody>${porTipo.map((r, i) => `<tr><td>${i === 0 ? "<b>" + esc(r.t) + "</b>" : esc(r.t)}</td><td class="num">${r.n}</td><td class="num">${mil(r.ticket)}</td><td class="num">${i === 0 ? "<b>" + pct(r.margem) + "</b>" : pct(r.margem)}</td></tr>`).join("")}</tbody></table>`;
    };
    telaProjetos();
    $("t-projetos").addEventListener("click", (e) => { const b = e.target.closest("[data-filtro]"); if (b) { filtro = b.dataset.filtro; telaProjetos(); } });
  }

  if (D.comercial) {
    const propostas = D.comercial.propostas;
    const abertas = soma(propostas, (p) => p.valor);
    cartoes.push(cartao("comercial", "Propostas abertas", propostas.length, `${brl(abertas)} em negociação`));
    const porEtapa = D.comercial.etapas.map((e) => { const ps = propostas.filter((p) => p.etapa === e); return { e, n: ps.length, v: soma(ps, (p) => p.valor) }; });
    const maxV = Math.max(...porEtapa.map((x) => x.v));
    const taxa = D.comercial.ano.fechadas / D.comercial.ano.enviadas;
    const proximos = [...propostas].sort((a, b) => (a.data < b.data ? -1 : 1));
    $("t-comercial").innerHTML = `
      <h2>Comercial</h2>
      <p class="lead">${propostas.length} oportunidades abertas somando ${brl(abertas)}.</p>
      <div class="funil">${porEtapa.map((x) => `
        <div class="etapa"><div class="trilho"><div class="enchido" style="width:${Math.max(8, (x.v / maxV) * 100)}%"></div>
          <div class="txt"><span>${esc(x.e)}</span><b class="num">${x.n}</b></div></div><div class="val num">${brl(x.v)}</div></div>`).join("")}
      </div>
      <div class="grade">
        <div class="cartao"><div class="rotulo">Fechamento no ano</div><div class="valor num">${pct(taxa)}</div><div class="sub">${D.comercial.ano.fechadas} de ${D.comercial.ano.enviadas} propostas</div></div>
        <div class="cartao"><div class="rotulo">Ticket médio aberto</div><div class="valor num">${mil(abertas / propostas.length)}</div><div class="sub">por proposta</div></div>
      </div>
      ${taxa > 0.8 ? `<div class="alertas" style="margin-top:12px"><div class="alerta amarelo">${tri}<p>Fechar ${pct(taxa)} das propostas é sinal de demanda forte e, muitas vezes, de preço abaixo do que o cliente aceita pagar.</p></div></div>` : ""}
      <h3>Próximos passos</h3>
      <ul class="lista">${proximos.map((p) => {
        const d = diasAte(p.data);
        const quando = d < 0 ? `<span class="pilula vermelha">${-d}d atrasado</span>` : d === 0 ? `<span class="pilula amarela">Hoje</span>` : `<span class="pilula">${semanaDia(p.data)}, ${dataCurta(p.data)}</span>`;
        return `<li class="item"><div><div class="nome">${esc(p.cliente)}</div><div class="meta">${esc(p.etapa)} · ${esc(p.proximo)}</div></div><div class="dir"><div class="v num">${brl(p.valor)}</div>${quando}</div></li>`;
      }).join("")}</ul>`;
  }

  // ---------- restaurante: vendas ----------
  if (D.vendas) {
    const V = D.vendas;
    const canais = V.canais;                                   // ["Salão", "Delivery próprio", "iFood"]
    const totDia = (d) => soma(d.valores, (x) => x);
    const totSemana = soma(V.dias, totDia);
    const clientesSalao = soma(V.dias, (d) => d.clientesSalao);
    const ticket = soma(V.dias, (d) => d.valores[0]) / clientesSalao;
    const varSem = totSemana / V.semanaAnterior - 1;
    const maxDia = Math.max(...V.dias.map(totDia));
    const porCanal = canais.map((c, i) => ({ c, v: soma(V.dias, (d) => d.valores[i]), taxa: V.taxas[i] }));
    const pior = V.dias.reduce((m, d) => (totDia(d) < totDia(m) ? d : m), V.dias[0]);
    const custoTaxas = soma(porCanal, (x) => x.v * x.taxa);

    cartoes.unshift(cartao("vendas", "Vendas da semana", brl(totSemana), `${pct(totSemana / V.metaSemana)} da meta · ${varSem >= 0 ? "▲" : "▼"} ${pct(Math.abs(varSem))} vs. anterior`));
    if (totSemana < V.metaSemana) alertas.push({ cor: "amarelo", txt: `Vendas da semana ficaram <b>${brl(V.metaSemana - totSemana)}</b> abaixo da meta de ${brl(V.metaSemana)}.` });
    const ifood = porCanal.find((x) => /ifood/i.test(x.c));
    if (ifood && ifood.taxa >= 0.2) alertas.push({ cor: "amarelo", txt: `O iFood vendeu ${brl(ifood.v)} na semana e ficou com <b>${brl(ifood.v * ifood.taxa)}</b> em taxas (${pct(ifood.taxa)}). Vale empurrar o delivery próprio.` });

    const cores = ["var(--grafite)", "#9A938D", "var(--vermelho)"];
    $("t-vendas").innerHTML = `
      <h2>Vendas</h2>
      <p class="lead">Semana de ${dataCurta(V.dias[0].data)} a ${dataCurta(V.dias[V.dias.length - 1].data)}, por dia e por canal.</p>
      <section class="destaque">
        <div class="rotulo">Vendas da semana</div>
        <div class="valor num">${brl(totSemana)}</div>
        <div class="sub">Meta ${brl(V.metaSemana)} · <b>${pct(totSemana / V.metaSemana)}</b>
          <span class="${varSem >= 0 ? "seta-sobe" : "seta-desce"}">${varSem >= 0 ? "▲" : "▼"} ${pct(Math.abs(varSem))} vs. semana anterior</span></div>
      </section>
      <h3>Dia a dia</h3>
      <div class="legenda" style="padding:0 0 8px">${canais.map((c, i) => `<span style="--c:${cores[i]}">${esc(c)}</span>`).join("")}</div>
      <div class="dias">${V.dias.map((d) => `
        <div class="dia-linha${d === pior ? " fraco" : ""}"><span class="dia-nome">${semanaDia(d.data)} ${dataCurta(d.data)}</span>
          <div class="pilha" style="width:${(totDia(d) / maxDia) * 100}%">${d.valores.map((v, i) => `<i style="flex:${v};background:${cores[i]}" title="${esc(canais[i])}: ${brl(v)}"></i>`).join("")}</div>
          <span class="dia-total num">${mil(totDia(d))}</span></div>`).join("")}</div>
      <p class="meta" style="margin:8px 0 0">${semanaDia(pior.data)} foi o dia mais fraco (${brl(totDia(pior))}). Bom dia para promoção ou para folga da equipe.</p>
      <div class="grade">
        <div class="cartao"><div class="rotulo">Ticket médio salão</div><div class="valor num">${brl(ticket)}</div><div class="sub">${clientesSalao} clientes na semana</div></div>
        <div class="cartao"><div class="rotulo">Taxas de venda</div><div class="valor num">${brl(custoTaxas)}</div><div class="sub">${pct1(custoTaxas / totSemana)} do que entrou</div></div>
      </div>
      <h3>Por canal</h3>
      <table class="tabela"><thead><tr><th>Canal</th><th>Vendas</th><th>Parte</th><th>Taxa</th><th>Fica</th></tr></thead>
      <tbody>${porCanal.map((x) => `<tr><td>${esc(x.c)}</td><td class="num">${mil(x.v)}</td><td class="num">${pct(x.v / totSemana)}</td><td class="num">${pct(x.taxa)}</td><td class="num"><b>${mil(x.v * (1 - x.taxa))}</b></td></tr>`).join("")}</tbody></table>`;
  }

  // ---------- restaurante: custos ----------
  if (D.custos) {
    const C = D.custos;
    const compras = soma(C.compras, (x) => x.valor);
    const cmv = compras / C.faturamentoMes;
    const fixos = soma(C.fixos, (x) => x.valor);
    const equilibrio = fixos / (1 - cmv);
    const resultado = C.faturamentoMes - compras - fixos;
    const maxCat = Math.max(...C.compras.map((x) => x.valor));

    cartoes.push(cartao("custos", "CMV do mês", pct1(cmv), `meta ${pct(C.cmvMeta)} · ${cmv > C.cmvMeta ? "acima" : "dentro"}`));
    if (cmv > C.cmvMeta) alertas.unshift({ cor: "vermelho", txt: `O CMV está em <b>${pct1(cmv)}</b>, acima da meta de ${pct(C.cmvMeta)}. Isso custa cerca de ${brl((cmv - C.cmvMeta) * C.faturamentoMes)} no mês.` });
    C.precos.filter((p) => p.agora / p.antes - 1 >= 0.1).forEach((p) =>
      alertas.push({ cor: "vermelho", txt: `<b>${esc(p.item)}</b> subiu ${pct(p.agora / p.antes - 1)} no ${esc(p.fornecedor)} (de ${preco(p.antes)} para ${preco(p.agora)} ${esc(p.unidade)}). Hora de cotar outro fornecedor ou rever o preço do prato.` }));

    $("t-custos").innerHTML = `
      <h2>Custos</h2>
      <p class="lead">${esc(C.mes)}: quanto da venda vai para compras, equipe e contas fixas.</p>
      <div class="grade">
        <div class="cartao"><div class="rotulo">CMV</div><div class="valor num" style="color:${cmv > C.cmvMeta ? "var(--vermelho)" : "inherit"}">${pct1(cmv)}</div><div class="sub">meta ${pct(C.cmvMeta)}</div></div>
        <div class="cartao"><div class="rotulo">Sobra do mês</div><div class="valor num">${brl(resultado)}</div><div class="sub">${pct1(resultado / C.faturamentoMes)} do faturamento</div></div>
      </div>
      <h3>Compras por categoria</h3>
      <ul class="lista">${[...C.compras].sort((a, b) => b.valor - a.valor).map((x) => `
        <li class="item"><div style="flex:1"><div class="nome">${esc(x.categoria)}</div><div class="barra" style="width:100%"><i style="width:${(x.valor / maxCat) * 100}%"></i></div></div>
        <div class="dir"><div class="v num">${brl(x.valor)}</div><div class="meta num">${pct1(x.valor / C.faturamentoMes)} da venda</div></div></li>`).join("")}</ul>
      <div class="total"><span>Total de compras (CMV)</span><b class="num">${brl(compras)}</b></div>
      <h3>Preços que mudaram</h3>
      <ul class="lista">${C.precos.map((p) => { const v = p.agora / p.antes - 1; return `
        <li class="item"><div><div class="nome">${esc(p.item)}</div><div class="meta">${esc(p.fornecedor)} · ${preco(p.antes)} → ${preco(p.agora)} ${esc(p.unidade)}</div></div>
        <div class="dir"><span class="pilula ${v >= 0.1 ? "vermelha" : v > 0 ? "amarela" : "verde"}">${v >= 0 ? "+" : ""}${pct(v)}</span></div></li>`; }).join("")}</ul>
      <h3>Equipe e contas fixas</h3>
      <ul class="lista">${C.fixos.map((x) => `
        <li class="item"><div><div class="nome">${esc(x.nome)}</div>${x.vence ? `<div class="meta">vence ${dataCurta(x.vence)}</div>` : ""}</div><div class="dir"><div class="v num">${brl(x.valor)}</div></div></li>`).join("")}</ul>
      <div class="total"><span>Total fixo do mês</span><b class="num">${brl(fixos)}</b></div>
      <div class="alertas" style="margin-top:16px"><div class="alerta amarelo">${tri}<p>Com esses custos, o restaurante precisa vender <b>${brl(equilibrio)}</b> no mês só para empatar (cerca de ${brl(equilibrio / 30)} por dia).</p></div></div>`;
  }

  // ---------- alertas de caixa (comuns) ----------
  atrasados.forEach((r) => alertas.push({ cor: "vermelho", txt: `<b>${esc(r.cliente)}</b> está ${-diasAte(r.vence)} dias atrasado (${brl(r.valor)}). A cobrança automática já foi enviada.` }));
  if (aprovar.length) {
    const limite = aprovar.reduce((m, c) => (c.vence < m ? c.vence : m), aprovar[0].vence);
    alertas.push({ cor: "amarelo", txt: `${aprovar.length} contas somando <b>${brl(soma(aprovar, (c) => c.valor))}</b> esperam aprovação no banco até ${semanaDia(limite)}, ${dataCurta(limite)}.` });
  }
  const queda = semanas.find((s, i) => i > 0 && s.saldo < semanas[i - 1].saldo - (D.caixa.alertaQueda || 10000));
  if (queda) alertas.push({ cor: "amarelo", txt: `Na semana de ${queda.inicio} o caixa cai para <b>${brl(queda.saldo)}</b>. ${D.caixa.dicaQueda || "Vale puxar recebimentos para antes."}` });

  // ---------- INÍCIO ----------
  cartoes.splice(D.vendas ? 1 : 0, 0, cartao("caixa", "A pagar na semana", brl(pagarTotal), `${pagar.length} contas · ${aprovar.length} para aprovar`));
  if (receber.length && !D.vendas) cartoes.splice(1, 0, cartao("caixa", "Cobranças", brl(soma(receber, (r) => r.valor)), `${receber.length} clientes · ${recebido.length} pago${atrasados.length ? " · " + atrasados.length + " atrasado" : ""}`));
  if (receber.length && D.vendas) cartoes.push(cartao("caixa", "A receber", brl(soma(receber.filter((r) => r.status !== "pago"), (r) => r.valor)), "cartões e apps nos próximos dias"));
  const varia = previsto30 - D.caixa.hoje;
  const nomes = D.cliente.socios && D.cliente.socios.length ? ", " + esc(D.cliente.socios.join(" e ")) : "";
  $("t-inicio").innerHTML = `
    <h2>Bom dia${nomes}.</h2>
    <p class="lead">${esc(D.cliente.frase || "Os números da semana, prontos para a reunião.")}</p>
    <section class="destaque">
      <div class="rotulo">Caixa hoje</div>
      <div class="valor num">${brl(D.caixa.hoje)}</div>
      <div class="sub">Previsto em 30 dias: <b class="num">${brl(previsto30)}</b>
        <span class="${varia >= 0 ? "seta-sobe" : "seta-desce"}">${varia >= 0 ? "▲" : "▼"} ${mil(Math.abs(varia))}</span></div>
    </section>
    <div class="grade">${cartoes.slice(0, 4).join("")}</div>
    <h3>Pede atenção</h3>
    <div class="alertas">${alertas.map((a) => `<div class="alerta ${a.cor === "amarelo" ? "amarelo" : ""}">${tri}<p>${a.txt}</p></div>`).join("") || '<p class="lead">Nada fora do normal esta semana.</p>'}</div>`;

  // ---------- CAIXA ----------
  const statusPagar = { aprovar: ["Aprovar", "amarela"], agendado: ["Agendado", ""], pago: ["Pago", "verde"] };
  const statusReceber = { pago: ["Pago", "verde"], atrasado: ["Atrasado", "vermelha"], lembrete: ["Lembrete enviado", ""], cobrado: ["Cobrado", "amarela"], previsto: ["Previsto", ""] };
  $("t-caixa").innerHTML = `
    <h2>Caixa</h2>
    <p class="lead">Saldo previsto para as próximas 8 semanas, com o que já está lançado.</p>
    <div class="grafico">${graficoCaixa()}</div>
    <h3>A pagar nesta semana</h3>
    <ul class="lista">${pagar.map((c) => `
      <li class="item"><div><div class="nome">${esc(c.fornecedor)}</div><div class="meta">${esc(c.projeto)} · vence ${semanaDia(c.vence)}, ${dataCurta(c.vence)}</div></div>
      <div class="dir"><div class="v num">${brl(c.valor)}</div><span class="pilula ${statusPagar[c.status][1]}">${statusPagar[c.status][0]}</span></div></li>`).join("")}
    </ul>
    <div class="total"><span>Nada sai sem aprovação do sócio no app do banco.</span><b class="num">${brl(pagarTotal)}</b></div>
    ${receber.length ? `<h3>A receber</h3>
    <ul class="lista">${receber.map((r) => `
      <li class="item"><div><div class="nome">${esc(r.cliente)}</div><div class="meta">${esc(r.projeto)} · ${r.status === "pago" ? "recebido" : r.status === "previsto" ? "cai" : "vence"} ${dataCurta(r.vence)}</div></div>
      <div class="dir"><div class="v num">${brl(r.valor)}</div><span class="pilula ${statusReceber[r.status][1]}">${statusReceber[r.status][0]}</span></div></li>`).join("")}
    </ul>
    <div class="total"><span>${esc(D.caixa.notaReceber || "Cobrança automática em nome do Financeiro " + D.cliente.curto + ".")}</span><b class="num">${brl(soma(receber, (r) => r.valor))}</b></div>` : ""}`;

  function graficoCaixa() {
    const W = 520, H = 220, L = 8, R = 8, T = 28, B = 28;
    const vals = [D.caixa.hoje, ...semanas.map((s) => s.saldo)];
    const lbls = ["hoje", ...semanas.map((s) => s.inicio)];
    const max = Math.max(...vals) * 1.08, min = Math.min(...vals) * 0.8;
    const x = (i) => L + 14 + (i * (W - L - R - 28)) / (vals.length - 1);
    const y = (v) => T + (H - T - B) * (1 - (v - min) / (max - min));
    const pts = vals.map((v, i) => [x(i), y(v)]);
    const linha = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = linha + ` L ${x(vals.length - 1)} ${H - B} L ${x(0)} ${H - B} Z`;
    const iMin = vals.indexOf(Math.min(...vals.slice(1)));
    const marcar = new Set([0, 4, iMin, vals.length - 1]);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Saldo previsto: hoje ${brl(vals[0])}, em 8 semanas ${brl(vals[vals.length - 1])}">
      <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--vermelho)" stop-opacity=".16"/><stop offset="1" stop-color="var(--vermelho)" stop-opacity="0"/></linearGradient></defs>
      <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="var(--linha)"/>
      <line x1="${x(4)}" x2="${x(4)}" y1="${T - 18}" y2="${H - B}" stroke="var(--linha)" stroke-dasharray="3 4"/>
      <text x="${x(4) + 6}" y="${T - 10}">30 dias</text>
      <path d="${area}" fill="url(#g)"/>
      <path d="${linha}" fill="none" stroke="var(--vermelho)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${marcar.has(i) ? 4.5 : 3}" fill="${marcar.has(i) ? "var(--vermelho)" : "var(--fundo)"}" stroke="var(--vermelho)" stroke-width="2"/>`).join("")}
      ${pts.map((p, i) => marcar.has(i) ? `<text x="${p[0]}" y="${i === iMin ? p[1] + 20 : p[1] - 11}" text-anchor="middle" class="lbl-forte">${mil(vals[i])}</text>` : "").join("")}
      ${pts.map((p, i) => `<text x="${p[0]}" y="${H - 8}" text-anchor="middle">${lbls[i]}</text>`).join("")}
    </svg>`;
  }

  // ---------- navegação ----------
  function ir(t) {
    document.querySelectorAll(".tela").forEach((s) => s.classList.toggle("ativa", s.id === "t-" + t));
    document.querySelectorAll(".nav button").forEach((b) => { const a = b.dataset.tela === t; b.classList.toggle("ativo", a); b.setAttribute("aria-current", a ? "page" : "false"); });
    window.scrollTo({ top: 0 });
    try { if (location.hash !== "#" + t) history.replaceState(null, "", "#" + t); } catch (e) {}
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-tela],[data-ir]"); if (b) ir(b.dataset.tela || b.dataset.ir); });
  const telaDoHash = () => { const h = location.hash.slice(1); return telas.includes(h) ? h : "inicio"; };
  window.addEventListener("hashchange", () => ir(telaDoHash()));
  ir(telaDoHash());
})();
