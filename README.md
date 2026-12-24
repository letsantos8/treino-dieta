# Treino e dieta

Web app (PWA) em português para déficit calórico, dieta e treino. Sem cadastro e sem servidor: os dados ficam só no aparelho.

- **Hoje:** calorias e macros restantes, treino do dia, refeições, água e peso
- **Dieta:** cardápio por semana dentro da meta (com opção de almoço e jantar iguais), troca de pratos e diário com 590 alimentos da TACO
- **Treino:** 5 dias de musculação (até 45 min) e 3 de cardio, para marcar como feito; cargas no Hevy e cardio no Strava
- **Evolução:** média semanal de peso, medidas a cada 2 semanas e sugestão de ajuste só após 14 dias de adesão sem mudança

## Regras das metas
- TMB por Mifflin-St Jeor × fator de atividade, menos o déficit (400 kcal até 31/03/2027 e 250 kcal depois, ajustáveis)
- O déficit nunca passa de 20% do gasto diário e é zerado para menores de 18 anos, IMC abaixo de 18,5 ou quem marcar a opção de saúde
- As contas são estimativas e não substituem um nutricionista

## Estrutura
- `docs/` é o app inteiro, sem etapa de montagem: `calc.js` (contas), `cardapio.js`, `treino.js`, `app.js` (telas)
- `docs/alimentos.js` é gerado; não editar à mão
- Ao publicar uma mudança, aumente a versão de `CACHE` em `docs/sw.js`

```sh
node --test testes/testes.js            # testes das contas e do cardápio
python3 -m http.server -d docs 8000     # abrir no computador
```

## Fontes
- Alimentos: TACO, 4ª edição (NEPA/UNICAMP, 2011), por 100 g de parte comestível. Leite UHT e outros itens sem macros publicados ficaram de fora.
- Medidas caseiras: IBGE, POF 2008-2009. A associação entre TACO e IBGE vem do projeto [taco-br-mcp](https://www.npmjs.com/package/taco-br-mcp), a partir dos dados processados de [brolesi/taco](https://github.com/brolesi/taco).
- Fonte tipográfica: Figtree (SIL Open Font License).
