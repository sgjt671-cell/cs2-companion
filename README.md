# CS2 Companion

Granadas, táticas e sala do time pra CS2, no tablet e no celular: https://sgjt671-cell.github.io/cs2-companion/

- `index.html`: página e estilo. `app.js`: mapas, granadas e táticas. `sala.js`: início, sala, treino e estatísticas.
- `extras.js`: plano de jogo, treino do time, motivo do round, granadas próprias e ícone na tela inicial.
- `app.webmanifest` e `icone/`: o ícone do site na tela inicial.
- `icones.js`: ícones usados na página.
- `config.js`: dados do Firebase. Com `null`, a sala só funciona com o time de exemplo.
- `regras-firebase.json`: regras de acesso. Cole em Realtime Database > Regras.
- Táticas, granadas e planos criados no site ficam no aparelho e em `livros/<chave secreta>` no banco. O round leva uma cópia da tática.
- `dados.js`: gerado por `python3 tools/montar.py <pasta com cs2-lineups e CS2-annotations clonados>`.
- `tools/taticas.py`: táticas e calls. `tools/traducao.py`: nomes das posições. `tools/vertigo.py`: Vertigo.

Rode o `montar.py` antes de subir qualquer mudança: ele também atualiza a versão dos scripts no `index.html`.

Créditos: vídeos e fotos do CSNADES.gg e do Smokes.fyi (tocam de lá, nada é copiado); posições de
AlekMalakhov/cs2-lineups e ReneRebsdorf/CS2-annotations (MIT); radares da Valve; fonte Barlow (OFL);
Firebase JS SDK em `lib/` (Apache 2.0); ícones do Lucide (ISC).
