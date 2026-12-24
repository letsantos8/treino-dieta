// Contas do app, sem tela: metas, soma de nutrientes, ritmo de perda e ajustes.
const KCAL = {p: 4, c: 4, g: 9};
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const soma = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const diasEntre = (a, b) => Math.round((deIso(b) - deIso(a)) / 864e5);

function idade(nasc, hoje) {
  const [a, m, d] = nasc.split('-').map(Number), [A, M, D] = hoje.split('-').map(Number);
  return A - a - (M < m || (M === m && D < d) ? 1 : 0);
}
const imc = (peso, altura) => peso / (altura / 100) ** 2;

// Mifflin-St Jeor
const tmb = (sexo, peso, altura, anos) => 10 * peso + 6.25 * altura - 5 * anos + (sexo === 'h' ? 5 : -161);

function fase(cfg, hoje) {
  if (hoje < cfg.inicio) return 'antes';
  return hoje <= cfg.fimFoco ? 'foco' : 'continuidade';
}

// Por que o app não aplica déficit para esta pessoa (null = pode aplicar).
function semDeficit(perfil, hoje) {
  if (perfil.cuidado) return 'cuidado';
  if (idade(perfil.nasc, hoje) < 18) return 'idade';
  if (imc(perfil.peso, perfil.altura) < 18.5) return 'imc';
  return null;
}

function metas(perfil, cfg, hoje) {
  const base = tmb(perfil.sexo, perfil.peso, perfil.altura, idade(perfil.nasc, hoje));
  const get = base * perfil.fator, f = fase(cfg, hoje), trava = semDeficit(perfil, hoje);
  const pedido = f === 'continuidade' ? cfg.defCont : cfg.defFoco;
  // O déficit nunca passa de 20% do gasto diário, mesmo que o valor escolhido seja maior.
  const deficit = trava ? 0 : Math.min(pedido, get * 0.2);
  const kcal = Math.round((get - deficit) / 10) * 10;
  const p = Math.round(perfil.peso * cfg.prot), g = Math.round(perfil.peso * cfg.gord);
  const c = Math.max(0, Math.round((kcal - p * KCAL.p - g * KCAL.g) / KCAL.c));
  return {tmb: Math.round(base), get: Math.round(get), deficit: Math.round(deficit), limitado: !trava && pedido > get * 0.2,
    kcal, p, g, c, agua: Math.round(perfil.peso * 35 / 50) * 50, fibra: [25, 35], fase: f, trava,
    ritmo: [perfil.peso * 0.005, perfil.peso * 0.01]};
}

function nutri(a, gramas) {
  const k = gramas / 100;
  return {kcal: a[3] * k, p: a[4] * k, c: a[5] * k, g: a[6] * k, f: (a[7] || 0) * k};
}
function total(itens, achar) {
  const t = {kcal: 0, p: 0, c: 0, g: 0, f: 0};
  for (const it of itens) { const a = achar(it.id); if (!a) continue; const n = nutri(a, it.g); for (const k in t) t[k] += n[k]; }
  return t;
}

// Média dos pesos entre duas datas; exige ao menos `min` pesagens.
function mediaPeso(pesos, de, ate, min = 1) {
  const v = Object.keys(pesos).filter(d => d >= de && d <= ate).map(d => pesos[d]);
  return v.length >= min ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

// Dias seguidos, até ontem, com o diário entre 80% e 110% da meta.
function adesao(kcalDoDia, meta, hoje) {
  let n = 0;
  while (n < 60) { const k = kcalDoDia(soma(hoje, -1 - n)); if (!(k >= meta * 0.8 && k <= meta * 1.1)) break; n++; }
  return n;
}

// Compara a média dos últimos 7 dias com a de duas semanas antes.
function avaliar(pesos, seguidos, hoje) {
  const agora = mediaPeso(pesos, soma(hoje, -6), hoje, 3), antes = mediaPeso(pesos, soma(hoje, -20), soma(hoje, -14), 3);
  if (agora == null || antes == null) return {estado: 'faltam', agora, antes};
  const semana = (antes - agora) / antes * 100 / 2;
  if (semana > 1) return {estado: 'rapido', semana, agora, antes};
  if (semana >= 0.25) return {estado: 'bem', semana, agora, antes};
  return {estado: seguidos >= 14 ? 'parado' : 'adesao', semana, agora, antes};
}

if (typeof module !== 'undefined') module.exports = {iso, deIso, soma, diasEntre, idade, imc, tmb, fase, metas, nutri, total, mediaPeso, adesao, avaliar};
