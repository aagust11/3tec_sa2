const lever = [
  ['Gronxador de balancí','En un parc, dues persones seuen a costats oposats d’un gronxador de balancí. Volen mantenir la barra horitzontal.','pes de la primera persona','pes de la segona persona','distància de la primera persona al suport central','distància de la segona persona al suport central'],
  ['Carretó de l’hort','Al pati de l’institut, una alumna aixeca les nanses d’un carretó carregat de terra. La roda fa de suport.','força que fan les mans cap amunt','pes de la càrrega','distància de la roda a les mans','distància de la roda al centre de la càrrega'],
  ['Pinces de cuina','A la cuina, una persona estreny una branca d’unes pinces per agafar un tros de menjar. La unió és el punt de gir.','força dels dits','resistència que ofereix el menjar a la punta','distància de la unió als dits','distància de la unió a la punta']
];

const groups = [
  [
    ['Atrezzo del teatre','Al teatre de l’institut, l’equip tècnic aixeca un element del decorat amb un polispast.', 'pes del decorat'],
    ['Motxilles al refugi','En un refugi, fan servir un polispast per pujar una saca amb material fins a l’altell.', 'pes de la saca'],
    ['Material al gimnàs','Al gimnàs, un polispast permet elevar una caixa de material durant el muntatge d’una exhibició.', 'pes de la caixa']
  ],
  [
    ['Una galleda del pou','En un hort, una persona fa girar la maneta d’un torn per pujar una galleda d’aigua. La corda s’enrotlla al tambor.', 'pes de la galleda plena'],
    ['Una xarxa de pesca','Al moll, una pescadora recupera una petita xarxa amb un cabrestant manual.', 'pes de la xarxa carregada'],
    ['Una caixa al taller','En un taller, un torn manual eleva una caixa d’eines mentre la corda s’enrotlla al tambor.', 'pes de la caixa']
  ],
  [
    ['Caixes a la furgoneta','En una mudança, empenyen una caixa per una rampa fins al terra de la furgoneta.', 'pes de la caixa'],
    ['Material a l’escenari','Abans d’un concert, l’equip puja una caixa de material a l’escenari per una rampa.', 'pes de la caixa de material'],
    ['Repartiment a la botiga','Una repartidora empeny un paquet per una rampa curta fins a la plataforma del magatzem.', 'pes del paquet']
  ],
  [
    ['Un graó al magatzem','La porta del magatzem té un graó. Per pujar-hi un paquet, hi posen una rampa i mesuren la base horitzontal i l’alçada.', 'pes del paquet'],
    ['Una caixa al banc de treball','A l’aula de tecnologia munten una rampa de prova per pujar una caixa a una plataforma. Mesuren la base i el desnivell.', 'pes de la caixa'],
    ['Maqueta d’un moll de càrrega','En una maqueta, fan lliscar un bloc per una rampa que representa l’accés a un moll. Han mesurat els dos catets.', 'pes del bloc']
  ],
  [
    ['Un gat de cargol','En una maqueta de taller, una maneta fa girar el cargol d’un gat i eleva una càrrega.', 'força axial que ha de vèncer el gat'],
    ['Un serjant de fusteria','Una alumna gira la maneta del cargol d’un serjant per subjectar dues peces de fusta.', 'força de compressió que fa el serjant'],
    ['Una premsa manual','Al taller, una maneta acciona el cargol d’una premsa que compacta cartró.', 'força axial de compressió']
  ]
];

const applied = ['força amb què s’estira la corda','força aplicada a la maneta','força paral·lela a la rampa','força paral·lela a la rampa','força aplicada a la maneta'];
const labels = {n:'nombre de politges mòbils',r:'radi del tambor',p:'pas de rosca',h:'alçada vertical',x:'base horitzontal'};

export function exerciseScenario(mode, genre, turn) {
  if (mode===0) {
    const [title,intro,F,R,a,b]=lever[genre-1];
    return {title,intro,labels:{F,R,a,b}};
  }
  const [title,intro,R]=groups[mode-1][turn % 3];
  const l=mode===2?'braç de la maneta':mode===5?'braç de la clau o maneta':'llargada inclinada';
  return {title,intro,labels:{...labels,F:applied[mode-1],R,l}};
}
