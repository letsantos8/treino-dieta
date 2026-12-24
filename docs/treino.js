// Plano de musculação. Exercício: [nome, séries, repetições, descanso em segundos, alternativa].
// Superiores e inferiores alternados: cada exercício principal volta na mesma semana, para a carga ter como subir.
const TREINOS = {
  A: ['Inferiores 1', [['Leg press horizontal', 3, '8 a 10', 120, 'Leg press 45º'], ['Mesa flexora', 3, '8 a 10', 90, 'Cadeira flexora'], ['Cadeira extensora', 3, '10 a 12', 90, 'Agachamento com halter'], ['Cadeira abdutora', 3, '10 a 12', 60, 'Abdução no cabo'], ['Panturrilha sentada', 3, '12 a 15', 60, 'Panturrilha no leg press']]],
  B: ['Superiores 1', [['Supino sentado na máquina', 3, '8 a 10', 120, 'Supino com halteres'], ['Remada na máquina', 3, '8 a 10', 120, 'Remada baixa no cabo'], ['Desenvolvimento de ombros na máquina', 3, '8 a 10', 90, 'Desenvolvimento com halteres'], ['Crucifixo invertido', 2, '10 a 12', 60, 'Face pull'], ['Rosca Scott na máquina', 2, '10 a 12', 60, 'Rosca com halteres']]],
  C: ['Inferiores 2', [['Elevação pélvica', 3, '8 a 10', 120, 'Elevação pélvica no Smith'], ['Mesa flexora', 3, '8 a 10', 90, 'Cadeira flexora'], ['Cadeira extensora', 3, '10 a 12', 90, 'Agachamento com halter'], ['Cadeira adutora', 3, '10 a 12', 60, 'Adução no cabo'], ['Coice de glúteo', 2, '10 a 12 por perna', 60, 'Coice no cabo']]],
  D: ['Superiores 2', [['Puxada alta', 3, '8 a 10', 120, 'Puxada com pegada fechada'], ['Supino sentado na máquina', 3, '8 a 10', 90, 'Supino com halteres'], ['Desenvolvimento de ombros na máquina', 3, '8 a 10', 90, 'Desenvolvimento com halteres'], ['Mergulho sentado na máquina', 3, '10 a 12', 60, 'Tríceps na corda'], ['Crucifixo invertido', 2, '10 a 12', 60, 'Face pull']]],
  E: ['Corpo todo (extra)', [['Leg press horizontal', 3, '8 a 10', 120, 'Leg press 45º'], ['Remada na máquina', 3, '8 a 10', 120, 'Remada baixa no cabo'], ['Cadeira abdutora', 3, '10 a 12', 60, 'Abdução no cabo'], ['Rosca Scott na máquina', 2, '10 a 12', 60, 'Rosca com halteres'], ['Abdominal na máquina', 3, '10 a 12', 60, 'Prancha']]]
};
// Domingo a sábado: [treino, minutos de cardio]
const SEMANA = [['', 0], ['A', 0], ['B', 20], ['C', 0], ['D', 20], ['E', 0], ['', 30]];
// Blocos de 6 semanas: uma para achar a carga, quatro para subir, uma leve.
function semanaTreino(n) {
  const k = n < 1 ? 0 : (n - 1) % 6;
  return k === 5 ? {tipo: 'leve', corte: 1} : {tipo: k === 0 ? 'base' : 'subir', corte: 0};
}
// 5 min de aquecimento, 40 s por série, descanso e 1 min para trocar de aparelho.
const duracao = (t, corte = 0) => Math.round(5 + TREINOS[t][1].reduce((s, e) => s + Math.max(1, e[1] - corte) * (40 + e[3]) / 60 + 1, 0));
if (typeof module !== 'undefined') module.exports = {TREINOS, SEMANA, semanaTreino, duracao};
