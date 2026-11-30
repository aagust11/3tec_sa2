import { diagram, leverGenre, wedge } from './diagrams.js';

const problem = (scenario,data,formula,steps,meaning) => ({scenario,data,formula,steps,meaning});

export const compound = problem(
  'Una caixa de 240 N puja per una rampa de 4 m fins a una alçada d’1 m. Un polispast ideal de quatre trams estira la caixa en la direcció de la rampa. Quina força aplica la persona i quanta corda estira?',
  'R = 240 N, L = 4 m, h = 1 m, k = 4. Busquem la força de la persona F i la longitud de corda d.',
  'A la rampa, F<sub>r</sub> = R·h/L. Al polispast, F = F<sub>r</sub>/k i d = k·L.',
  ['F<sub>r</sub> = 240 N · 1 m / 4 m = 60 N.', 'El polispast ha de transmetre aquests 60 N al llarg de la rampa. F = 60 N / 4 = 15 N.', 'd = 4 · 4 m = 16 m.'],
  'El treball ideal es conserva: 15 N · 16 m = 240 J, igual que 240 N · 1 m.'
);

export const compoundSketch = '<ol class="sequence-sketch" aria-label="Esquema de les dues etapes"><li>Persona · F</li><li>Polispast · 4 trams</li><li>Tracció paral·lela a la rampa · F<sub>r</sub></li><li>Caixa · puja 1 m</li></ol>';

export const lessons = [
  {
    id:'energia', title:'Màquines i energia', object:'Una grua que eleva una caixa',
    sketch:()=>'<ol class="sequence-sketch"><li>Electricitat</li><li>Motor i transmissió</li><li>Caixa que puja + energia dissipada</li></ol>',
    theory:'El bastidor suporta el conjunt, el motor transforma energia en moviment, els mecanismes el transmeten i els controls regulen la màquina. A la grua l’energia elèctrica es transforma en moviment i augmenta l’energia potencial de la caixa. Una pila transforma energia química en elèctrica, una placa fotovoltaica transforma llum en electricitat i un altaveu transforma electricitat en so.',
    key:'El pes és R = m·g (g ≈ 9,81 N/kg). Si la força va en la direcció del moviment, W = F·d, en joules. La potència mitjana és P = W/t, en watts. El rendiment és η = 100·W<sub>útil</sub>/W<sub>consumit</sub>, o el quocient de potències mitjanes del mateix interval. Abans de substituir, converteix kg, m i s segons correspongui.',
    check:['Si aixeques la mateixa caixa a la mateixa alçada en la meitat de temps, què canvia?', 'El treball útil es manté i la potència útil mitjana es duplica.'],
    lab:'#lab/politja',
    problems:[
      problem('Una grua eleva una caixa de 300 N a 2 m en 15 s. Consumeix 50 W de mitjana. Calcula el treball útil, la potència útil i el rendiment.', 'R = 300 N, h = 2 m, t = 15 s i P<sub>consumida</sub> = 50 W. Busquem W<sub>útil</sub>, P<sub>útil</sub> i η.', 'W<sub>útil</sub> = R·h, P<sub>útil</sub> = W<sub>útil</sub>/t i η = 100·P<sub>útil</sub>/P<sub>consumida</sub>.', ['W<sub>útil</sub> = 300 N · 2 m = 600 J.', 'P<sub>útil</sub> = 600 J / 15 s = 40 W.', 'η = 100 · 40 W / 50 W = 80%.'], 'De cada 100 J consumits, 80 J eleven la caixa. La diferència de potències és 10 W.'),
      problem('Un elevador fa 480 J de treball útil amb una potència útil de 40 W. Quant triga?', 'W<sub>útil</sub> = 480 J, P<sub>útil</sub> = 40 W. Busquem t.', 'P<sub>útil</sub> = W<sub>útil</sub>/t → t = W<sub>útil</sub>/P<sub>útil</sub>.', ['t = 480 J / 40 W = 12 s.'], 'Cada segon aporta 40 J útils, de manera que necessita 12 s.'),
      problem('Un cabrestant consumeix 900 J mentre eleva una càrrega de 120 N una alçada de 6 m. Quina part percentual de l’energia consumida aprofita?', 'W<sub>consumit</sub> = 900 J, R = 120 N i h = 6 m. Busquem η.', 'W<sub>útil</sub> = R·h i η = 100·W<sub>útil</sub>/W<sub>consumit</sub>.', ['W<sub>útil</sub> = 120 N · 6 m = 720 J.', 'η = 100 · 720 J / 900 J = 80%.'], 'Els 180 J restants es dissipen o van a altres formes d’energia que no eleven la càrrega.')
    ]
  },
  {
    id:'palanca', title:'Palanca', object:'Unes tisores, un carretó i unes pinces',
    sketch:()=>leverGenre(1),
    theory:'Una barra gira al voltant d’un fulcre. A les tisores, el fulcre és entre la força i la càrrega (primer gènere). Al carretó, la càrrega és entre l’eix de la roda i les mans (segon). A les pinces de depilar, la mà aplica la força entre la unió i la punta (tercer).',
    key:'En equilibri, F·d<sub>F</sub> = R·d<sub>R</sub>. Si les forces són perpendiculars a la barra, els braços es mesuren al llarg de la barra des del fulcre. L’avantatge mecànic i = R/F. Una palanca de tercer gènere pot donar més recorregut a la punta a canvi d’aplicar més força.',
    check:['Què queda al mig en un carretó?', 'La càrrega. L’eix de la roda és el fulcre.'],
    lab:'#lab/palanca',
    problems:[
      problem('En una palanca de primer gènere hi ha 120 N a 20 cm del fulcre. A l’altre costat, a 60 cm, quina força equilibra la càrrega?', 'R = 120 N, d<sub>R</sub> = 20 cm i d<sub>F</sub> = 60 cm. Busquem F.', 'F·d<sub>F</sub> = R·d<sub>R</sub> → F = R·d<sub>R</sub>/d<sub>F</sub>.', ['Fem servir cm en tots dos braços.', 'F = 120 N · 20 cm / 60 cm = 40 N.'], 'El braç de la mà és triple i la força és una tercera part de la càrrega.'),
      problem('Un carretó porta una càrrega de 180 N a 25 cm de l’eix. On hauries d’aplicar 60 N per equilibrar-lo?', 'R = 180 N, d<sub>R</sub> = 25 cm i F = 60 N. Busquem d<sub>F</sub>.', 'F·d<sub>F</sub> = R·d<sub>R</sub> → d<sub>F</sub> = R·d<sub>R</sub>/F.', ['d<sub>F</sub> = 180 N · 25 cm / 60 N = 75 cm.'], 'El braç de la mà ha de ser tres vegades més llarg que el de la càrrega.'),
      problem('En unes pinces, la mà pressiona a 3 cm de la unió. La punta és a 9 cm i el material hi oposa 8 N. Quina força ha de fer la mà?', 'R = 8 N, d<sub>R</sub> = 9 cm i d<sub>F</sub> = 3 cm. Busquem F.', 'F = R·d<sub>R</sub>/d<sub>F</sub>.', ['F = 8 N · 9 cm / 3 cm = 24 N.'], 'La mà aplica més força que la resistència, mentre que la punta té més recorregut.')
    ]
  },
  {
    id:'roda', title:'Roda i eix', object:'El torn d’un pou i les politges d’una grua',
    sketch:()=>diagram('torn',{L:40,r:10})+diagram('polispast',{n:2,highlight:true}),
    theory:'En un torn, maneta i tambor giren junts. En una politja, la roda guia una corda. Una fixa canvia la direcció de tracció. Una mòbil de dos trams redueix a la meitat la força ideal. En un polispast, segueix la corda des de l’ancoratge fins a la mà i compta els trams que estiren del bloc mòbil.',
    key:'Al torn, F·L = R·r i el tambor recull 2πr per volta. A les politges ideals, F = R/k i d = k·h, on k compta trams de suport. En el polispast amb l’ancoratge superior que simulem, n politges mòbils donen k = 2n.',
    check:['Què canvia si dobles el radi del tambor i mantens la maneta?', 'Doblen la força necessària i la corda recollida per volta.'],
    lab:'#lab/politja',
    problems:[
      problem('Un polispast de quatre trams eleva 240 N una alçada de 2 m. Calcula la força i la corda estirada.', 'R = 240 N, k = 4 i h = 2 m. Busquem F i d.', 'F = R/k i d = k·h.', ['F = 240 N / 4 = 60 N.', 'd = 4 · 2 m = 8 m.'], 'Es fa una quarta part de la força a canvi d’estirar quatre vegades la distància.'),
      problem('La maneta d’un torn fa 40 cm. Amb 25 N s’aixeca una càrrega de 100 N. Quin radi té el tambor?', 'L = 40 cm, F = 25 N i R = 100 N. Busquem r.', 'F·L = R·r → r = F·L/R.', ['r = 25 N · 40 cm / 100 N = 10 cm.'], 'Una volta recull aproximadament 62,83 cm de corda.'),
      problem('Vols elevar 180 N una alçada de 2 m. Tens una força màxima de 50 N i pots estirar 9 m de corda. Pots escollir una fixa, una mòbil de dos trams o un polispast de quatre trams. Quin tries?', 'R = 180 N, h = 2 m, F màxima = 50 N i d màxima = 9 m. Comparem k = 1, 2 i 4.', 'F = R/k i d = k·h.', ['Fixa: 180 N i 2 m.', 'Mòbil: 90 N i 4 m.', 'Polispast: 45 N i 8 m.'], 'El polispast de quatre trams compleix els dos límits.')
    ]
  },
  {
    id:'pla', title:'Pla inclinat', object:'Una rampa de càrrega, un cargol i un cisell',
    sketch:()=>diagram('rampa',{L:4,h:1})+diagram('cargol',{r:40,p:2})+wedge(20),
    theory:'Per una rampa, la càrrega recorre el pendent per guanyar alçada. Al cargol, el pendent està enrotllat al voltant d’un eix. En una rosca d’una entrada, cada volta fa avançar una distància axial igual al pas. Una falca, com la punta d’un cisell, avança i empeny el material cap als costats.',
    key:'A la rampa ideal, F·L = R·h, amb L inclinada i h vertical. Al cargol ideal, F·2πr = R·p. El radi r és el braç de la clau o maneta i p és l’avanç per volta. A la falca compararem angles i direccions qualitativament.',
    check:['Si redueixes a la meitat el pas d’un cargol ideal, què passa amb la força i les voltes per al mateix avanç?', 'La força es redueix a la meitat i calen el doble de voltes.'],
    lab:'#lab/rampa',
    problems:[
      problem('Una caixa de 180 N puja 1 m per una rampa de 3 m. Quina força ideal cal aplicar paral·lela a la rampa?', 'R = 180 N, h = 1 m i L = 3 m. Busquem F.', 'F·L = R·h → F = R·h/L.', ['F = 180 N · 1 m / 3 m = 60 N.'], 'El recorregut triplica l’alçada i l’esforç és un terç del pes.'),
      problem('Una clau amb un braç de 40 mm aplica 2π N a un cargol que venç una càrrega axial de 400 N. Quin pas té el cargol ideal?', 'r = 40 mm, F = 2π N i R = 400 N. Busquem p.', 'F·2πr = R·p → p = F·2πr/R.', ['La mà recorre 2π · 40 mm ≈ 251,33 mm en una volta.', 'p = (2π N · 2π · 40 mm) / 400 N ≈ 3,95 mm.'], 'El cargol avança aproximadament 3,95 mm per volta.'),
      problem('Només pots empènyer amb 75 N. Vols elevar una caixa de 300 N fins a 1,5 m. Quina rampa ideal et cal com a mínim?', 'F màxima = 75 N, R = 300 N, h = 1,5 m. Busquem L mínima.', 'F·L = R·h → L = R·h/F.', ['L = 300 N · 1,5 m / 75 N = 6 m.'], 'Per una rampa de menys de 6 m et caldria més força.')
    ]
  }
];

const problemSketches = {
  energia: [
    () => '<ol class="sequence-sketch"><li>Motor · 50 W</li><li>Càrrega · 300 N</li><li>Elevació · 2 m en 15 s</li></ol>',
    () => '<ol class="sequence-sketch"><li>Potència útil · 40 W</li><li>Temps · ?</li><li>Treball útil · 480 J</li></ol>',
    () => '<ol class="sequence-sketch"><li>Entrada · 900 J</li><li>Càrrega · 120 N</li><li>Alçada · 6 m</li></ol>'
  ],
  palanca: [()=>leverGenre(1),()=>leverGenre(2),()=>leverGenre(3)],
  roda: [()=>diagram('polispast',{n:2,highlight:true}),()=>diagram('torn',{L:40,r:10}),()=>diagram('politja',{k:1})+diagram('politja',{k:2})+diagram('polispast',{n:2})],
  pla: [()=>diagram('rampa',{L:3,h:1}),()=>diagram('cargol',{r:40,p:3}),()=>diagram('rampa',{L:6,h:1.5})]
};

export function problemSketch(lesson, index) {
  return `<div class="lesson-sketch">${problemSketches[lesson.id][index]()}</div>`;
}
