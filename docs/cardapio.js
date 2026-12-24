// Refeições sugeridas. Cada item: [id na TACO, gramas de base, papel].
// 'reserva': fora do rodízio (menos proteína ou pouco do gosto); aparece na lista de troca e quando as restrições tiram as outras.
// Papel: P = ajusta a proteína, C = ajusta a energia, G = ajusta a gordura, F = quantidade fixa.
const REFEICOES = [
  {id: 'cafe', nome: 'Café da manhã', kcal: 0.25, prot: 0.23},
  {id: 'almoco', nome: 'Almoço', kcal: 0.32, prot: 0.33},
  {id: 'lanche', nome: 'Lanche', kcal: 0.15, prot: 0.14},
  {id: 'jantar', nome: 'Jantar', kcal: 0.28, prot: 0.30}
];
// Industrializados do cardápio, com os valores do rótulo por 100 g (mesmo formato de ALIMENTOS).
const EXTRAS = [[9001, 'Pão tortilha Rap10 Fit', -1, 253, 7.1, 52, 2.1, 9.5, [['unidade', 33]]]];
// Prato: [nome, itens, 'reserva' ou '', dica]
const PRATOS = {
  cafe: [
    ['Pão integral com ovos e mamão', [[52, 50, 'C'], [488, 90, 'P'], [486, 70, 'P'], [226, 120, 'F']]],
    ['Iogurte com aveia, banana e linhaça', [[449, 200, 'P'], [456, 20, 'P'], [7, 30, 'C'], [182, 75, 'F'], [594, 5, 'G']]],
    ['Cuscuz com ovos e laranja', [[533, 135, 'C'], [488, 90, 'P'], [486, 70, 'P'], [214, 180, 'F']]],
    ['Pão francês com ricota e maçã', [[53, 50, 'C'], [469, 70, 'P'], [486, 70, 'P'], [222, 90, 'F']]],
    ['Aveia com banana, morango e tofu batido', [[7, 40, 'C'], [584, 150, 'P'], [182, 75, 'F'], [239, 100, 'F']], 'reserva'],
    ['Cuscuz com feijão-fradinho e mamão', [[533, 100, 'C'], [563, 100, 'P'], [226, 120, 'F'], [260, 4, 'G']], 'reserva'],
    ['Cuscuz com frango desfiado e mamão', [[533, 135, 'C'], [408, 70, 'P'], [226, 120, 'F'], [260, 4, 'G']]],
    ['Ovos mexidos com pão integral e banana', [[488, 90, 'P'], [486, 70, 'P'], [52, 50, 'C'], [182, 75, 'F']]]
  ],
  almoco: [
    ['Frango grelhado, arroz, feijão e salada', [[410, 110, 'P'], [3, 100, 'C'], [561, 100, 'F'], [79, 40, 'F'], [157, 80, 'F'], [260, 4, 'G']]],
    ['Patinho grelhado, arroz integral, feijão e brócolis', [[377, 100, 'P'], [1, 100, 'C'], [567, 100, 'F'], [100, 80, 'F'], [109, 40, 'F'], [260, 4, 'G']]],
    ['Merluza assada, batata, lentilha e couve-flor', [[301, 130, 'P'], [91, 150, 'C'], [577, 80, 'F'], [118, 100, 'F'], [260, 4, 'G']], 'reserva'],
    ['Lombo assado, arroz, feijão e couve', [[432, 100, 'P'], [3, 90, 'C'], [561, 100, 'F'], [116, 40, 'F'], [157, 80, 'F'], [260, 4, 'G']], 'reserva'],
    ['Frango cozido, mandioca, feijão e abobrinha', [[408, 110, 'P'], [129, 90, 'C'], [561, 100, 'F'], [70, 100, 'F'], [260, 4, 'G']]],
    ['Tofu, arroz integral, feijão e brócolis', [[584, 200, 'P'], [1, 100, 'C'], [567, 120, 'F'], [100, 100, 'F'], [260, 4, 'G']], 'reserva'],
    ['Arroz integral, lentilha, abóbora e salada', [[1, 100, 'C'], [577, 180, 'P'], [64, 100, 'F'], [79, 40, 'F'], [157, 80, 'F'], [260, 4, 'G']], 'reserva'],
    ['Frango moído, arroz, feijão e cenoura', [[408, 110, 'P'], [3, 100, 'C'], [561, 100, 'F'], [109, 60, 'F'], [79, 40, 'F'], [260, 4, 'G']]],
    ['Patinho moído, arroz, feijão e salada', [[377, 100, 'P'], [3, 100, 'C'], [561, 100, 'F'], [79, 40, 'F'], [157, 80, 'F'], [260, 4, 'G']]],
    ['Patinho moído, batata e brócolis', [[377, 100, 'P'], [91, 200, 'C'], [100, 100, 'F'], [109, 60, 'F'], [260, 4, 'G']]]
  ],
  lanche: [
    ['Iogurte desnatado com banana', [[449, 200, 'P'], [456, 20, 'P'], [182, 75, 'C'], [588, 5, 'G']]],
    ['Ovos cozidos e maçã', [[488, 45, 'F'], [486, 70, 'P'], [222, 130, 'C']]],
    ['Pão integral com frango e tomate', [[52, 50, 'C'], [408, 40, 'P'], [157, 50, 'F']]],
    ['Iogurte com morango e castanha', [[449, 200, 'P'], [456, 20, 'P'], [239, 120, 'C'], [588, 10, 'G']]],
    ['Tofu batido com banana e linhaça', [[584, 120, 'P'], [182, 75, 'C'], [594, 5, 'G']], 'reserva'],
    ['Banana e mamão com linhaça', [[182, 75, 'C'], [226, 120, 'C'], [594, 5, 'G']], 'reserva']
  ],
  jantar: [
    ['Frango, batata-doce e legumes', [[410, 110, 'P'], [88, 150, 'C'], [100, 100, 'F'], [109, 60, 'F'], [260, 4, 'G']], 'reserva'],
    ['Merluza, arroz integral e salada', [[301, 120, 'P'], [1, 110, 'C'], [79, 40, 'F'], [157, 100, 'F'], [260, 4, 'G']], 'reserva'],
    ['Omelete com batata e couve-flor', [[488, 90, 'F'], [486, 100, 'P'], [91, 180, 'C'], [118, 100, 'F'], [260, 4, 'G']], 'reserva'],
    ['Patinho, abóbora, arroz e couve', [[377, 90, 'P'], [3, 70, 'C'], [64, 100, 'F'], [116, 40, 'F']], 'reserva'],
    ['Sardinha assada, mandioca e salada', [[318, 100, 'P'], [129, 100, 'C'], [79, 40, 'F'], [157, 100, 'F'], [260, 4, 'G']], 'reserva'],
    ['Tofu com legumes e arroz integral', [[584, 200, 'P'], [1, 100, 'C'], [109, 60, 'F'], [100, 100, 'F'], [260, 4, 'G']], 'reserva'],
    ['Lentilha, arroz e abobrinha', [[577, 200, 'P'], [3, 80, 'C'], [70, 120, 'F'], [260, 4, 'G']], 'reserva'],
    ['Frango moído, abóbora e arroz', [[408, 110, 'P'], [3, 90, 'C'], [64, 120, 'F'], [79, 40, 'F'], [260, 4, 'G']], 'reserva'],
    ['Cuscuz com ovos e salada', [[533, 135, 'C'], [488, 90, 'P'], [486, 105, 'P'], [79, 40, 'F'], [157, 100, 'F']]],
    ['Rap10 com patinho moído e salada', [[9001, 66, 'C'], [377, 90, 'P'], [157, 80, 'F'], [79, 40, 'F'], [260, 4, 'G']], '', 'Para congelar: recheie com a carne já pronta e fria, sem a salada, enrole bem e guarde por até 1 mês. Na air fryer, direto do congelador, cerca de 12 minutos a 180 °C, virando na metade, até o meio ficar bem quente.'],
    ['Rap10 com frango moído, ricota e tomate', [[9001, 66, 'C'], [408, 90, 'P'], [469, 35, 'F'], [157, 80, 'F']], '', 'Para congelar: recheie com a carne já pronta e fria, sem a salada, enrole bem e guarde por até 1 mês. Na air fryer, direto do congelador, cerca de 12 minutos a 180 °C, virando na metade, até o meio ficar bem quente.'],
    ['Rap10 com ovos mexidos e ricota', [[9001, 66, 'C'], [488, 90, 'P'], [486, 70, 'P'], [469, 35, 'F'], [157, 50, 'F']]],
    ['Pão com ovo e tomate', [[53, 50, 'C'], [488, 90, 'P'], [486, 70, 'P'], [157, 100, 'F']]]
  ]
};
// Nomes curtos dos alimentos usados no cardápio.
const CURTO = {1: 'Arroz integral cozido', 3: 'Arroz branco cozido', 7: 'Aveia em flocos', 52: 'Pão de forma integral', 53: 'Pão francês', 64: 'Abóbora cabotiá cozida', 70: 'Abobrinha cozida', 79: 'Alface', 88: 'Batata-doce cozida', 91: 'Batata cozida', 100: 'Brócolis cozido', 109: 'Cenoura cozida', 116: 'Couve refogada', 118: 'Couve-flor cozida', 129: 'Mandioca cozida', 157: 'Tomate', 182: 'Banana-prata', 214: 'Laranja-pera', 222: 'Maçã', 226: 'Mamão papaia', 239: 'Morango', 260: 'Azeite de oliva', 301: 'Merluza assada', 318: 'Sardinha assada', 377: 'Patinho grelhado ou moído', 408: 'Peito de frango cozido, desfiado ou moído', 410: 'Peito de frango grelhado', 432: 'Lombo de porco assado', 449: 'Iogurte natural desnatado', 456: 'Leite em pó desnatado', 469: 'Ricota', 486: 'Clara de ovo cozida', 488: 'Ovo cozido', 533: 'Cuscuz de milho', 561: 'Feijão-carioca cozido', 563: 'Feijão-fradinho cozido', 567: 'Feijão-preto cozido', 577: 'Lentilha cozida', 584: 'Tofu', 588: 'Castanha-de-caju', 594: 'Linhaça', 9001: 'Rap10 Fit'};
const EVITAR = {
  boi: ['Carne bovina', [377]], porco: ['Carne de porco', [432]], frango: ['Frango', [408, 410]], peixe: ['Peixe', [301, 318]],
  ovo: ['Ovo', [486, 488]], leite: ['Leite e derivados', [449, 456, 469, 9001]], gluten: ['Glúten', [7, 52, 53, 9001]],
  soja: ['Soja', [584, 9001]], castanha: ['Castanhas', [588]]
};
// Alimentos que se servem em unidades: o ajuste anda de unidade em unidade.
const PASSO = {9001: 33, 52: 25, 53: 25, 488: 45, 486: 35, 182: 37.5, 456: 5, 7: 10, 469: 35, 260: 4, 594: 5, 588: 5};
// Porção máxima, para o prato continuar realista.
const MAXIMO = {9001: 99, 584: 300, 577: 300, 563: 200, 91: 350, 88: 300, 129: 220, 449: 300, 456: 40, 1: 250, 3: 250};

const permitidos = (ref, evita) => {
  const fora = new Set(evita.flatMap(k => EVITAR[k] ? EVITAR[k][1] : []));
  const l = PRATOS[ref].map((p, i) => i).filter(i => !PRATOS[ref][i][1].some(x => fora.has(x[0])));
  const boas = l.filter(i => !PRATOS[ref][i][2]);
  return boas.length ? boas : l;
};

// Tudo o que respeita as restrições, inclusive os pratos de reserva.
const opcoes = (ref, evita) => { const l = permitidos(ref, evita); return [...l, ...PRATOS[ref].map((p, i) => i).filter(i => !l.includes(i) && !PRATOS[ref][i][1].some(x => evita.some(k => EVITAR[k] && EVITAR[k][1].includes(x[0]))))]; };

// Escolhe as quantidades que mais se aproximam da fatia de energia, proteína e gordura desta refeição.
// `lista` diz de onde vem o prato: o jantar pode repetir um prato do almoço, com a porção do jantar.
function montar(ref, i, meta, achar, lista = ref) {
  const r = REFEICOES.find(x => x.id === ref), [nome, itens, , dica = ''] = PRATOS[lista][i];
  const alvo = {kcal: meta.kcal * r.kcal, p: meta.p * r.prot, g: meta.g * r.kcal};
  let melhor = null, nota = Infinity;
  for (let kp = 0.4; kp < 2.45; kp += 0.1) for (let kc = 0.3; kc < 2.75; kc += 0.1) for (let kg = 1; kg <= 3; kg++) {
    const t = {kcal: 0, p: 0, g: 0}, itensG = [];
    for (const [id, base, papel] of itens) {
      const passo = PASSO[id] || 10, g = papel === 'F' ? base : Math.min(MAXIMO[id] || 999, Math.max(passo, Math.round(base * (papel === 'P' ? kp : papel === 'G' ? kg : kc) / passo) * passo));
      const a = achar(id); t.kcal += a[3] * g / 100; t.p += a[4] * g / 100; t.g += a[6] * g / 100; itensG.push({id, g});
    }
    const e = ((t.kcal - alvo.kcal) / alvo.kcal) ** 2 * 4 + ((t.p - alvo.p) / alvo.p) ** 2 + ((t.g - alvo.g) / alvo.g) ** 2 * 0.15;
    if (e < nota) { nota = e; melhor = itensG; }
  }
  return {nome, itens: melhor, dica};
}

// Prato da semana: o escolhido, se ainda for permitido; senão, um diferente a cada semana.
function pratoDaSemana(ref, segunda, escolha, evita) {
  const l = permitidos(ref, evita), n = Math.round((Date.parse(segunda) - Date.parse('2026-01-05')) / 6048e5);
  if (PRATOS[ref][escolha] && opcoes(ref, evita).includes(escolha)) return escolha;
  return l[(((n + REFEICOES.findIndex(r => r.id === ref)) % l.length) + l.length) % l.length];
}

const PLURAL = {colher: 'colheres', unidade: 'unidades', fatia: 'fatias', concha: 'conchas', folha: 'folhas', escumadeira: 'escumadeiras', copo: 'copos', prato: 'pratos', 'filé': 'filés', bife: 'bifes', 'pedaço': 'pedaços', ramo: 'ramos', 'xícara': 'xícaras'};
// Traduz gramas em medida caseira quando a conta fecha (erro de até 8%).
function medida(a, g) {
  if (a[0] === 486) { const n = Math.round(g / 35); return `${n} ${n > 1 ? 'claras' : 'clara'}`; }
  let m = null;
  for (const [nome, peso] of a[8] || []) {
    if (a[0] === 182 && nome === 'fatia') continue;
    if (!PLURAL[nome.split(' ')[0]] || /pequena|chá$|café|sobremesa/.test(nome)) continue;
    const q = Math.round(g / peso * 2) / 2;
    if (q < 0.5 || q > 6 || Math.abs(q * peso - g) / g > 0.08) continue;
    const custo = (q % 1 ? 3 : 0) + (q < 1 ? 3 : 0) + q;
    if (!m || custo < m.custo) m = {custo, q, nome};
  }
  if (!m) return '';
  const inteiro = Math.floor(m.q), txt = m.q === 0.5 ? '½' : inteiro + (m.q % 1 ? '½' : '');
  const [p, ...resto] = m.nome.split(' ');
  const nome = m.q > 1 ? [PLURAL[p], ...resto].join(' ').replace(/(americano|médio|grande|fundo|raso)$/, '$1s') : m.nome;
  return `${txt} ${nome.replace('de arroz (de servir)', 'de servir')}`;
}

if (typeof module !== 'undefined') module.exports = {EXTRAS, REFEICOES, PRATOS, EVITAR, CURTO, permitidos, opcoes, pratoDaSemana, montar, medida};
