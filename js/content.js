export const momentor = 'https://aagust11.github.io/dev_maquines_simples/';
export const rube = 'https://mfeu-edu.github.io/simulador-maquines-simples/';

export const labs = [
  {
    id: 'palanca', icon: '⚖', title: 'Palanca', question: 'On posaries la mà per aixecar la mateixa càrrega amb menys força?',
    idea: 'El fulcre és el punt de gir. Els braços es mesuren des del fulcre fins al punt on actua cada força en aquesta palanca amb forces perpendiculars a la barra.',
    formula: 'F · d<sub>F</sub> = R · d<sub>R</sub>', result: 'Força aplicada',
    controls: [['R', 'Càrrega R', 20, 240, 10, 120, 'N'], ['a', 'Braç de la força dF', 10, 100, 10, 30, 'cm'], ['b', 'Braç de la càrrega dR', 10, 60, 10, 30, 'cm']],
    calculate: ({R, a, b}) => R * b / a,
    fixed: 'Mantén R = 120 N i d<sub>R</sub> = 30 cm. Canvia només d<sub>F</sub>.',
    trials: ['dF = 30 cm', 'dF = 60 cm', 'dF = 90 cm'],
    reflect: 'Què passa amb F quan dupliques d<sub>F</sub>? Quin element és al mig en aquest esquema? Investiga com canviaria l’ordre dels elements en unes pinces i en un carretó.',
    check: 'Has d’obtenir 120 N, 60 N i 40 N. En l’esquema el fulcre és al mig. En el carretó, la càrrega és al mig. En unes pinces de depilar, la força aplicada queda al mig.',
    extension: 'A Momentor, compara els tres gèneres de palanca. Anota en quin hi ha el fulcre, la càrrega o la força aplicada entre els altres dos elements.'
  },
  {
    id: 'politja', icon: '○', title: 'Politja fixa i mòbil', question: 'Què canvia quan la politja es mou amb la càrrega?',
    idea: 'Una politja fixa canvia la direcció de tracció. Una mòbil sostinguda per dos trams de corda reparteix el pes entre tots dos.',
    formula: 'F = R; d<sub>1</sub> = d<sub>2</sub>', result: 'Força de tracció',
    controls: [['R', 'Càrrega R', 20, 240, 10, 120, 'N'], ['k', 'Muntatge', [['1', 'Politja fixa'], ['2', 'Politja mòbil']], 1], ['h', 'Alçada de la càrrega d₂', 1, 5, 1, 1, 'm']],
    calculate: ({R, k}) => R / k,
    extra: ({k,h}) => ['Corda que cal estirar', k * h, 'm'],
    fixed: 'Fixa R = 120 N. Compara primer els muntatges a la mateixa alçada. Després dobla l’alçada amb el muntatge mòbil.',
    trials: ['Fixa · 1 m', 'Mòbil · 1 m', 'Mòbil · 2 m'],
    reflect: 'Compara la força i la corda estirada. En quin muntatge pots estirar cap avall? Què canvia si hi afegeixes una politja fixa com a desviament?',
    check: 'Els parells força i corda són 120 N i 1 m, 60 N i 2 m, i 60 N i 4 m. Una politja fixa de desviament canvia la direcció sense afegir un tram de suport.',
    extension: 'A Momentor, obre o munta una politja fixa i una mòbil. Identifica els trams de corda que sostenen el bloc mòbil.'
  },
  {
    id: 'polispast', icon: '⛓', title: 'Polispast', question: 'Quanta corda necessites per guanyar força?',
    idea: 'Cada tram vertical que sosté el bloc mòbil aporta una tensió. En aquest muntatge amb l’extrem de corda fixat al suport superior, n politges mòbils donen 2n trams de suport.',
    formula: 'F · 2 · n = R; d<sub>1</sub> = d<sub>2</sub> · 2 · n; i = 2 · n', result: 'Força de tracció',
    controls: [['R', 'Càrrega R', 60, 360, 30, 240, 'N'], ['n', 'Politges mòbils n', 1, 4, 1, 1, ''], ['h', 'Alçada de la càrrega d₂', 1, 5, 1, 2, 'm']],
    calculate: ({R, n}) => R / (2*n),
    extra: ({n,h}) => ['Corda que cal estirar', 2*n*h, 'm'],
    fixed: 'Mantén R = 240 N i una alçada de 2 m. Canvia el nombre de politges mòbils.',
    trials: ['1 politja mòbil', '2 politges mòbils', '3 politges mòbils'],
    reflect: 'Multiplica F per la longitud de corda en cada prova. Què observes? Quin muntatge tries amb un límit de 70 N i només 9 m de corda disponible per estirar?',
    check: 'Obtindràs 120 N i 4 m, 60 N i 8 m, i 40 N i 12 m. El treball ideal és 480 J cada vegada. Amb els dos límits, tria el muntatge de dues politges mòbils.',
    extension: 'A Momentor, analitza un polispast i compta els trams que sostenen la càrrega. Compara el recompte amb 2n i fixa’t en el recorregut de la corda.'
  },
  {
    id: 'torn', icon: '⟳', title: 'Torn i maneta', question: 'Una maneta més llarga sempre és la millor opció?',
    idea: 'Un torn enrotlla una corda en un tambor. El braç de la maneta ℓ és la distància de l’eix al punt on hi apliquem la força tangencial.',
    formula: 'F · ℓ = R · r', result: 'Força a la maneta',
    controls: [['R', 'Càrrega R', 20, 240, 10, 120, 'N'], ['L', 'Braç de la maneta ℓ', 10, 60, 5, 20, 'cm'], ['r', 'Radi del tambor r', 5, 20, 5, 10, 'cm']],
    calculate: ({R,L,r}) => R*r/L,
    extra: ({r}) => ['Corda recollida per volta', 2*Math.PI*r, 'cm'],
    fixed: 'Mantén R = 120 N i un radi de tambor de 10 cm. Modifica el braç de la maneta.',
    trials: ['ℓ = 20 cm', 'ℓ = 30 cm', 'ℓ = 40 cm'],
    reflect: 'Amb quina maneta et cal menys força? Canvia la corda recollida en una volta? Què passaria si augmentessis el radi del tambor?',
    check: 'Obtindràs 60, 40 i 30 N. Es recullen uns 62,83 cm per volta en tots els casos. Un tambor més gros recull més corda per volta i exigeix més força amb la mateixa maneta.',
    extension: 'A Momentor, reprodueix un dels casos i comprova quins radis corresponen al braç de la força i al de la càrrega.'
  },
  {
    id: 'rampa', icon: '◿', title: 'Pla inclinat', question: 'Quina rampa et permet moure una caixa si tens poc espai?',
    idea: 'En una rampa ideal empenys paral·lelament al pendent. L és la longitud inclinada i h l’alçada vertical.',
    formula: 'F · ℓ = R · h', result: 'Força paral·lela al pendent',
    controls: [['R', 'Càrrega R', 30, 300, 30, 180, 'N'], ['L', 'Longitud de la rampa ℓ', 2, 10, 1, 2, 'm'], ['h', 'Alçada h', .5, 1.5, .5, 1, 'm']],
    calculate: ({R,L,h}) => R*h/L,
    extra: ({R,h}) => ['Treball ideal', R*h, 'J'],
    fixed: 'Mantén R = 180 N i h = 1 m. Prova tres longituds.',
    trials: ['ℓ = 2 m', 'ℓ = 3 m', 'ℓ = 6 m'],
    reflect: 'Quina rampa triaries amb una força màxima de 70 N i una longitud disponible de 4 m? Què podria canviar si la superfície és rugosa?',
    check: 'Obtindràs 90, 60 i 30 N, amb 180 J cada vegada. La rampa de 3 m compleix els límits. El fregament fa augmentar la força necessària.'
  },
  {
    id: 'cargol', icon: '◎', title: 'Cargol', question: 'Què guanyes i què perds si el cargol avança menys a cada volta?',
    idea: 'La rosca actua com un pla inclinat enrotllat. En un cargol d’una entrada, el pas p és l’avanç axial per volta. Amb una maneta de braç ℓ, la mà recorre 2πℓ per volta.',
    formula: 'F · 2πℓ = R · p', result: 'Força tangencial ideal',
    controls: [['R', 'Càrrega axial R', 100, 600, 100, 300, 'N'], ['r', 'Braç de la maneta ℓ', 20, 100, 10, 40, 'mm'], ['p', 'Pas de rosca p', 1, 6, 1, 2, 'mm']],
    calculate: ({R,r,p}) => R*p/(2*Math.PI*r),
    extra: ({p}) => ['Voltes per avançar 12 mm', 12/p, 'voltes'],
    fixed: 'Mantén R = 300 N i r = 40 mm. Calcula F abans de canviar el pas.',
    trials: ['p = 1 mm', 'p = 2 mm', 'p = 4 mm'],
    reflect: 'Quin pas permet fer menys força? Quantes voltes addicionals exigeix respecte al pas de 4 mm? Per què un cargol real pot donar valors tan diferents?',
    check: 'Obtindràs aproximadament 1,19, 2,39 i 4,77 N, amb 12, 6 i 3 voltes. Amb el pas més fi fas 9 voltes addicionals. El fregament de la rosca queda fora del model ideal.'
  }
];

export const sessions = [
  ['Màquines, energia i treball', '10 min de diagnosi, 15 min per analitzar una grua i 25 min de problemes de treball, potència i rendiment.', '#tema/energia'],
  ['Palanca', '15 min per comparar els tres gèneres i resoldre un exemple. Dedica 20 min al simulador i 15 min a contrastar-lo amb un regle i càrregues petites.', '#tema/palanca'],
  ['Roda i eix', '15 min de teoria i exemple. Dedica 20 min a identificar els trams de les politges i dels polispasts, i 15 min a mesurar què canvia quan ajustes la maneta o el tambor del torn.', '#tema/roda'],
  ['Pla inclinat', '20 min per resoldre el problema de rampa, 20 min per comparar el pas i la maneta del cargol i 10 min per justificar la diferència entre les dues falques.', '#tema/pla'],
  ['Pràctica de fórmules', '20 min de problemes amb dades originals, 20 min amb les variants i 10 min per revisar un error de plantejament o d’unitats.', '#formules'],
  ['Màquines compostes', '20 min per resoldre el muntatge de rampa i polispast, 15 min per calcular un canvi en el nombre de trams i 15 min per esbossar el repte.', '#compostes'],
  ['Disseny del repte', 'En parelles, dediqueu 10 min a concretar la tasca, 30 min a construir i 10 min a guardar l’enllaç i documentar un problema.', '#repte'],
  ['Proves, presentació i comprovació individual', '20 min per comparar l’abans i el després, 15 min per mostrar el disseny i 15 min per completar la comprovació individual.', '#individual']
];

export const exercises = [
  ['Treball', 'Estires una caixa 3 m amb una força constant de 40 N en la direcció del moviment.', 'W = 40 × □ = □', [['Distància','m',3], ['Treball','J',120]], 'Multiplica la força per la distància en la seva direcció.'],
  ['Potència', 'Una màquina fa 600 J de treball en 20 s.', 'P = □ ÷ 20 = □', [['Treball','J',600], ['Potència','W',30]], 'La potència mesura el treball fet per segon.'],
  ['Rendiment', 'Un muntatge consumeix 300 J i eleva una càrrega de 120 N una alçada de 2 m.', 'W<sub>u</sub> = 120 × 2 = □; η = W<sub>u</sub> / 300 × 100 = □', [['Treball útil','J',240], ['Rendiment','%',80]], 'Divideix el treball útil pel consumit i multiplica per 100.'],
  ['Palanca', 'La càrrega és de 120 N a 15 cm del fulcre. Pots aplicar 30 N. Troba el braç de la força.', '30 × □ = 120 × 15; i = 120 / 30 = □', [['Braç de la força','cm',60], ['Avantatge mecànic','sense unitats',4]], 'Aïlla el braç de la força i mantén els dos braços en cm.'],
  ['Politja fixa', 'Una politja fixa aixeca una càrrega de 90 N una alçada de 2 m.', 'F = R = □; d<sub>1</sub> = d<sub>2</sub> = □', [['Força','N',90], ['Corda estirada','m',2]], 'Hi ha un tram que sosté la càrrega.'],
  ['Polispast', 'Un muntatge amb dues politges mòbils, dos trams de suport per politja mòbil i una càrrega de 240 N.', '2 · n = 2 × 2 = □; F = 240 / (2 · 2) = □', [['Trams','trams',4], ['Força','N',60]], 'Compta els trams que estiren del bloc mòbil cap amunt.'],
  ['Torn', 'Una força de 35 N aplicada a una maneta de 20 cm aixeca una càrrega de 140 N.', '35 × 20 = 140 × □', [['Radi del tambor','cm',5]], 'Divideix el moment aplicat per la càrrega.'],
  ['Pla inclinat', 'Una càrrega de 180 N puja 1 m per una rampa amb una força de 60 N.', '60 × □ = 180 × 1', [['Longitud de la rampa','m',3]], 'Aïlla la longitud inclinada.'],
  ['Cargol', 'Una maneta de 40 mm fa girar un cargol de pas 2 mm amb una càrrega axial de 300 N.', 'F = (300 × 2) / (2π × 40) = □; 12 / 2 = □', [['Força','N',2.39], ['Voltes per avançar 12 mm','voltes',6]], 'Usa les mateixes unitats per al pas i el braç de la maneta. Arrodoneix la força a dos decimals.']
];

export const solutions = [
  {
    data: 'Força constant F = 40 N, desplaçament d = 3 m i força en la direcció del moviment. Busquem el treball W.',
    formula: 'W = F · d',
    steps: ['La distància ja està expressada en metres: d = 3 m.', 'W = 40 N · 3 m = 120 N·m = 120 J.']
  },
  {
    data: 'Treball W = 600 J i temps t = 20 s. Busquem la potència mitjana P.',
    formula: 'P = W / t',
    steps: ['Substituïm el treball i el temps: P = 600 J / 20 s.', 'P = 30 J/s = 30 W.']
  },
  {
    data: 'Treball consumit W<sub>c</sub> = 300 J, pes de la càrrega de 120 N, força d’elevació F = 120 N i distància vertical d = 2 m. Busquem el treball útil i el rendiment.',
    formula: 'W = F · d; W<sub>u</sub> = F · d; η = (W<sub>u</sub> / W<sub>c</sub>) · 100',
    steps: ['W<sub>u</sub> = 120 N · 2 m = 240 J.', 'η = (240 J / 300 J) · 100 = 80%.']
  },
  {
    data: 'Càrrega R = 120 N, braç de la càrrega d<sub>R</sub> = 15 cm i força aplicada F = 30 N. Busquem el braç d<sub>F</sub> i l’avantatge mecànic i.',
    formula: 'F · d<sub>F</sub> = R · d<sub>R</sub>; d<sub>F</sub> = (R · d<sub>R</sub>) / F; i = R / F',
    steps: ['d<sub>F</sub> = (120 N · 15 cm) / 30 N = 60 cm.', 'Comprovem l’equilibri: 30 N · 60 cm = 120 N · 15 cm = 1.800 N·cm.', 'i = 120 N / 30 N = 4, sense unitats.']
  },
  {
    data: 'Politja fixa, càrrega R = 90 N i alçada d<sub>2</sub> = 2 m. Busquem la força i la corda estirada d<sub>1</sub>.',
    formula: 'F = R; d<sub>1</sub> = d<sub>2</sub>',
    steps: ['F = R = 90 N.', 'd<sub>1</sub> = d<sub>2</sub> = 2 m.']
  },
  {
    data: 'Càrrega R = 240 N, dues politges mòbils (n = 2) i dos trams de suport per politja mòbil. Busquem el nombre total de trams (2n) i la força F.',
    formula: 'F · 2 · n = R; F = R / (2 · n)',
    steps: ['2 · n = 2 · 2 = 4 trams de suport.', 'F = 240 N / 4 = 60 N. Cada tram suporta una quarta part de la càrrega.']
  },
  {
    data: 'Força a la maneta F = 35 N, braç de la maneta ℓ = 20 cm i càrrega R = 140 N. Busquem el radi del tambor r.',
    formula: 'F · ℓ = R · r; r = (F · ℓ) / R',
    steps: ['El moment a la maneta és 35 N · 20 cm = 700 N·cm.', 'r = 700 N·cm / 140 N = 5 cm.']
  },
  {
    data: 'Càrrega R = 180 N, alçada vertical h = 1 m i força paral·lela a la rampa F = 60 N. Busquem la longitud inclinada ℓ.',
    formula: 'F · ℓ = R · h; ℓ = (R · h) / F',
    steps: ['El treball útil és 180 N · 1 m = 180 J.', 'ℓ = (180 N · 1 m) / 60 N = 3 m.']
  },
  {
    data: 'Càrrega axial R = 300 N, braç de la maneta ℓ = 40 mm, avanç per volta p = 2 mm i avanç total de 12 mm.',
    formula: 'F · 2πℓ = R · p; F = (R · p) / (2πℓ); voltes = avanç total / p',
    steps: ['En una volta la mà recorre 2π · 40 mm ≈ 251,33 mm.', 'F = (300 N · 2 mm) / (2π · 40 mm) ≈ 2,39 N.', 'Per avançar 12 mm calen 12 mm / (2 mm per volta) = 6 voltes.']
  }
];

// Each comparison changes one control relative to the indicated reference.
export const investigations = {
  palanca: [
    ['A', 'Referència', {}], ['B', 'Duplica el braç de la força', {a:60}],
    ['C', 'Triplica el braç de la força', {a:90}], ['D', 'Duplica el braç de la càrrega', {b:60}],
    ['E', 'Redueix la càrrega a la meitat', {R:60}]
  ],
  politja: [
    ['A', 'Fixa a 1 m', {}], ['B', 'Mòbil a 1 m', {k:2}],
    ['C', 'Mòbil a 2 m · compara amb B', {k:2,h:2}],
    ['D', 'Mòbil amb més càrrega · compara amb B', {k:2,R:180}]
  ],
  polispast: [
    ['A', 'Una politja mòbil', {}], ['B', 'Dues politges mòbils', {n:2}],
    ['C', 'Tres politges mòbils', {n:3}],
    ['D', 'Dues politges amb més càrrega · compara amb B', {n:2,R:360}],
    ['E', 'Dues politges a més alçada · compara amb B', {n:2,h:3}]
  ],
  torn: [
    ['A', 'Referència', {}], ['B', 'Allarga la maneta', {L:30}], ['C', 'Duplica la maneta', {L:40}],
    ['D', 'Duplica el radi del tambor', {r:20}], ['E', 'Augmenta la càrrega', {R:180}]
  ],
  rampa: [
    ['A', 'Rampa de referència', {}], ['B', 'Rampa de 3 m', {L:3}], ['C', 'Rampa de 6 m', {L:6}],
    ['D', 'Augmenta l’alçada de la rampa', {h:1.5}], ['E', 'Augmenta la càrrega', {R:240}]
  ],
  cargol: [
    ['A', 'Pas de referència', {}], ['B', 'Redueix el pas a la meitat', {p:1}], ['C', 'Duplica el pas', {p:4}],
    ['D', 'Duplica el braç de la maneta', {r:80}], ['E', 'Augmenta la càrrega axial', {R:600}]
  ]
};

export const comparisons = {
  palanca: 'Compara A amb D i amb E. Duplica primer d<sub>R</sub> i després redueix R a la meitat. Com es reflecteix cada canvi en el resultat?',
  politja: 'Compara B amb D a la mateixa alçada. Explica per què canvia la força i la longitud de corda es manté.',
  polispast: 'Compara B amb D i amb E. Quin canvi afecta la força de tracció? Quin afecta la llargada de corda estirada?',
  torn: 'Compara A amb D i amb E. Quin canvi afecta tant la força com la corda recollida per volta? Què faries si volguessis recollir més corda per volta sense augmentar la força?',
  rampa: 'Compara A amb D i amb E. Explica com canvien la força i el treball ideal quan s’incrementen l’alçada o la càrrega.',
  cargol: 'Compara A amb D i amb E. Quin canvi redueix la força sense alterar el nombre de voltes? Justifica-ho amb les dades.'
};
