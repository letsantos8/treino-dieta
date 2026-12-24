// Plano de musculação. Exercício: [nome, séries, repetições, descanso em segundos, alternativa].
const TREINOS = {
  A: ['Pernas: quadríceps', [['Agachamento no Smith ou livre', 3, '8 a 10', 120, 'Agachamento com halter'], ['Leg press', 3, '10 a 12', 120, 'Hack machine'], ['Cadeira extensora', 3, '12 a 15', 60, 'Step-up no banco'], ['Afundo com halteres', 2, '10 por perna', 60, 'Afundo sem carga'], ['Panturrilha em pé', 3, '12 a 15', 45, 'Panturrilha no leg press']]],
  B: ['Costas e bíceps', [['Puxada na frente', 3, '8 a 10', 120, 'Barra fixa assistida'], ['Remada baixa', 3, '10 a 12', 120, 'Remada na máquina'], ['Remada unilateral com halter', 2, '10 por lado', 60, 'Remada cavalinho'], ['Face pull', 3, '12 a 15', 60, 'Crucifixo inverso'], ['Rosca direta', 3, '10 a 12', 60, 'Rosca martelo']]],
  C: ['Pernas: posterior e glúteos', [['Levantamento terra romeno', 3, '8 a 10', 120, 'Romeno com halteres'], ['Elevação pélvica', 3, '10 a 12', 120, 'Glúteo na máquina'], ['Mesa flexora', 3, '10 a 12', 60, 'Cadeira flexora'], ['Cadeira abdutora', 3, '12 a 15', 60, 'Abdução com elástico'], ['Prancha', 2, '30 a 45 s', 45, 'Prancha com joelhos no chão']]],
  D: ['Peito, ombros e tríceps', [['Supino com halteres', 3, '8 a 10', 120, 'Supino na máquina'], ['Desenvolvimento com halteres', 3, '8 a 10', 120, 'Desenvolvimento na máquina'], ['Crucifixo na máquina', 2, '12 a 15', 60, 'Crucifixo no cabo'], ['Elevação lateral', 3, '12 a 15', 60, 'Elevação lateral no cabo'], ['Tríceps na corda', 3, '10 a 12', 60, 'Tríceps francês']]],
  E: ['Corpo todo', [['Leg press', 3, '10 a 12', 120, 'Agachamento com halter'], ['Remada na máquina', 3, '10 a 12', 60, 'Puxada na frente'], ['Supino na máquina', 3, '10 a 12', 60, 'Flexão de braços apoiada'], ['Elevação pélvica', 3, '12 a 15', 60, 'Coice no cabo'], ['Abdominal na polia', 3, '12 a 15', 45, 'Abdominal no solo']]]
};
// Domingo a sábado: [treino, minutos de cardio]
const SEMANA = [['', 0], ['A', 0], ['B', 20], ['C', 0], ['D', 20], ['E', 0], ['', 30]];
// Duas semanas de retomada; depois, blocos de 6 semanas em que a última é mais leve.
function semanaTreino(n) {
  if (n <= 2) return {tipo: 'retomada', corte: 1};
  const k = (n - 3) % 6;
  return k === 5 ? {tipo: 'leve', corte: 1} : {tipo: k === 0 ? 'base' : 'subir', corte: 0};
}
// 5 min de aquecimento, 40 s por série, descanso e 1 min para trocar de aparelho.
const duracao = (t, corte = 0) => Math.round(5 + TREINOS[t][1].reduce((s, e) => s + Math.max(1, e[1] - corte) * (40 + e[3]) / 60 + 1, 0));
if (typeof module !== 'undefined') module.exports = {TREINOS, SEMANA, semanaTreino, duracao};
