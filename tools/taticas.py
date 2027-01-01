"""Táticas pra 5. T(mapa, lado, tipo, nome, call, [5 funções], plano B, parecido com qual time)
Cada função: (o que fazer, [granadas]). Ordem: Entry, Trade, Suporte, Lurker, AWP."""
TT=[]
def T(m,l,tipo,nome,call,f,b,pro=None): TT.append((m,l,tipo,nome,call,f,b,pro))

# ---------------- MIRAGE
T("mirage","t","Pistol","B rápido pelo apê","Pistol B, todo mundo apê. Duas smokes no mercado, flash e entra junto.",[
("Compre colete. Primeiro a sair do apê: olhe Van e depois o fundo do bomb.",[]),
("Compre colete. Cole no Entry e troque se ele cair.",[]),
("Smoke na porta do mercado, depois a flash.",["smoke-market-door-from-back-alley-b","flash-b-site-from-back-alley"]),
("Smoke na janela do mercado e flash do apê.",["smoke-market-window-from-back-alley","flash-b-site-from-b-apartments-pro"]),
("Compre colete e leve a C4. Plante aberto pro apê.",[])],
"Morreu alguém no apê antes das smokes? Segura, guarda a C4 e vira pelo meio.")
T("mirage","t","Padrão","Tomar o meio","Meio padrão. Smoke Janelão e Liga, ganha a Passarela e espera a call.",[
("Flash na Liga e suba pra Passarela.",["flash-connector-from-top-mid-pro"]),
("Vá com o Entry e segure a Passarela B.",["smoke-catwalk-from-top-mid"]),
("Smoke no Janelão. Se nascer em outro spawn, use a versão do seu número.",["smoke-window-from-t-spawn-2"]),
("Faça presença no apê e avise se tiver avanço.",["flash-mid-from-outside-t-apts"]),
("Smoke na Liga e segure o topo do meio.",["smoke-connector-from-t-spawn-b"])],
"Perdeu o meio? Volta pro telhado e chama o exec A com 3 smokes.","mouz-mirage-mid")
T("mirage","t","Exec","A pela rampa","Exec A. Escada, Jungle e Bilheteria. Quando as três abrirem, sai junto.",[
("Primeiro a sair da rampa. Limpe o default e a caixa tripla.",[]),
("Smoke na Jungle e saia logo atrás do Entry.",["smoke-jungle-from-a-ramp"]),
("Smoke na Escada, depois molotov no Dark.",["smoke-stairs-from-a-ramp-b","molotov-dark-from-tetris"]),
("Fique no Palácio e saia junto com a rampa. Olhe embaixo da varanda.",[]),
("Smoke na Bilheteria e flash na saída.",["smoke-ticket-booth-from-a-ramp-b","flash-tetris-from-t-roof-pro"])],
"Faltou uma smoke? Não sai: espera 5 segundos e entra com flash dupla pelo Palácio.")
T("mirage","t","Exec","B pelo apê","Exec B. Porta, Janela e Passarela B. Molotov na Van e desce.",[
("Primeiro a descer do apê. Vá limpando pro fundo do bomb.",[]),
("Smoke na porta do mercado, molotov na Van e desce em segundo.",["smoke-market-door-from-back-alley-b","molotov-van-from-b-apts"]),
("Smoke na janela do mercado.",["smoke-market-window-from-back-alley"]),
("Smoke na Passarela B e fique de olho nas costas.",["smoke-b-short-from-back-alley"]),
("Flash por cima e segure o Arco depois do plant.",["flash-b-site-from-back-alley"])],
"Estão em 3 no B? Um segura o apê e o resto volta pelo meio até a Liga.","furia-mirage-b-exec")
T("mirage","t","Split","A dividido: Liga + rampa","Split A. Três na Liga, dois na rampa. Só sai no meu três.",[
("Ganhe a Liga e entre no A pela Jungle.",["flash-connector-from-top-mid-pro"]),
("Molotov na Liga, espere apagar e entre com o Entry.",["molotov-connector-from-top-mid-pro"]),
("Smoke no Janelão e siga os dois pela Liga.",["smoke-window-from-t-spawn-2"]),
("Rampa: smoke na Escada.",["smoke-stairs-from-a-ramp-b"]),
("Rampa: smoke na Bilheteria e segure o corredor.",["smoke-ticket-booth-from-a-ramp-b"])],
"Liga travada? Os três voltam e viram a segunda onda da rampa.")
T("mirage","t","Fake","Fake A, bomba no B","Fake A. Faz barulho na rampa. Apê fica mudo até a segunda smoke cair.",[
("Mudo no apê. Entra no B quando eu chamar.",[]),
("Mudo no apê. Smoke na porta do mercado na hora da call.",["smoke-market-door-from-back-alley-b"]),
("Na rampa: smoke na Jungle e flash. Depois corra pro B.",["smoke-jungle-from-a-ramp","flash-tetris-from-t-roof-pro"]),
("Na rampa: smoke na Escada. Fique no A e segure a rotação.",["smoke-stairs-from-a-ramp-b"]),
("Leve a C4 pro apê. Smoke na janela do mercado.",["smoke-market-window-from-back-alley"])],
"Ninguém rodou? Então o A está cheio e o B tem 1 ou 2: entra do mesmo jeito.")
T("mirage","ct","Padrão","Setup 2-1-2","Dois A, um Janelão, dois B. Pede ajuda cedo, ninguém morre sozinho.",[
("Bomb A: segure a rampa e jogue molotov quando ouvir passo.",["molotov-a-ramp-from-ticket-booth-pro"]),
("A/Liga: smoke no meio e ajude o Janelão.",["smoke-mid-from-connector-pro"]),
("Bomb B: molotov no apê no começo do round.",["molotov-b-apartments-from-b-default-pro"]),
("B/Passarela: smoke no apê na segunda investida.",["smoke-b-apartments-from-van-pro"]),
("Janelão: um pique, um tiro e volta.",[])],
"Perdeu o Janelão? A Liga recua pra Jungle e a Passarela volta pro mercado.")
T("mirage","ct","Agressiva","Pegar informação no meio","Flash topo do meio, HE nas caixas. Pega uma kill e volta.",[
("Segure a rampa sozinho por 10 segundos.",["smoke-a-ramp-from-ticket-booth-pro"]),
("Da caixa tripla: flash no topo do meio.",["flash-top-mid-from-triple"]),
("Segure o B sozinho, com HE no apê.",["he-b-apartments-from-van-pro"]),
("Passarela: avance com a flash.",["he-underpass-from-catwalk"]),
("Janelão: HE nas caixas e pique logo depois da flash.",["he-top-mid-boxes-from-window"])],
"Ninguém no meio? Avisa e já manda um a mais pro B.")
T("mirage","ct","Pistol","Pistol seguro","Joga junto e perto. Smoke no apê só se vier barulho.",[
("Compre colete. Bomb A, cruzado com o Trade.",[]),
("Compre colete. Jungle ou Escada, cruzado com o Entry.",[]),
("B: smoke no apê se vier rush.",["smoke-b-apts-from-trash"]),
("B: HE no apê e cruze da Van.",["he-b-apartments-from-van-pro"]),
("Compre colete. Liga: rode pro lado que gritar primeiro.",[])],
"Plantaram? Espera os cinco e entra junto.")

# ---------------- INFERNO
T("inferno","t","Pistol","Banana rápida","Pistol Banana. Caixões e CT, flash e invade o B.",[
("Compre colete. Suba a Banana na frente.",[]),("Compre colete. Um passo atrás do Entry.",[]),
("Smoke nos Caixões e flash na meia parede.",["smoke-coffins-from-half-wall-a","flash-half-wall-from-t-ramp-pro"]),
("Smoke no CT e flash por cima.",["smoke-ct-boost-from-logs","flash-ct-from-half-wall-pro"]),
("Compre colete e leve a C4. Plante atrás da fonte.",[])],
"Tomaram a Banana? Segura no Carro e sai pelo meio com 3.")
T("inferno","t","Padrão","Tomar a Banana","Controle de Banana. HE e molotov no Carro, depois flash e sobe.",[
("HE no Carro e suba com a flash.",["he-car-from-t-ramp-pro"]),
("Molotov no Carro.",["molotov-car-from-t-ramp-pro"]),
("Duas flashes pra subir: uma embaixo, uma na meia parede.",["flash-bottom-banana-from-t-ramp-pro","flash-half-wall-from-t-ramp-pro"]),
("Vá pro apê sem fazer barulho.",[]),
("Segure o topo do meio.",["flash-top-mid-from-underpass"])],
"Perdeu um na Banana? Para de insistir: joga A pelo apê e meio.")
T("inferno","t","Exec","A com três smokes","Exec A. Moto, Arco e Biblioteca. Apê sai na flash.",[
("Entre pelo Short e limpe o bomb.",[]),
("Smoke no Arco e entre em segundo.",["smoke-arch-from-alt-mid"]),
("Smoke na Moto.",["smoke-moto-from-alt-mid"]),
("Apê: flash no Mini Pit e saia pela varanda.",["flash-mini-pit-from-boiler-pro"]),
("Smoke na Biblioteca e segure as costas no meio.",["smoke-library-from-alt-mid"])],
"Tem alguém no Pit? Molotov do Short e só então planta.")
T("inferno","t","Exec","B pela Banana","Exec B. Caixões, CT, molotov na caixa nova. Flash e entra.",[
("Primeiro no bomb. Limpe a meia parede e as laranjas.",[]),
("Smoke no CT e molotov na caixa nova.",["smoke-ct-boost-from-logs","molotov-new-box-from-car"]),
("Smoke nos Caixões.",["smoke-coffins-from-half-wall-a"]),
("Fique no meio e segure a rotação.",[]),
("Flash por cima e HE no CT.",["flash-ct-from-half-wall-pro","he-ct-from-half-wall-pro"])],
"Smoke deles na Banana? Espera acabar, a gente tem tempo até 0:40.","vitality-inferno-b-exec")
T("inferno","t","Split","A: apê + meio","Split A. Dois apê, três meio. Molotov na sala de cima e sai junto.",[
("Apê: saia pela varanda na flash.",[]),
("Apê: flash na sala de luz e troque o Entry.",["flash-light-room-from-alt-mid-pro"]),
("Meio: smoke no Arco.",["smoke-arch-from-alt-mid"]),
("Meio: smoke na Moto e entre pelo Short.",["smoke-moto-from-alt-mid"]),
("Meio: smoke no Longo e segure o Arco.",["smoke-a-long-from-alt-mid-pro"])],
"Apê travado? Os dois descem e entram pelo Short com os outros três.")
T("inferno","t","Fake","Fake B, bomba no A","Fake B. Smokes na Banana, espera a rotação e sai no A.",[
("Meio, mudo. Entra no A quando eu chamar.",[]),
("Meio, mudo. Smoke no Arco na call.",["smoke-arch-from-alt-mid"]),
("Banana: smoke nos Caixões e flash. Depois desça.",["smoke-coffins-from-half-wall-a","flash-half-wall-from-t-ramp-pro"]),
("Banana: smoke no CT e fique lá fazendo barulho.",["smoke-ct-boost-from-logs"]),
("C4 no meio. Smoke na Biblioteca.",["smoke-library-from-alt-mid"])],
"Banana vazia no fake? Então o Lurker já chama e a gente entra no B.")
T("inferno","ct","Padrão","Setup 2-1-2 com Banana","Dois B, um meio, dois A. Smoke embaixo da Banana no começo.",[
("A: segure Short e Biblioteca.",[]),
("A/apê: molotov na sala de luz.",["molotov-light-room-from-boiler-pro"]),
("B: smoke embaixo da Banana e flash no Carro.",["smoke-bottom-banana-from-ct-spawn-pro","flash-car-from-coffins-pro"]),
("B: molotov na meia parede quando avançarem.",["molotov-half-wall-from-coffins-pro"]),
("Arco/meio: smoke no meio, conforme o seu spawn.",["smoke-bottom-mid-from-ct-spawn-2"])],
"Perdeu a Banana? Os dois recuam pros Caixões e pedem o Arco.","furia-inferno-banana")
T("inferno","ct","Agressiva","Ganhar a Banana","Banana agressiva. HE, flash e sobe com três.",[
("Suba na frente quando a flash estourar.",["he-half-wall-from-ct-pro"]),
("Suba em segundo e segure os Troncos.",["molotov-logs-from-b-entrance-pro"]),
("Flash na meia parede.",["flash-half-wall-from-ct-pro"]),
("Segure o A sozinho e só passe informação.",[]),
("Segure o meio de longe.",["smoke-bottom-mid-from-ct-spawn-5"])],
"Morreu o primeiro? O segundo volta na hora, sem trocar tiro.","natus-vincere-inferno-banana")
T("inferno","ct","Pistol","Pistol: três no B","Três B, dois A. Segura a Banana de longe e cruza no bomb.",[
("Compre colete. A, no Short.",[]),("Compre colete. A, no Pit, cruzado.",[]),
("B: smoke embaixo da Banana.",["smoke-bottom-banana-from-ct-spawn-pro"]),
("B: flash na meia parede quando ouvir passo.",["flash-half-wall-from-ct-pro","flash-car-from-coffins-pro"]),
("Compre colete. B, nos Caixões.",[])],
"Banana quieta aos 1:15? O jogador dos Caixões vai pro Arco.")

# ---------------- DUST 2
T("dust2","t","Pistol","B rápido pelo escuro","Pistol B. Smoke na porta e na janela, flash e entra.",[
("Compre colete. Primeiro a sair do escuro.",[]),("Compre colete. Troque o Entry.",[]),
("Smoke nas portas do B.",["smoke-b-doors-from-outside-b-tunnels"]),
("Smoke na janela e flash na plataforma.",["smoke-b-window-from-outside-b-tunnels","flash-b-plat-from-upper-tunnels-pro"]),
("Compre colete e leve a C4. Plante aberto pro escuro.",[])],
"Muita gente no B? Volta pelo escuro de baixo e sai na Varanda.")
T("dust2","t","Padrão","Meio e Varanda","Smoke no Xbox, passa pro escuro de baixo e ganha a Varanda.",[
("Suba pela Varanda depois da molotov.",[]),
("Molotov na Varanda, vinda do escuro de baixo.",["molotov-short-from-lower-tunnel"]),
("Smoke no Xbox.",["smoke-xbox-from-t-spawn-corner"]),
("Escuro de cima: segure o B e passe informação.",[]),
("Smoke nas portas do meio e segure o topo do meio.",["smoke-mid-doors-from-t-spawn"])],
"Tomou tiro na porta do meio? Cancela e vai pro Fundo com 4.","natus-vincere-dust2-short")
T("dust2","t","Exec","A pelo Fundo","Fundo. Flash, molotov no Carro, smoke no Cruzamento e planta.",[
("Saia das portas na flash e tome a Quina.",[]),
("Flash no Fundo e troque o Entry.",["flash-a-long-from-outside-long"]),
("Molotov no Carro e smoke no Cruzamento.",["molotov-car-from-long-doors","smoke-a-cross-from-long-doors"]),
("Varanda: apareça quando a smoke do Cruzamento abrir.",["flash-a-site-from-short"]),
("Smoke na Quina e segure o Pit.",["smoke-long-corner-from-outside-a-long"])],
"AWP deles no Fundo? Segura nas portas e chama a Varanda.","vitality-dust2-long")
T("dust2","t","Exec","B pelo escuro","Exec B. Janela, Portas, molotov no fundo da plataforma. Flash e entra.",[
("Primeiro a entrar. Limpe a direita e depois o Carro.",[]),
("Smoke nas Portas e entre em segundo.",["smoke-b-doors-from-outside-b-tunnels"]),
("Smoke na Janela.",["smoke-b-window-from-outside-b-tunnels"]),
("Molotov no fundo da plataforma.",["molotov-back-plat-from-upper-tunnels"]),
("Flash no bomb e depois segure o escuro.",["flash-b-site-from-upper-tunnels-b"])],
"Molotov deles na saída? Espera apagar, a smoke dura mais.","natus-vincere-dust2-b")
T("dust2","t","Split","B: meio + escuro","Split B. Três no escuro, dois saem pela porta do meio.",[
("Escuro: entre quando ouvir tiro na porta.",[]),
("Escuro: molotov no fundo da plataforma e entre.",["molotov-back-plat-from-upper-tunnels"]),
("Escuro: smoke na Janela.",["smoke-b-window-from-outside-b-tunnels"]),
("Meio: flash nas portas e avance pro meio CT.",["flash-mid-doors-from-xbox"]),
("Meio: smoke no meio CT e avance junto.",["smoke-ct-mid-from-xbox-pro"])],
"Não passou da porta do meio? Os dois seguram a rotação e o escuro entra com 3.")
T("dust2","t","Fake","Fake B, bomba na Varanda","Fake B com duas smokes. Quando rodarem, Varanda.",[
("Escuro de baixo, mudo. Suba a Varanda na call.",[]),
("Mudo com o Entry. Flash no bomb A.",["flash-a-site-from-a-short"]),
("B: smoke nas Portas e flash. Depois volte.",["smoke-b-doors-from-outside-b-tunnels","flash-b-plat-from-upper-tunnels-pro"]),
("B: smoke na Janela. Fique e atrase a volta deles.",["smoke-b-window-from-outside-b-tunnels"]),
("C4 no escuro de baixo. Smoke na Varanda se precisar atravessar.",["smoke-short-from-short"])],
"Rodou todo mundo pro A? O Lurker chama e a C4 volta pro B.")
T("dust2","ct","Padrão","Setup 2-1-2","Dois A, um meio, dois B. Smoke nas portas do Fundo no começo.",[
("Fundo: segure a Quina com o Trade.",["flash-long-corner-from-cross-pro"]),
("Fundo: smoke nas portas do Fundo.",["smoke-long-doors-from-elevator-pro"]),
("B: molotov na saída do escuro.",["molotov-b-tunnels-from-ct-mid-pro"]),
("B: HE na saída e segure da plataforma.",["he-b-main-from-b-site"]),
("Meio: segure as portas e ajude na Varanda.",["he-mid-doors-from-ct-mid-pro"])],
"Perdeu o Fundo? Recua pro bomb A e pede o meio.")
T("dust2","ct","Agressiva","Tomar o Fundo","Três no Fundo. Flash e ganha a Quina antes deles.",[
("Corra pra Quina na flash.",[]),("Corra junto. HE nas portas.",["he-long-doors-from-long-corner-pro"]),
("Flash no Fundo e volte pro Cruzamento.",["flash-a-long-from-ct-cross"]),
("B sozinho: segure longe e só avise.",[]),
("Meio: smoke embaixo e feche a Varanda.",["smoke-bottom-mid-from-ct-mid"])],
"Fundo vazio? Um fica na Quina e o outro volta pro B na hora.")
T("dust2","ct","Pistol","Pistol equilibrado","Dois B, dois A, um meio. Ninguém pica o Fundo.",[
("Compre colete. A, na rampa.",[]),("Compre colete. A, no Cruzamento.",[]),
("B: smoke no escuro se vier rush.",["smoke-b-tunnels-from-ct-mid"]),
("B: duas flashes pra ajudar a segurar.",["flash-b-site-from-ct-mid"]),
("Compre colete. Meio: rode no primeiro grito.",[])],
"Plantaram no B? Junta na porta e na janela e entra ao mesmo tempo.")

# ---------------- NUKE
T("nuke","t","Pistol","Rampa rápida","Pistol rampa. Smoke, flash e desce todo mundo.",[
("Compre colete. Primeiro na rampa.",[]),("Compre colete. Troque o Entry.",[]),
("Smoke na rampa e flash.",["smoke-ramp-from-trophy-a","flash-ramp-from-trophy"]),
("Flash de apoio na rampa e segure o Lobby.",["flash-ramp-from-trophy-pro"]),
("Compre colete e leve a C4. Desça e plante no B.",[])],
"Rampa cheia? Volta pro Lobby e entra pela porta e casinha.")
T("nuke","t","Padrão","Parede de smokes no Fora","Fora padrão. Três smokes, atravessa pro Secreto.",[
("Atravesse primeiro e limpe o Secreto.",[]),
("Smoke no Secreto perto e atravesse em segundo.",["smoke-secret-close-from-t-spawn"]),
("Smoke na Principal, pelo lado de fora.",["smoke-outside-main-from-t-spawn-b"]),
("Fique no Lobby e faça barulho na porta.",["he-squeaky-from-lobby-pro"]),
("Smoke no Secreto longe e segure a garagem.",["smoke-secret-far-from-t-spawn"])],
"Uma smoke falhou? Ninguém atravessa. Vira pra rampa.","mouz-nuke-outside")
T("nuke","t","Exec","A pelo Lobby e telhado","Exec A. Principal, Céu e molotov na casinha. Flash e sai.",[
("Saia da casinha na flash. Limpe o bomb.",[]),
("Flash na casinha e saia em segundo.",["flash-hut-from-lobby-a"]),
("Smoke no Céu e molotov no teto da casinha.",["smoke-heaven-from-silo","molotov-hut-roof-from-silo"]),
("Segure a rampa pra ninguém subir.",[]),
("Telhado: smoke na Principal e flash no bomb.",["smoke-a-main-from-t-roof","flash-a-site-from-t-roof-a"])],
"Molotov deles na casinha? Sai pela porta com a flash do telhado.")
T("nuke","t","Exec","B pela rampa","Exec rampa. Smoke, flash e desce até as portas.",[
("Primeiro na rampa.",[]),
("Flash na rampa e desça em segundo.",["flash-ramp-from-trophy"]),
("Smoke na rampa.",["smoke-ramp-from-trophy-a"]),
("Fora: uma smoke pra parecer que vamos pro Secreto.",["smoke-outside-main-from-t-spawn-b"]),
("Segunda smoke na rampa e cubra as costas.",["smoke-ramp-from-trophy-b"])],
"Travou na rampa? Dois seguram e três sobem pro A pelo Lobby.")
T("nuke","t","Split","A: Principal + casinha","Split A. Dois na Principal, três no Lobby. Sai no meu três.",[
("Lobby: saia da casinha.",[]),
("Lobby: flash na casinha.",["flash-hut-from-lobby-a"]),
("Lobby: HE na porta e saia por ela.",["he-squeaky-from-lobby-pro"]),
("Principal: smoke na garagem e avance.",["smoke-garage-from-t-outside-pro"]),
("Fora: smoke no Fora, molotov no bomb e avance com o Lurker.",["smoke-outside-from-t-outside-pro","molotov-a-site-from-t-outside-pro"])],
"Principal travada? Fica só pra segurar, e o Lobby espera a smoke do Céu.")
T("nuke","t","Fake","Fake Fora, bomba na rampa","Fake Fora com parede. Rampa fica muda e desce depois.",[
("Mudo no Lobby. Rampa na call.",[]),
("Mudo no Lobby. Flash na rampa.",["flash-ramp-from-trophy"]),
("Fora: smoke na Principal, depois volte pro Lobby.",["smoke-outside-main-from-t-spawn-b"]),
("Fora: smoke no Secreto perto. Fique e faça barulho.",["smoke-secret-close-from-t-spawn"]),
("C4 no Lobby. Smoke na rampa.",["smoke-ramp-from-trophy-a"])],
"Ouviu gente descendo o Secreto? Melhor ainda: acelera a rampa.")
T("nuke","ct","Padrão","Setup: A, rampa e Fora","Dois A, um rampa, dois Fora. Rampa pede ajuda no primeiro passo.",[
("Bomb A: segure porta e casinha.",["molotov-squeaky-hut-from-heaven-pro"]),
("Céu: flash no bomb quando eles saírem.",["flash-a-site-from-heaven"]),
("Rampa: smoke no Troféu e recue.",["smoke-trophy-from-ramp"]),
("Secreto/garagem: HE no Fora.",["he-outside-from-ct-red-pro"]),
("Fora de AWP: smoke no topo do silo se pressionarem.",["smoke-top-silo-from-ct-spawn"])],
"Atravessaram pro Secreto? O Fora desce e a rampa segura as portas.")
T("nuke","ct","Agressiva","Segurar o B pela rampa","Stack rampa. Smoke, HE e cruza três.",[
("Rampa: brigue de perto.",[]),("Rampa: HE no Troféu.",["he-trophy-from-ramp-a"]),
("B: smoke nas portas duplas.",["smoke-double-doors-from-b-ramp"]),
("B: molotov no Dark.",["molotov-dark-from-b-ramp"]),
("Céu: segure o A sozinho com smoke.",["smoke-squeaky-hut-from-heaven-pro"])],
"Era fake e estão no A? Sobe pelo duto e pelo Céu, juntos.")
T("nuke","ct","Pistol","Pistol: três no A","Três A, um rampa, um Fora. Cruza no bomb.",[
("Compre colete. A, perto da casinha.",[]),("Compre colete. A, atrás da caixa.",[]),
("Céu: smoke na porta e casinha.",["smoke-squeaky-hut-from-heaven-pro"]),
("Rampa: smoke no Troféu e avise.",["smoke-trophy-from-ramp-pro"]),
("Compre colete. Fora, recuado na garagem.",[])],
"Desceram a rampa? O Céu desce pelo duto e o resto pela rampa.")

# ---------------- CACHE
T("cache","t","Pistol","B rápido pela Principal","Pistol B. Smoke CT e Céu, flash no Headshot e entra.",[
("Compre colete. Primeiro na Principal B.",[]),("Compre colete. Troque o Entry.",[]),
("Smoke no CT.",["smoke-ct-from-b-main"]),
("Smoke no Céu e flash no Headshot.",["smoke-heaven-from-b-main","flash-headshot-from-sun-room-pro"]),
("Compre colete e leve a C4. Plante aberto pra Principal.",[])],
"Principal B travada? Volta e sai no meio com 4.")
T("cache","t","Padrão","Tomar o meio","Meio. Molotov na caixa branca, smoke na Highway e avança.",[
("Avance pela garagem na flash.",[]),
("Flash na garagem e molotov nos sacos de areia.",["flash-garage-from-t-spawn-pro","molotov-sandbags-from-garage"]),
("Fora do A: molotov e HE na caixa branca.",["molotov-white-box-from-outside-a-pro","he-white-box-from-outside-a-pro"]),
("Principal B: faça presença.",["flash-b-main-from-b-halls-pro"]),
("Smoke na Highway e segure o meio.",["smoke-highway-from-outside-a-pro"])],
"Perdeu a garagem? Recua e chama o exec A.","mouz-cache-mid")
T("cache","t","Exec","A pela Principal","Exec A. Highway e NBK, molotov na empilhadeira. Flash e sai.",[
("Saia da Principal na flash. Limpe o Quad.",[]),
("Molotov na empilhadeira e flash de saída.",["molotov-forklift-from-a-main","flash-a-main-from-a-main"]),
("Smoke na Highway.",["smoke-highway-from-truck"]),
("Porta (squeaky): smoke no fundo do bomb e abra depois.",["smoke-back-a-site-from-outside-squeaky"]),
("Smoke no NBK e segure a Principal.",["smoke-nbk-from-outside-a-main"])],
"Principal com molotov? Sai só pela porta, com a flash do Trade.")
T("cache","t","Exec","B pela Principal","Exec B. CT e Céu, molotov no Headshot. Flash e entra.",[
("Primeiro na Principal B. Limpe o Headshot e o fundo.",[]),
("Smoke no Céu e entre em segundo.",["smoke-heaven-from-b-main"]),
("Smoke no CT.",["smoke-ct-from-b-main"]),
("Sun Room: molotov e flash no Headshot.",["molotov-headshot-from-sun-room-pro","flash-headshot-from-sun-room-pro"]),
("HE no fundo do bomb e segure as costas.",["he-backsite-from-sun-room"])],
"Tomou molotov na Principal? Espera 7 segundos e entra com outra flash.","vitality-cache-b")
T("cache","t","Split","A: Highway + Principal","Split A. Dois no meio até a Highway, três na Principal.",[
("Principal: saia no contato da Highway.",[]),
("Principal: molotov na empilhadeira.",["molotov-forklift-from-a-main"]),
("Principal: smoke no NBK.",["smoke-nbk-from-outside-a-main"]),
("Meio: molotov nos dutos, suba a Highway.",["molotov-vents-from-outside-a-pro"]),
("Meio: smoke na Liga e suba junto.",["smoke-connector-from-t-spawn"])],
"Não ganhou o meio? Os dois seguram a garagem e a Principal faz o exec normal.")
T("cache","t","Fake","Fake A, bomba no B","Fake A com smoke e flash. B mudo até rodarem.",[
("Mudo no corredor B. Entra na call.",[]),
("Mudo no corredor B. Smoke no Céu.",["smoke-heaven-from-b-main"]),
("A: smoke na Highway e flash. Depois volte pro meio.",["smoke-highway-from-truck","flash-forklift-from-outside-a-pro"]),
("A: smoke no NBK. Fique e faça barulho.",["smoke-nbk-from-outside-a-main"]),
("C4 no B. Smoke no CT.",["smoke-ct-from-b-main"])],
"O B não rodou? A C4 volta pelo meio e entra no A, que está sem smoke deles.")
T("cache","ct","Padrão","Setup 2-1-2 com garagem","Smoke na garagem e molotov no boost. Dois A, um meio, dois B.",[
("A: segure a Principal do bomb.",["flash-a-main-from-new-box-a-pro"]),
("A: smoke na Principal A no começo.",["smoke-a-main-from-ct-truck-pro"]),
("B: smoke na Principal B quando avançarem.",["smoke-b-main-from-heaven-pro"]),
("B: molotov na Principal B.",["molotov-b-main-from-headshot-pro"]),
("Meio: smoke na garagem e molotov no boost.",["smoke-garage-from-connector-pro","molotov-boost-from-connector-pro"])],
"Perdeu o meio? A Highway e a Liga ficam abertas: o A recua pro NBK.","furia-cache-garage")
T("cache","ct","Agressiva","Empurrar a Principal B","B agressivo. Flash e avança dois.",[
("Avance na Principal B na flash.",[]),("Avance em segundo. HE nos corredores.",["he-b-main-from-headshot-pro"]),
("Flash na Principal B, da sala da árvore.",["flash-b-main-from-tree-room-pro"]),
("A sozinho: smoke na Principal A.",["smoke-a-main-from-ct-truck-pro"]),
("Meio: flash na garagem e segure.",["flash-garage-from-connector-pro"])],
"Ninguém no B? Um fica e o outro vai pro meio na hora.")
T("cache","ct","Pistol","Pistol: segura o bomb","Dois A, um meio, dois B. Joga de dentro do bomb.",[
("Compre colete. A, no Quad.",[]),("Compre colete. A, cruzado com o Entry.",[]),
("B: smoke na Principal B.",["smoke-b-main-from-heaven-pro"]),
("B: duas flashes, uma pro corredor.",["flash-b-halls-from-heaven-pro","flash-b-main-from-tree-room-pro"]),
("Compre colete. Liga: rode no primeiro grito.",[])],
"Plantaram? Junta no CT e entra com todo mundo.")

# ---------------- VERTIGO
T("vertigo","t","Pistol","Rampa A rápida","Pistol A. Smoke no short, flash e sobe a rampa.",[
("Compre colete. Primeiro na rampa.",[]),("Compre colete. Troque o Entry.",[]),
("Smoke no Short, da base.",["smoke-short"]),
("Smoke no Headshot e suba por último.",["smoke-headshot"]),
("Compre colete e leve a C4. Plante no default.",[])],
"Rampa cheia? Volta e sobe a escada do B.")
T("vertigo","t","Padrão","Ganhar a rampa A","Controle de rampa. Smoke no short, molotov no Headshot e sobe.",[
("Suba na frente.",[]),
("Molotov no Headshot, vinda de trás da rampa.",["molotov-headshot-a"]),
("Smoke no Short, da base.",["smoke-short"]),
("Escada B: faça presença e volte vivo.",[]),
("Meio: smoke no meio e segure.",["smoke-mid"])],
"Perdeu a rampa duas vezes? Próximo round é B.")
T("vertigo","t","Exec","A pela rampa","Exec A. Liga, esquerda do bomb e Headshot. Sobe junto.",[
("Primeiro no bomb. Limpe a direita.",[]),
("Smoke na esquerda do bomb.",["smoke-left-site"]),
("Smoke no Headshot.",["smoke-headshot"]),
("Molotov no Short e segure quem vem do elevador.",["molotov-short"]),
("Smoke na Liga e fique no topo da rampa.",["smoke-connector"])],
"Smoke deles no pé da rampa? Espera acabar, não atravessa.")
T("vertigo","t","Exec","B pela escada","Exec B. Duas na Elétrica, molotov no Quad. Flash e sobe.",[
("Primeiro na escada.",[]),
("Smoke na Elétrica direita e molotov no Quad.",["smoke-right-electric","molotov-quad"]),
("Smoke na Elétrica esquerda.",["smoke-left-electric"]),
("Flash na entrada do B, de baixo da escada.",["flash-b-entry"]),
("Smoke no Cruzamento B, da base, e venha por último.",["smoke-b-cross"])],
"Molotov deles na escada? Espera apagar e usa a flash na sequência.")
T("vertigo","t","Split","B: meio + escada","Split B. Dois no meio, três na escada.",[
("Escada: entre no contato do meio.",[]),
("Escada: molotov no Headshot B.",["molotov-headshot-b"]),
("Escada: smoke na Elétrica esquerda.",["smoke-left-electric"]),
("Meio: smoke na base CT e avance.",["smoke-ct-spawn"]),
("Meio: smoke no centro e avance junto.",["smoke-center-mid"])],
"Meio travado? Os dois seguram a rotação e a escada sobe com 3.")
T("vertigo","t","Fake","Fake A, bomba no B","Fake rampa. Duas smokes no A e sobe a escada B.",[
("Mudo embaixo da escada B.",[]),
("Mudo embaixo da escada. Flash na entrada.",["flash-b-entry"]),
("A: smoke no Headshot. Depois corra pro B.",["smoke-headshot"]),
("A: smoke na esquerda do bomb. Fique e faça barulho.",["smoke-left-site"]),
("C4 no B. Smoke no Cruzamento B.",["smoke-b-cross"])],
"Ouviu dois na escada? A C4 volta e entra no A com o Lurker.")
T("vertigo","ct","Padrão","Setup: três no A","Dois rampa, um meio, dois B. Smoke no pé da rampa no começo.",[
("Rampa: brigue com a flash do Trade.",[]),
("Rampa: flash de cima, pra dentro da rampa.",["flash-ramp-top"]),
("A: smoke no pé da rampa.",["smoke-bottom-ramp"]),
("B: molotov no default quando subirem.",["molotov-default-b"]),
("Meio: HE no meio e segure de longe.",["he-mid"])],
"Perdeu a rampa? Smoke no topo e recua pro bomb.")
T("vertigo","ct","Retake","Retake B","Retake B. Smoke na escada, molotov no default e entra junto.",[
("Entre primeiro, pela Elétrica.",[]),("Entre em segundo. Flash no bomb.",["flash-b"]),
("Smoke na escada B.",["smoke-retake-b"]),
("Molotov no default B.",["molotov-default-b"]),
("Segure o meio pra ninguém pegar as costas.",[])],
"Menos de 3 vivos? Guarda a arma.")
T("vertigo","ct","Retake","Retake A","Retake A. Smoke na rampa e entra pelos dois lados.",[
("Entre pela Liga.",[]),("Entre pela Liga, em segundo.",[]),
("Smoke na rampa, de trás do bomb.",["smoke-retake-ramp"]),
("Entre pelo elevador, junto com a Liga.",[]),
("Cubra o topo da rampa, de longe.",[])],
"Menos de 3 vivos? Guarda a arma.")
