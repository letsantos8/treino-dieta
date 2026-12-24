// Telas do app. Os dados ficam só neste aparelho (localStorage).
{
const CHAVE = 'treino-dieta-v1', $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nf = (n, c = 0) => (+n || 0).toLocaleString('pt-BR', {minimumFractionDigits: c, maximumFractionDigits: c});
const num = v => { const n = parseFloat(String(v).trim().replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const hoje = () => iso(new Date());
const dataTxt = (s, o = {day: 'numeric', month: 'short'}) => deIso(s).toLocaleDateString('pt-BR', o);
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const IC = {
  hoje: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', dieta: '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-3 2-3 8 0 10v8M17 3v10"/>',
  treino: '<path d="M7 7v10M17 7v10M4 9v6M20 9v6M7 12h10"/>', evolucao: '<path d="M4 19h16M5 14l4-4 4 3 6-7"/>', cfg: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  ant: '<path d="m15 5-7 7 7 7"/>', prox: '<path d="m9 5 7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="m5 12 5 5L19 7"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

const PADRAO = {inicio: '2027-01-01', fimFoco: '2027-03-31', defFoco: 400, defCont: 250, prot: 2, gord: 0.8, evita: [], iguais: false, semana: SEMANA};
const DATA = /^\d{4}-\d\d-\d\d$/;
const faixa = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) && n >= a && n <= b ? n : d; };
const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
// Só entram dados no formato esperado, venham do aparelho ou de uma cópia colada.
function normaliza(e) {
  e = obj(e); const p = obj(e.perfil), c = obj(e.cfg), s = {perfil: null, cfg: {...PADRAO}, dias: {}, semanas: {}, pesos: {}, medidas: {}, alimentos: []};
  s.cfg.iguais = c.iguais === true;
  if (/^[mh]$/.test(p.sexo) && DATA.test(p.nasc) && faixa(p.peso, 30, 300) && faixa(p.altura, 120, 230))
    s.perfil = {sexo: p.sexo, nasc: p.nasc, peso: +p.peso, altura: +p.altura, fator: faixa(p.fator, 1.2, 2, 1.55), alvo: faixa(p.alvo, 30, 300, null) || null, cuidado: !!p.cuidado};
  for (const k of ['inicio', 'fimFoco']) if (DATA.test(c[k])) s.cfg[k] = c[k];
  s.cfg.defFoco = faixa(c.defFoco, 0, 500, 400); s.cfg.defCont = faixa(c.defCont, 0, 500, 250); s.cfg.prot = faixa(c.prot, 1.6, 2.2, 2); s.cfg.gord = faixa(c.gord, 0.7, 1, 0.8);
  if (Array.isArray(c.evita)) s.cfg.evita = c.evita.filter(k => Object.hasOwn(EVITAR, k));
  if (Array.isArray(c.semana) && c.semana.length === 7) s.cfg.semana = c.semana.map(x => [Array.isArray(x) && Object.hasOwn(TREINOS, x[0]) ? x[0] : '', Array.isArray(x) ? faixa(x[1], 0, 60, 0) : 0]);
  if (Array.isArray(e.alimentos)) for (const a of e.alimentos) if (Array.isArray(a) && /^c\d+$/.test(a[0])) s.alimentos.push([a[0], String(a[1]).slice(0, 80), -1, ...[3, 4, 5, 6, 7].map(i => faixa(a[i], 0, 1000, 0)), []]);
  for (const [d, v] of Object.entries(obj(e.dias))) if (DATA.test(d)) {
    const x = obj(v), r = {ref: {}, agua: faixa(x.agua, 0, 20000, 0), musc: !!x.musc, cardio: !!x.cardio};
    for (const {id} of REFEICOES) {
      const l = obj(x.ref)[id]; if (Array.isArray(l)) r.ref[id] = l.filter(i => i && (typeof i.id === 'number' || /^c\d+$/.test(i.id)) && faixa(i.g, 0.1, 5000)).map(i => ({id: i.id, g: +i.g}));
    }
    s.dias[d] = r;
  }
  for (const [d, v] of Object.entries(obj(e.semanas))) if (DATA.test(d)) { s.semanas[d] = {}; for (const {id} of REFEICOES) if (Number.isInteger(obj(v)[id]) && PRATOS[id][v[id]]) s.semanas[d][id] = v[id]; }
  for (const [d, v] of Object.entries(obj(e.pesos))) if (DATA.test(d) && faixa(v, 30, 300)) s.pesos[d] = +v;
  for (const [d, v] of Object.entries(obj(e.medidas))) if (DATA.test(d)) { const m = {}; for (const k in MEDIDAS) if (faixa(obj(v)[k], 10, 250)) m[k] = +v[k]; if (Object.keys(m).length) s.medidas[d] = m; }
  return s;
}
const MEDIDAS = {cintura: 'Cintura', quadril: 'Quadril', coxa: 'Coxa', braco: 'Braço'};

let E, aba = 'hoje', dia = hoje(), ultimoHoje = dia, relogio;
try { E = normaliza(JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch { E = normaliza({}); }
const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { avisa('Não consegui salvar neste aparelho'); } };
const avisa = t => { $('#aviso').textContent = t; clearTimeout(relogio); relogio = setTimeout(() => $('#aviso').textContent = '', 2600); };
const TODOS = [...EXTRAS, ...ALIMENTOS];
const mapa = new Map(TODOS.map(a => [a[0], a]));
const achar = id => mapa.get(id) || E.alimentos.find(a => a[0] === id);
const nome = a => CURTO[a[0]] || a[1];
const vazio = () => ({ref: {}, agua: 0, musc: false, cardio: false});
const ler = d => E.dias[d] || vazio();
const mexe = d => E.dias[d] ||= vazio();
const doDia = d => total(Object.values(ler(d).ref).flat(), achar);
const plano = d => E.cfg.semana[deIso(d).getDay()];
const semanaDe = d => { const s = soma(d, -((deIso(d).getDay() + 6) % 7)); return Array.from({length: 7}, (_, i) => soma(s, i)); };
// A semana 1 começa na primeira segunda-feira a partir do início do plano.
const numSemana = d => Math.floor(diasEntre(soma(E.cfg.inicio, (8 - deIso(E.cfg.inicio).getDay()) % 7), d) / 7) + 1;
const FASE = {antes: 'Preparação', foco: 'Foco em emagrecimento', continuidade: 'Continuidade e definição'};

// O cardápio vale de segunda a domingo. Com "iguais", o jantar repete o prato do almoço.
const segunda = d => semanaDe(d)[0];
const listaDe = ref => ref === 'jantar' && E.cfg.iguais ? 'almoco' : ref;
const indicePrato = (ref, d) => pratoDaSemana(listaDe(ref), segunda(d), (E.semanas[segunda(d)] || {})[listaDe(ref)], E.cfg.evita);
const sugestao = (ref, d, m) => montar(ref, indicePrato(ref, d), m, achar, listaDe(ref));
const cabecaDia = () => `<div class="lin"><button class="ic" data-a="dia" data-v="-1" aria-label="Dia anterior">${ic('ant')}</button>
  <button class="dia" data-a="irhoje">${dia === hoje() ? 'Hoje' : DIAS[deIso(dia).getDay()]}<small>${dataTxt(dia, {day: 'numeric', month: 'long'})}</small></button>
  <span class="lin" style="gap:0"><button class="ic" data-a="dia" data-v="1" aria-label="Próximo dia">${ic('prox')}</button><button class="ic" data-a="ajustes" aria-label="Ajustes">${ic('cfg')}</button></span></div>`;
const barra = (n, v, m, u = 'g') => `<div class="bar"><span><b>${n}</b>${nf(v)}/${nf(m)} ${u}</span><i><b style="width:${Math.min(100, m ? v / m * 100 : 0)}%"></b></i></div>`;

function pratoSvg(t, m) {
  const R = 84, L = 2 * Math.PI * R, q = Math.min(1, t.kcal / m.kcal), falta = m.kcal - t.kcal;
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${nf(t.kcal)} de ${nf(m.kcal)} calorias"><circle cx="100" cy="100" r="${R}" fill="none" stroke="#216b41" stroke-width="20"/>
  ${q > 0 ? `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#ff6f7d" stroke-width="20" stroke-linecap="round" stroke-dasharray="${q * L} ${L}" transform="rotate(-90 100 100)"/>` : ''}
  <circle cx="100" cy="100" r="66" fill="#1b5f38"/><text x="100" y="106" font-size="42" font-weight="750">${nf(Math.abs(falta))}</text><text x="100" y="128" font-size="15">${falta >= 0 ? 'kcal restantes' : 'kcal acima'}</text></svg>`;
}
const tick = (a, on, rot) => `<button class="tick" data-a="${a}" aria-pressed="${on}" aria-label="${rot}">${ic('ok')}</button>`;

function avisos(m) {
  const h = hoje(), out = [], med = mediaPeso(E.pesos, soma(h, -6), h, 1);
  if (m.trava) out.push(`<p>${{cuidado: 'Pelo que você marcou no perfil, o app não aplica déficit. Defina as calorias com seu médico ou nutricionista.', idade: 'Para menores de 18 anos o app não aplica déficit. Procure um nutricionista.', imc: 'Seu peso está abaixo da faixa saudável para a sua altura, então o app não aplica déficit. Procure um nutricionista.'}[m.trava]}</p>`);
  if (med && Math.abs(med - E.perfil.peso) >= 1) out.push(`<p>Seu peso médio da semana é ${nf(med, 1)} kg e as metas usam ${nf(E.perfil.peso, 1)} kg.</p><div class="bts"><button class="btn p" data-a="recalc" data-v="${med.toFixed(1)}">Recalcular metas</button></div>`);
  return out.map(x => `<section class="nota">${x}</section>`).join('');
}

const TELAS = {
  hoje(m) {
    const t = doDia(dia), x = ler(dia), [tr, card] = plano(dia), sem = numSemana(dia);
    return [`${cabecaDia()}<div class="prato">${pratoSvg(t, m)}<div>${barra('Proteína', t.p, m.p)}${barra('Carbo', t.c, m.c)}${barra('Gordura', t.g, m.g)}${barra('Fibra', t.f, m.fibra[0])}</div></div>
      <p class="sub" style="margin-top:14px">${FASE[m.fase]}${m.fase === 'antes' ? `: o foco começa em ${dataTxt(E.cfg.inicio, {day: 'numeric', month: 'long'})}` : sem < 1 ? '' : `, semana ${sem}`}. Meta de ${nf(m.kcal)} kcal.</p>`,
    `${avisos(m)}<section><h2>Treino</h2><ul class="lista">
      ${tr ? `<li><button class="lk" data-a="aba" data-v="treino"><b>${TREINOS[tr][0]}</b><small>Musculação, até 45 min</small></button>${tick('musc', x.musc, 'Musculação feita')}</li>` : ''}
      ${card ? `<li><span><b>Cardio</b><small>Corrida, bike ou caminhada, ${card} min</small></span>${tick('cardio', x.cardio, 'Cardio feito')}</li>` : ''}
      ${!tr && !card ? '<li><span><b>Descanso</b><small>Recuperar também faz parte do plano.</small></span></li>' : ''}</ul></section>
    <section><div class="lin"><h2>Refeições</h2><button class="btn" data-a="aba" data-v="dieta">Abrir dieta</button></div><ul class="lista">${REFEICOES.map(r => {
      const l = x.ref[r.id] || [], s = l.length ? null : sugestao(r.id, dia, m);
      return `<li><span><b>${r.nome}</b><small>${l.length ? l.map(i => esc(nome(achar(i.id) || [0, 'Alimento removido']))).join(', ') : 'Sugestão: ' + s.nome}</small></span><span class="num">${nf(total(l.length ? l : s.itens, achar).kcal)} kcal</span>${l.length ? '' : tick('comi" data-v="' + r.id, false, 'Comi a sugestão de ' + r.nome)}</li>`; }).join('')}</ul></section>
    <section><div class="lin"><h2>Água</h2><span class="num">${nf(x.agua / 1000, 2)} de ${nf(m.agua / 1000, 2)} litros</span></div><div class="mini" style="margin-top:10px"><b style="width:${Math.min(100, x.agua / m.agua * 100)}%"></b></div>
      <div class="bts">${[200, 300, 500].map(v => `<button class="btn" data-a="agua" data-v="${v}">+ ${v} ml</button>`).join('')}<button class="btn" data-a="agua" data-v="-100">− 100 ml</button></div></section>
    <section><div class="lin"><div><h2>Peso</h2><small>${E.pesos[dia] ? `${nf(E.pesos[dia], 1)} kg registrados` : 'De manhã, em jejum, antes do café'}</small></div><button class="btn" data-a="peso">${E.pesos[dia] ? 'Corrigir' : 'Registrar'}</button></div></section>`];
  },
  dieta(m) {
    const x = ler(dia), t = doDia(dia);
    return [`${cabecaDia()}<h1 style="margin-top:14px">${nf(t.kcal)} de ${nf(m.kcal)} kcal</h1><p class="sub" style="margin-top:6px">Proteína ${nf(t.p)} de ${m.p} g, carboidrato ${nf(t.c)} de ${m.c} g, gordura ${nf(t.g)} de ${m.g} g</p>`,
    `<section class="nota"><h3>Cardápio da semana</h3><p class="sub">${dataTxt(semanaDe(dia)[0], {day: 'numeric', month: 'long'})} a ${dataTxt(semanaDe(dia)[6], {day: 'numeric', month: 'long'})}. Os mesmos pratos todos os dias; ao trocar um, muda a semana toda.</p><label class="chk"><input type="checkbox" id="iguais"${E.cfg.iguais ? ' checked' : ''}><span>Almoço e jantar iguais</span></label></section>` +
    REFEICOES.map(r => {
      const l = x.ref[r.id] || [], s = l.length ? null : sugestao(r.id, dia, m), v = total(l.length ? l : s.itens, achar);
      return `<section><div class="lin"><h2>${r.nome}</h2><span class="num">${nf(v.kcal)} kcal</span></div><small>${l.length ? 'Registrado' : 'Sugestão: ' + s.nome}, ${nf(v.p)} g de proteína</small>${s && s.dica ? `<details><summary>Como congelar e aquecer</summary><p class="sub">${s.dica}</p></details>` : ''}
        <ul class="lista">${(l.length ? l : s.itens).map((i, k) => { const a = achar(i.id) || [0, 'Alimento removido', 0, 0, 0, 0, 0, 0, []], md = medida(a, i.g), qt = `<small>${nf(i.g, i.g % 1 ? 1 : 0)} g${md ? `, cerca de ${md}` : ''}</small>`;
          return l.length ? `<li><button class="lk" data-a="editar" data-r="${r.id}" data-v="${k}">${esc(nome(a))}${qt}</button><span class="num">${nf(nutri(a, i.g).kcal)}</span><button class="ic" data-a="tirar" data-r="${r.id}" data-v="${k}" aria-label="Remover ${esc(nome(a))}">${ic('x')}</button></li>` : `<li><span>${esc(nome(a))}${qt}</span><span class="num">${nf(nutri(a, i.g).kcal)}</span></li>`; }).join('')}</ul>
        <div class="bts">${l.length ? '' : `<button class="btn p" data-a="comi" data-v="${r.id}">Comi isso</button><button class="btn" data-a="trocar" data-v="${r.id}">Trocar na semana</button>`}<button class="btn" data-a="buscar" data-v="${r.id}">${l.length ? 'Adicionar alimento' : 'Comi outra coisa'}</button></div></section>`; }).join('') +
    '<section><p class="sub">Pesos dos alimentos já prontos. Dados: TACO, 4ª edição (NEPA/UNICAMP, 2011). Medidas caseiras: IBGE, POF 2008-2009. Contagem de claras: cerca de 35 g cada. A TACO não traz frango moído nem patinho moído: o app usa os valores do peito cozido e do patinho grelhado. Se o frango moído da embalagem não for só peito, cadastre pelo rótulo. Rap10 Fit: valores do rótulo.</p></section>'];
  },
  treino() {
    const [tr, card] = plano(dia), x = ler(dia), ds = semanaDe(dia), {tipo, corte} = semanaTreino(numSemana(dia));
    const prev = ds.reduce((n, d) => n + !!plano(d)[0] + !!plano(d)[1], 0), fez = ds.reduce((n, d) => n + (plano(d)[0] && ler(d).musc ? 1 : 0) + (plano(d)[1] && ler(d).cardio ? 1 : 0), 0);
    return [`${cabecaDia()}<h1 style="margin-top:14px">${fez} de ${prev} treinos na semana</h1><div class="semana">${ds.map(d => { const [a, b] = plano(d), y = ler(d);
      return `<button data-a="ver" data-v="${d}" aria-pressed="${d === dia}" aria-label="${DIAS[deIso(d).getDay()]}">${DIAS[deIso(d).getDay()].slice(0, 3)}<u>${a ? `<b class="${y.musc ? 'f' : ''}"></b>` : ''}${b ? `<b class="${y.cardio ? 'f' : ''}"></b>` : ''}</u></button>`; }).join('')}</div>`,
    `${tr ? `<section><div class="lin"><div><h2>${TREINOS[tr][0]}</h2><small>Cerca de ${duracao(tr, corte)} min com aquecimento</small></div>${tick('musc', x.musc, 'Musculação feita')}</div>
      <p class="nota" style="margin-top:12px">${{base: 'Semana de achar a carga: use uma em que o mínimo de repetições sai com esforço e ainda sobrariam 1 ou 2. Se passar do máximo com folga, está leve.', subir: 'Semana de progredir: em cada exercício, tente uma repetição a mais que da última vez. Chegou ao máximo em todas as séries, suba a carga.', leve: 'Semana leve: mesma carga, uma série a menos. Ela tira o cansaço acumulado para você voltar a progredir.'}[tipo]}</p>
      <ul class="lista">${TREINOS[tr][1].map(e => `<li><span><b>${e[0]}</b><small>Descanso de ${e[3]} s. Se a máquina estiver ocupada: ${e[4]}</small></span><span class="num">${Math.max(1, e[1] - corte)} × ${e[2]}</span></li>`).join('')}</ul>
      <div class="bts"><a class="btn" href="https://hevy.com/" target="_blank" rel="noopener">Registrar no Hevy</a></div></section>` : ''}
    ${card ? `<section><div class="lin"><div><h2>Cardio, ${card} min</h2><small>Ritmo em que você ainda consegue conversar</small></div>${tick('cardio', x.cardio, 'Cardio feito')}</div><div class="bts"><a class="btn" href="https://www.strava.com/" target="_blank" rel="noopener">Registrar no Strava</a></div></section>` : ''}
    ${!tr && !card ? '<section><h2>Dia de descanso</h2><p class="sub">Durma bem e, se quiser, faça uma caminhada leve.</p></section>' : ''}
    <section><h2>Como evoluir</h2><details><summary>Quando aumentar a carga</summary><p class="sub">Faça uma série leve de aquecimento e depois todas as séries com a mesma carga. Quando chegar ao máximo de repetições em todas elas, suba para a próxima carga da máquina e volte ao mínimo. Não passe do máximo: repetição de sobra é sinal de que já dá para subir.</p></details>
      <details><summary>Se faltar um dia</summary><p class="sub">Siga a ordem de onde parou, sem pular treino. Se a semana ficar curta, corte o Corpo todo, que é o extra.</p></details>
      <details><summary>Se você treina em mais de uma academia</summary><p class="sub">O mesmo número pesa diferente em cada máquina. Compare a carga só com a da mesma máquina e anote o lugar no Hevy.</p></details>
      <details><summary>Se a carga travar</summary><p class="sub">Travou é repetir a mesma carga e as mesmas repetições por 3 semanas. Confira nesta ordem: se você treinou todos os dias previstos, se descansou o tempo indicado entre as séries e se dormiu bem. Se está tudo certo, tire 10% da carga e suba de novo. Mantenha os mesmos exercícios pelo menos até a semana leve; trocar sempre esconde a progressão.</p></details>
      <details><summary>Se o treino cair no déficit</summary><p class="sub">Comendo menos, a carga sobe mais devagar, e isso é esperado. Manter a carga enquanto o peso cai já é um bom resultado. Se render menos por duas semanas seguidas, antecipe a semana leve.</p></details>
      <details><summary>Quando parar</summary><p class="sub">Pare o treino em caso de dor no peito, tontura, falta de ar fora do comum ou dor aguda, e procure atendimento.</p></details>
      <div class="bts"><button class="btn" data-a="semana">Mudar os dias</button></div></section>`];
  },
  evolucao(m) {
    const h = hoje(), ks = Object.keys(E.pesos).sort(), med = mediaPeso(E.pesos, soma(h, -6), h, 1), seg = adesao(d => doDia(d).kcal, m.kcal, h), v = avaliar(E.pesos, seg, h), ini = ks.length ? E.pesos[ks[0]] : null;
    const sems = Array.from({length: 6}, (_, i) => semanaDe(soma(h, -7 * i))).map(s => [s[0], mediaPeso(E.pesos, s[0], s[6])]).filter(s => s[1]);
    const meds = Object.keys(E.medidas).sort(), ult = meds.at(-1), prox = ult ? soma(ult, 14) : h, podeCortar = m.fase !== 'antes' && !m.trava && !m.limitado && m.deficit < 500;
    const texto = {
      faltam: 'Registre o peso pelo menos 3 vezes por semana. Depois de três semanas de registros o app avalia o seu ritmo.',
      bem: `Você está perdendo cerca de ${nf(v.semana, 1)}% do peso por semana. Mantenha as calorias como estão.`,
      rapido: `A perda está em ${nf(v.semana, 1)}% por semana, acima de 1%. Nas primeiras semanas parte disso é água. Se continuar, ou se sentir fraqueza, coma um pouco mais.`,
      adesao: `O peso está estável, mas ainda não é hora de mudar as calorias. São ${seg} dias seguidos dentro da meta; o ajuste só faz sentido a partir de 14.`,
      parado: `Peso estável com ${seg} dias seguidos dentro da meta. ${podeCortar ? 'Você pode reduzir 100 kcal por dia. Se menstrua, vale esperar completar 21 dias, porque o ciclo retém líquido.' : 'O déficit já está no limite do app. Em vez de cortar mais comida, caminhe mais ou converse com um nutricionista.'}`
    }[m.trava ? 'faltam' : v.estado];
    return [`<div class="lin"><h1>${med ? `${nf(med, 1)} kg` : 'Evolução'}</h1><button class="ic" data-a="ajustes" aria-label="Ajustes">${ic('cfg')}</button></div>
      <p class="sub">${med ? `Média dos últimos 7 dias${ini && ks.length > 1 ? `, ${nf(Math.abs(med - ini), 1)} kg ${med <= ini ? 'a menos' : 'a mais'} que no primeiro registro` : ''}` : 'Registre o peso para ver a sua linha começar.'}</p>
      ${E.perfil.alvo ? `<p class="sub">Objetivo: ${nf(E.perfil.alvo, 1)} kg</p>` : ''}`,
    `${avisos(m)}<section><div class="lin"><h2>Peso</h2><button class="btn p" data-a="peso">Registrar peso</button></div>${ks.length > 1 ? '<svg class="graf" id="graf" role="img" aria-label="Peso por dia e média de 7 dias"></svg><small>Pontos: peso do dia. Linha: média de 7 dias.</small>' : ''}</section>
    ${m.trava ? '' : `<section class="nota"><h3>Seu ritmo</h3><p>${texto}</p><p class="sub">Esperado: ${nf(m.ritmo[0], 1)} a ${nf(m.ritmo[1], 1)} kg por semana.</p>${v.estado === 'parado' && podeCortar ? '<div class="bts"><button class="btn p" data-a="cortar">Reduzir 100 kcal</button></div>' : ''}</section>`}
    ${sems.length ? `<section><h2>Média por semana</h2><ul class="lista">${sems.map((s, i) => `<li><span>Semana de ${dataTxt(s[0])}</span>${sems[i + 1] ? `<small>${s[1] <= sems[i + 1][1] ? '−' : '+'}${nf(Math.abs(s[1] - sems[i + 1][1]), 1)} kg</small>` : ''}<span class="num">${nf(s[1], 1)} kg</span></li>`).join('')}</ul></section>` : ''}
    <section><div class="lin"><div><h2>Medidas</h2><small>${ult ? (prox <= h ? 'Já é hora de medir de novo' : `Próxima em ${dataTxt(prox, {day: 'numeric', month: 'long'})}`) : 'A cada 2 semanas'}. Tire as fotos no mesmo dia.</small></div><button class="btn" data-a="medir">Registrar</button></div>
      ${ult ? `<ul class="lista">${Object.keys(MEDIDAS).filter(k => E.medidas[ult][k]).map(k => { const a = meds.slice(0, -1).reverse().find(d => E.medidas[d][k]), df = a ? E.medidas[ult][k] - E.medidas[a][k] : null; return `<li><span>${MEDIDAS[k]}</span>${df == null ? '' : `<small>${df > 0 ? '+' : df < 0 ? '−' : ''}${nf(Math.abs(df), 1)} cm</small>`}<span class="num">${nf(E.medidas[ult][k], 1)} cm</span></li>`; }).join('')}</ul>` : ''}</section>`];
  }
};

function grafico() {
  const s = $('#graf'); if (!s) return;
  const W = s.clientWidth, H = 220, ks = Object.keys(E.pesos).sort().slice(-120), v = ks.map(k => E.pesos[k]), md = ks.map(k => mediaPeso(E.pesos, soma(k, -6), k));
  const a = Math.min(...v) - 0.5, b = Math.max(...v) + 0.5, N = Math.max(1, diasEntre(ks[0], ks.at(-1)));
  const X = k => 40 + diasEntre(ks[0], k) / N * (W - 52), Y = n => 12 + (b - n) / (b - a) * (H - 46);
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.innerHTML = [b, (a + b) / 2, a].map(n => `<line x1="40" x2="${W}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--linha)"/><text x="0" y="${Y(n) + 4}">${nf(n, 1)}</text>`).join('') +
    ks.map((k, i) => `<circle cx="${X(k)}" cy="${Y(v[i])}" r="3" fill="var(--sub)" opacity=".55"/>`).join('') +
    `<polyline points="${ks.map((k, i) => X(k) + ',' + Y(md[i])).join(' ')}" fill="none" stroke="var(--acao)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><text x="40" y="${H - 6}">${dataTxt(ks[0])}</text><text x="${W}" y="${H - 6}" text-anchor="end">${dataTxt(ks.at(-1))}</text>`;
}
new ResizeObserver(grafico).observe($('#tela'));

const opt = (l, v) => l.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
const FATORES = [[1.45, 'Dia sentado, quase sem caminhar'], [1.5, 'Dia sentado, com alguma caminhada'], [1.55, 'Dia misto, em pé e sentado'], [1.6, 'Dia ativo, a maior parte em pé']];
const formPerfil = (p = {}) => `<label class="c">Fórmula do gasto calórico<select id="f-sexo" required><option value="">Escolha</option>${opt([['m', 'Mulher'], ['h', 'Homem']], p.sexo)}</select></label>
  <label class="c">Data de nascimento<input id="f-nasc" type="date" min="1920-01-01" max="${hoje()}" value="${p.nasc || ''}" required></label>
  <div class="duo"><label class="c">Peso (kg)<input id="f-peso" inputmode="decimal" placeholder="Ex.: 70,5" value="${p.peso ? nf(p.peso, 1) : ''}" required></label><label class="c">Altura (cm)<input id="f-altura" inputmode="numeric" placeholder="Ex.: 165" value="${p.altura || ''}" required></label></div>
  <label class="c">Seu dia fora do treino<select id="f-fator">${opt(FATORES, p.fator || 1.55)}</select></label>
  <label class="c">Peso que você quer alcançar (opcional)<input id="f-alvo" inputmode="decimal" value="${p.alvo ? nf(p.alvo, 1) : ''}"></label>
  <label class="chk" style="margin-top:12px"><input type="checkbox" id="f-cuidado"${p.cuidado ? ' checked' : ''}><span>Estou grávida, amamentando, ou tenho uma condição de saúde ou histórico de transtorno alimentar</span></label>`;
function lePerfil() {
  const v = i => $('#f-' + i).value, p = {sexo: v('sexo'), nasc: v('nasc'), peso: num(v('peso')), altura: num(v('altura')), fator: +v('fator'), alvo: v('alvo').trim() ? num(v('alvo')) : null, cuidado: $('#f-cuidado').checked};
  if (p.altura > 1 && p.altura < 2.4) p.altura = Math.round(p.altura * 100);
  if (!p.sexo) return 'Escolha a fórmula.';
  if (!DATA.test(p.nasc) || p.nasc > hoje()) return 'Confira a data de nascimento.';
  if (!(p.peso >= 30 && p.peso <= 300)) return 'Confira o peso, em quilos.';
  if (!(p.altura >= 120 && p.altura <= 230)) return 'Confira a altura, em centímetros.';
  if (p.alvo !== null && !(p.alvo >= 30 && p.alvo <= 300)) return 'Confira o peso que você quer alcançar.';
  if (p.alvo && imc(p.alvo, p.altura) < 18.5) return `Para a sua altura, o menor peso saudável é cerca de ${nf(Math.ceil(18.5 * (p.altura / 100) ** 2))} kg. Escolha um objetivo a partir daí.`;
  return p;
}

function desenha(rola) {
  if (!E.perfil) {
    $('#abas').hidden = true;
    $('#topo').innerHTML = '<div><h1 style="margin-top:20px">Treino e dieta</h1><p class="sub" style="margin-top:8px">Responda uma vez e o app calcula calorias, macros, água e cardápio. Tudo fica só neste aparelho.</p></div>';
    $('#tela').innerHTML = `<form id="inicio" novalidate>${formPerfil()}<p class="erro" role="alert" hidden></p><button class="btn p w" style="margin-top:20px">Calcular minhas metas</button><p class="sub" style="margin-top:14px">As contas são estimativas e não substituem um nutricionista.</p></form>`;
    return;
  }
  const m = metas(E.perfil, E.cfg, aba === 'evolucao' ? hoje() : dia), [a, b] = TELAS[aba](m);
  $('#topo').innerHTML = `<div>${a}</div>`; $('#tela').innerHTML = b; $('#abas').hidden = false;
  $('#abas').innerHTML = `<div>${[['hoje', 'Hoje'], ['dieta', 'Dieta'], ['treino', 'Treino'], ['evolucao', 'Evolução']].map(([k, t]) => `<button data-a="aba" data-v="${k}"${k === aba ? ' aria-current="page"' : ''}>${ic(k)}${t}</button>`).join('')}</div>`;
  grafico(); if (rola) scrollTo(0, 0);
}

const dlg = $('#dlg');
const abre = (titulo, corpo) => { dlg.innerHTML = `<div><div class="lin"><h2 id="dlgt">${titulo}</h2><button class="ic" data-a="fecha" aria-label="Fechar">${ic('x')}</button></div>${corpo}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const form = (id, corpo, botao) => `<form id="${id}" novalidate>${corpo}<p class="erro" role="alert" hidden></p><button class="btn p w" style="margin-top:18px">${botao}</button></form>`;
const erro = (f, t) => { const e = f.querySelector('.erro'); e.textContent = t; e.hidden = false; };
const plano0 = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const indice = TODOS.map(a => [a, plano0(a[1] + ' ' + (CURTO[a[0]] || ''))]);
let ctx = {};

function busca(q) {
  const ps = plano0(q).split(/[\s,]+/).filter(Boolean).map(p => p.length > 3 ? p.replace(/s$/, '') : p);
  const usados = new Map(); for (const d of Object.values(E.dias)) for (const i of Object.values(d.ref).flat()) usados.set(i.id, (usados.get(i.id) || 0) + 1);
  const l = [...E.alimentos.map(a => [a, plano0(a[1])]), ...indice];
  if (!ps.length) return l.filter(x => usados.has(x[0][0])).sort((a, b) => usados.get(b[0][0]) - usados.get(a[0][0])).slice(0, 12).map(x => x[0]);
  return l.filter(x => ps.every(p => x[1].includes(p))).sort((a, b) => (usados.get(b[0][0]) || 0) - (usados.get(a[0][0]) || 0) || (b[0][0] in CURTO) - (a[0][0] in CURTO) || b[1].startsWith(ps[0]) - a[1].startsWith(ps[0]) || /\bcru/.test(a[1]) - /\bcru/.test(b[1]) || a[1].length - b[1].length).slice(0, 40).map(x => x[0]);
}
const resultados = () => { const q = $('#q').value, l = busca(q); $('#res').innerHTML = l.length ? l.map(a => `<li><button class="lk" data-a="escolhe" data-v="${esc(a[0])}">${esc(nome(a))}<small>${nf(a[3])} kcal e ${nf(a[4], 1)} g de proteína em 100 g</small></button></li>`).join('') : `<li><small>${q.trim() ? 'Nada com esse nome. Cadastre pelo rótulo.' : 'Digite o nome do alimento. Os que você mais usa vão aparecer aqui.'}</small></li>`; };

function porcao(a, g) {
  const ms = (a[8] || []).filter(x => !/^metade/.test(x[0]));
  abre(esc(nome(a)), form('f-porcao', `${ms.length ? `<div class="bts">${ms.map(x => `<button type="button" class="btn" data-a="med" data-v="${x[1]}">${esc(x[0].replace('de arroz (de servir)', 'de servir').replace(' (Guia Alimentar)', ''))}</button>`).join('')}</div><p class="sub" style="margin-top:8px">Toque na medida quantas vezes comeu. O primeiro toque começa do zero.</p>` : ''}
    <label class="c">Quantidade em gramas<input id="g" inputmode="decimal" value="${nf(g, g % 1 ? 1 : 0).replace(/\./g, '')}"></label><p class="sub" id="prev" style="margin-top:10px"></p>`, ctx.k == null ? 'Adicionar' : 'Salvar'));
  ctx.a = a; ctx.zera = true; previa();
}
const previa = () => { const g = num($('#g').value); $('#prev').textContent = g > 0 ? (n => `${nf(n.kcal)} kcal, ${nf(n.p, 1)} g de proteína, ${nf(n.c, 1)} g de carboidrato, ${nf(n.g, 1)} g de gordura`)(nutri(ctx.a, g)) : ''; };

const ACOES = {
  aba: v => { aba = v; desenha(true); }, fecha: () => dlg.close(),
  dia: v => { dia = soma(dia, +v); desenha(); }, irhoje: () => { dia = hoje(); desenha(); }, ver: v => { dia = v; desenha(); },
  musc: () => { if (dia > hoje()) return avisa('Esse dia ainda não chegou'); const x = mexe(dia); x.musc = !x.musc; salva(); desenha(); }, cardio: () => { if (dia > hoje()) return avisa('Esse dia ainda não chegou'); const x = mexe(dia); x.cardio = !x.cardio; salva(); desenha(); },
  agua: v => { const x = mexe(dia); x.agua = Math.max(0, x.agua + +v); salva(); desenha(); },
  comi: v => { mexe(dia).ref[v] = sugestao(v, dia, metas(E.perfil, E.cfg, dia)).itens; salva(); desenha(); avisa('Refeição registrada'); },
  trocar: v => { const ref = listaDe(v), m = metas(E.perfil, E.cfg, dia), atual = indicePrato(v, dia);
    abre(ref !== v || (v === 'almoco' && E.cfg.iguais) ? 'Almoço e jantar da semana' : `${REFEICOES.find(r => r.id === v).nome} da semana`, `<ul class="lista">${opcoes(ref, E.cfg.evita).map(i => { const s = montar(v, i, m, achar, ref), t = total(s.itens, achar); return `<li><button class="lk" data-a="prato" data-r="${ref}" data-v="${i}"><b>${s.nome}</b><small>${i === atual ? 'Escolhido, ' : ''}${nf(t.kcal)} kcal e ${nf(t.p)} g de proteína</small></button></li>`; }).join('')}</ul>`); },
  prato: (v, b) => { (E.semanas[segunda(dia)] ||= {})[b.dataset.r] = +v; salva(); dlg.close(); desenha(); avisa('Trocado para a semana toda'); },
  tirar: (v, b) => { const x = mexe(dia), l = x.ref[b.dataset.r]; l.splice(+v, 1); if (!l.length) delete x.ref[b.dataset.r]; salva(); desenha(); avisa('Alimento removido'); },
  buscar: v => { ctx = {r: v}; abre('Adicionar alimento', '<label class="c">Buscar na tabela TACO<input id="q" type="search" autocomplete="off" placeholder="Ex.: frango grelhado"></label><div class="bts"><button class="btn" data-a="novo">Cadastrar pelo rótulo</button></div><ul class="lista" id="res"></ul>'); resultados(); $('#q').focus(); },
  escolhe: v => { const a = achar(/^c/.test(v) ? v : +v); porcao(a, (a[8].find(x => /^(unidade|fatia|filé|bife)$/.test(x[0])) || [0, 100])[1]); },
  editar: (v, b) => { ctx = {r: b.dataset.r, k: +v}; const i = ler(dia).ref[ctx.r][+v], a = achar(i.id); if (a) porcao(a, i.g); },
  med: v => { const g = ctx.zera ? 0 : num($('#g').value) || 0; ctx.zera = false; $('#g').value = String(Math.round((g + +v) * 10) / 10).replace('.', ','); previa(); },
  novo: () => abre('Cadastrar pelo rótulo', form('f-novo', `<p class="sub">Para whey, iogurte grego, cottage e outros industrializados. Copie os valores do rótulo.</p><label class="c">Nome<input id="n-nome" maxlength="80"></label><label class="c">Porção do rótulo (g ou ml)<input id="n-g" inputmode="decimal" value="100"></label>
    <div class="duo">${[['kcal', 'Calorias (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carboidrato (g)'], ['gor', 'Gordura (g)'], ['f', 'Fibra (g)']].map(([k, t]) => `<label class="c">${t}<input id="n-${k}" inputmode="decimal"></label>`).join('')}</div>`, 'Salvar alimento')),
  peso: () => { const d = aba === 'evolucao' || dia > hoje() ? hoje() : dia; abre('Registrar peso', form('f-pes', `<label class="c">Data<input id="p-d" type="date" max="${hoje()}" value="${d}"></label><label class="c">Peso (kg)<input id="p-v" inputmode="decimal" placeholder="Ex.: 70,5" value="${E.pesos[d] ? nf(E.pesos[d], 1) : ''}"></label>`, 'Salvar peso')); $('#p-v').focus(); },
  medir: () => abre('Registrar medidas', form('f-med', `<label class="c">Data<input id="m-d" type="date" max="${hoje()}" value="${hoje()}"></label><div class="duo">${Object.entries(MEDIDAS).map(([k, t]) => `<label class="c">${t} (cm)<input id="m-${k}" inputmode="decimal"></label>`).join('')}</div>`, 'Salvar medidas')),
  recalc: v => { E.perfil.peso = +v; salva(); desenha(); avisa('Metas recalculadas'); },
  cortar: () => { const k = metas(E.perfil, E.cfg, hoje()).fase === 'continuidade' ? 'defCont' : 'defFoco'; E.cfg[k] = Math.min(500, E.cfg[k] + 100); salva(); desenha(); avisa('Meta reduzida'); },
  semana: () => abre('Dias de treino', form('f-sem', [1, 2, 3, 4, 5, 6, 0].map(i => `<div class="duo"><label class="c">${DIAS[i]}<select id="s-${i}">${opt([['', 'Sem musculação'], ...Object.entries(TREINOS).map(([k, t]) => [k, t[0]])], E.cfg.semana[i][0])}</select></label><label class="c">Cardio<select id="k-${i}">${opt([[0, 'Sem cardio'], [20, '20 min'], [25, '25 min'], [30, '30 min']], E.cfg.semana[i][1])}</select></label></div>`).join(''), 'Salvar dias')),
  ajustes: () => { const m = metas(E.perfil, E.cfg, hoje()), c = E.cfg;
    abre('Ajustes', `<div class="quatro"><div><b>${nf(m.tmb)}</b><small>kcal em repouso</small></div><div><b>${nf(m.get)}</b><small>kcal gastas por dia</small></div><div><b>${nf(m.deficit)}</b><small>kcal de déficit</small></div></div>${m.limitado ? '<p class="sub" style="margin-top:10px">O déficit foi limitado a 20% do seu gasto diário.</p>' : ''}
    ${form('f-aj', `${formPerfil(E.perfil)}<h3 style="margin-top:26px">Plano</h3><div class="duo"><label class="c">Início<input id="c-inicio" type="date" value="${c.inicio}"></label><label class="c">Fim do foco<input id="c-fim" type="date" value="${c.fimFoco}"></label>
      <label class="c">Déficit no foco<select id="c-foco">${opt([...new Set([300, 350, 400, 450, 500, c.defFoco])].sort((a, b) => a - b).map(v => [v, v + ' kcal']), c.defFoco)}</select></label><label class="c">Déficit depois<select id="c-cont">${opt([...new Set([0, 150, 250, 300, 400, 500, c.defCont])].sort((a, b) => a - b).map(v => [v, v ? v + ' kcal' : 'Manter o peso']), c.defCont)}</select></label>
      <label class="c">Proteína por kg<select id="c-prot">${opt([1.6, 1.8, 2, 2.2].map(v => [v, nf(v, 1) + ' g']), c.prot)}</select></label><label class="c">Gordura por kg<select id="c-gord">${opt([0.7, 0.8, 0.9, 1].map(v => [v, nf(v, 1) + ' g']), c.gord)}</select></label></div>
      <h3 style="margin-top:26px">Não sugerir no cardápio</h3><p class="sub">Se tiver alergia, confira também os rótulos.</p>${Object.entries(EVITAR).map(([k, [t]]) => `<label class="chk"><input type="checkbox" id="e-${k}"${c.evita.includes(k) ? ' checked' : ''}>${t}</label>`).join('')}`, 'Salvar ajustes')}
    <h3 style="margin-top:30px">Cópia de segurança</h3><p class="sub">Os dados ficam só neste aparelho. Copie o texto de vez em quando e guarde nas suas notas.</p><div class="bts"><button class="btn" data-a="copiar">Copiar meus dados</button></div>
    ${form('f-imp', '<label class="c">Restaurar uma cópia<textarea id="imp" rows="3" placeholder="Cole aqui o texto copiado"></textarea></label><p class="sub">Substitui tudo o que está no app.</p>', 'Restaurar')}`); },
  copiar: async () => { const t = JSON.stringify(E); try { await navigator.clipboard.writeText(t); avisa('Dados copiados'); } catch { $('#imp').value = t; $('#imp').select(); avisa('Copie o texto selecionado'); } }
};
const ENVIOS = {
  inicio: f => { const p = lePerfil(); if (typeof p === 'string') return erro(f, p); E.perfil = p; E.pesos[hoje()] = p.peso; salva(); navigator.storage?.persist?.().catch(() => {}); desenha(true); },
  'f-porcao': f => { const g = num($('#g').value); if (!(g > 0 && g <= 5000)) return erro(f, 'Informe a quantidade em gramas.'); const l = mexe(dia).ref[ctx.r] ||= []; if (ctx.k == null) l.push({id: ctx.a[0], g}); else l[ctx.k].g = g; salva(); dlg.close(); desenha(); avisa(ctx.k == null ? 'Alimento adicionado' : 'Quantidade alterada'); },
  'f-novo': f => { const v = k => num($('#n-' + k).value || 0), n = $('#n-nome').value.trim(), g = v('g'), x = ['kcal', 'p', 'c', 'gor', 'f'].map(v); if (!n) return erro(f, 'Dê um nome ao alimento.'); if (!$('#n-kcal').value.trim()) return erro(f, 'Preencha as calorias.'); if (!(g > 0) || x.some(y => !(y >= 0))) return erro(f, 'Confira os números.');
    const k = x.map(y => Math.round(y / g * 1000) / 10); if (k[0] > 900 || k[1] + k[2] + k[3] > 105) return erro(f, 'Os valores não cabem na porção informada. Confira o rótulo.');
    const a = ['c' + (Math.max(0, ...E.alimentos.map(y => +y[0].slice(1))) + 1), n, -1, ...k, []]; E.alimentos.push(a); salva(); porcao(a, g); },
  'f-pes': f => { const v = num($('#p-v').value), d = $('#p-d').value; if (!DATA.test(d) || d > hoje()) return erro(f, 'Confira a data.'); if (!(v >= 30 && v <= 300)) return erro(f, 'Confira o peso, em quilos.'); E.pesos[d] = Math.round(v * 10) / 10; salva(); dlg.close(); desenha(); avisa('Peso registrado'); },
  'f-med': f => { const d = $('#m-d').value, m = {}; for (const k in MEDIDAS) { const t = $('#m-' + k).value.trim(); if (!t) continue; const v = num(t); if (!(v >= 10 && v <= 250)) return erro(f, `Confira a medida: ${MEDIDAS[k].toLowerCase()}.`); m[k] = v; } if (!DATA.test(d) || d > hoje()) return erro(f, 'Confira a data.'); if (!Object.keys(m).length) return erro(f, 'Preencha pelo menos uma medida.'); E.medidas[d] = {...E.medidas[d], ...m}; salva(); dlg.close(); desenha(); avisa('Medidas registradas'); },
  'f-sem': () => { E.cfg.semana = DIAS.map((_, i) => [$('#s-' + i).value, +$('#k-' + i).value]); salva(); dlg.close(); desenha(); avisa('Dias atualizados'); },
  'f-aj': f => { const p = lePerfil(); if (typeof p === 'string') return erro(f, p); const i = $('#c-inicio').value, z = $('#c-fim').value; if (!DATA.test(i) || !DATA.test(z) || z < i) return erro(f, 'O fim do foco precisa ser depois do início.');
    E.perfil = p; Object.assign(E.cfg, {inicio: i, fimFoco: z, defFoco: +$('#c-foco').value, defCont: +$('#c-cont').value, prot: +$('#c-prot').value, gord: +$('#c-gord').value, evita: Object.keys(EVITAR).filter(k => $('#e-' + k).checked)}); salva(); dlg.close(); desenha(); avisa('Ajustes salvos'); },
  'f-imp': f => { let n; try { n = normaliza(JSON.parse($('#imp').value)); } catch { return erro(f, 'Esse texto não é uma cópia do app.'); } if (!n.perfil) return erro(f, 'Esse texto não é uma cópia do app.'); E = n; salva(); dlg.close(); desenha(true); avisa('Dados restaurados'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACOES[b.dataset.a](b.dataset.v, b); else if (e.target === dlg) dlg.close(); });
document.addEventListener('submit', e => { e.preventDefault(); ENVIOS[e.target.id]?.(e.target); });
document.addEventListener('change', e => { if (e.target.id === 'iguais') { E.cfg.iguais = e.target.checked; salva(); desenha(); } });
document.addEventListener('input', e => { if (e.target.id === 'q') resultados(); if (e.target.id === 'g') { ctx.zera = false; previa(); } });
// Se o app ficou aberto de um dia para o outro, volta para o dia certo.
document.addEventListener('visibilitychange', () => { if (!document.hidden && hoje() !== ultimoHoje) { if (dia === ultimoHoje) dia = hoje(); ultimoHoje = hoje(); if (E.perfil && !dlg.open) desenha(); } });
desenha();
if ('serviceWorker' in navigator && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
}
