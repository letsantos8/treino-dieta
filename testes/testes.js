// Rode com: node --test testes/testes.js
const test = require('node:test'), ok = require('node:assert/strict');
const {ALIMENTOS} = require('../docs/alimentos.js'), C = require('../docs/calc.js'), K = require('../docs/cardapio.js'), T = require('../docs/treino.js');
const mapa = new Map(ALIMENTOS.map(a => [a[0], a])), achar = id => mapa.get(id);
const cfg = {inicio: '2027-01-01', fimFoco: '2027-03-31', defFoco: 400, defCont: 250, prot: 2, gord: 0.8};
const P = (o = {}) => ({sexo: 'm', nasc: '1995-06-15', peso: 70, altura: 165, fator: 1.55, ...o});

test('metas seguem as fórmulas do documento', () => {
  const m = C.metas(P(), cfg, '2027-01-10');
  ok.equal(m.tmb, Math.round(700 + 1031.25 - 155 - 161));
  ok.equal(m.kcal, Math.round((1415.25 * 1.55 - 400) / 10) * 10);
  ok.deepEqual([m.p, m.g, m.agua], [140, 56, 2450]);
  ok.ok(Math.abs(m.p * 4 + m.c * 4 + m.g * 9 - m.kcal) <= 4);
  ok.equal(C.tmb('h', 70, 165, 31) - C.tmb('m', 70, 165, 31), 166);
});
test('déficit tem teto de 20% e é zerado quando não é seguro', () => {
  const m = C.metas(P({peso: 50, altura: 155, fator: 1.45}), {...cfg, defFoco: 500}, '2027-01-10');
  ok.ok(m.limitado && m.kcal >= m.get * 0.8 - 5 && m.kcal > m.tmb);
  ok.equal(C.metas(P({peso: 48}), cfg, '2027-01-10').trava, 'imc');
  ok.equal(C.metas(P({nasc: '2010-01-01'}), cfg, '2027-01-10').deficit, 0);
  ok.equal(C.metas(P({cuidado: true}), cfg, '2027-01-10').deficit, 0);
});
test('fases do ano', () => ok.deepEqual(['2026-12-31', '2027-01-01', '2027-03-31', '2027-04-01'].map(d => C.fase(cfg, d)), ['antes', 'foco', 'foco', 'continuidade']));
test('todo alimento do cardápio existe e tem nome curto', () => {
  for (const l of Object.values(K.PRATOS)) for (const [, it] of l) for (const [id] of it) ok.ok(achar(id) && K.CURTO[id], String(id));
});
test('sempre há sugestão, qualquer que seja a restrição', () => {
  const ks = Object.keys(K.EVITAR);
  for (let b = 0; b < 1 << ks.length; b++) for (const r of K.REFEICOES) ok.ok(K.permitidos(r.id, ks.filter((_, i) => b >> i & 1)).length, r.id);
});
test('cardápio do dia fica perto da meta', () => {
  let piorK = 0, piorP = 0, fib = 99;
  for (const peso of [55, 65, 75, 90, 105]) for (let d = 0; d < 14; d++) {
    const m = C.metas(P({peso}), cfg, '2027-01-10'); let it = [];
    for (const r of K.REFEICOES) { const lista = d % 2 && r.id === 'jantar' ? 'almoco' : r.id, l = K.permitidos(lista, []); it = it.concat(K.montar(r.id, l[(d >> 1) % l.length], m, achar, lista).itens); }
    const t = C.total(it, achar); piorK = Math.max(piorK, Math.abs(t.kcal / m.kcal - 1)); piorP = Math.max(piorP, 1 - t.p / m.p); fib = Math.min(fib, t.f);
  }
  console.log('pior desvio kcal', piorK.toFixed(3), 'proteína', piorP.toFixed(3), 'menor fibra', fib.toFixed(1));
  ok.ok(piorK < 0.1); ok.ok(piorP < 0.15);
});
test('treinos cabem em 45 minutos', () => { for (const t in T.TREINOS) { console.log(t, T.duracao(t)); ok.ok(T.duracao(t) <= 45); } });
test('ajuste só depois de 14 dias de adesão sem evolução', () => {
  const h = '2027-02-10', mk = f => Object.fromEntries(Array.from({length: 21}, (_, i) => [C.soma(h, -i), f(i)]));
  ok.equal(C.avaliar(mk(() => 70), 14, h).estado, 'parado');
  ok.equal(C.avaliar(mk(() => 70), 9, h).estado, 'adesao');
  ok.equal(C.avaliar(mk(i => 70 + i * 0.06), 14, h).estado, 'bem');
  ok.equal(C.avaliar(mk(i => 70 + i * 0.15), 14, h).estado, 'rapido');
  ok.equal(C.avaliar({[h]: 70}, 14, h).estado, 'faltam');
  ok.equal(C.adesao(d => d >= '2027-02-01' ? 1700 : 0, 1700, h), 9);
});
test('medidas caseiras', () => { ok.equal(K.medida(achar(488), 90), '2 unidades'); ok.equal(K.medida(achar(52), 25), '1 fatia'); });
test('prato da semana é estável, varia entre semanas e respeita restrições', () => {
  for (const r of K.REFEICOES) { const a = K.pratoDaSemana(r.id, '2027-01-04', undefined, []); ok.equal(a, K.pratoDaSemana(r.id, '2027-01-04', undefined, [])); ok.notEqual(a, K.pratoDaSemana(r.id, '2027-01-11', undefined, [])); }
  ok.equal(K.pratoDaSemana('almoco', '2027-01-04', 1, []), 1);
  ok.notEqual(K.pratoDaSemana('almoco', '2027-01-04', 1, ['boi']), 1);
  ok.ok(K.PRATOS.cafe[K.pratoDaSemana('cafe', '2025-01-06', undefined, [])]);
});
test('blocos de treino', () => ok.deepEqual([-1, 1, 2, 3, 4, 7, 8, 9, 14].map(n => T.semanaTreino(n).tipo), ['retomada', 'retomada', 'retomada', 'base', 'subir', 'subir', 'leve', 'base', 'leve']));
test('peixe e porco ficam fora do rodízio, mas podem ser escolhidos', () => {
  for (const r of ['almoco', 'jantar']) for (const i of K.permitidos(r, [])) ok.ok(!K.PRATOS[r][i][1].some(x => [301, 318, 432].includes(x[0])));
  ok.equal(K.pratoDaSemana('almoco', '2027-01-04', 2, []), 2);
});
