import { vary } from './variants';
import {
  InclinedChallenge,
  LeverChallenge,
  LeverClass,
  LeverObjectItem,
  PulleyChallenge,
  WinchChallenge,
} from '../types/machines';

export const LEVER_CHALLENGES: LeverChallenge[] = vary<LeverChallenge>([
  {
    id: 'lever-1',
    kind: 'standard',
    title: 'El balancí del pati (1r gènere)',
    description:
      'Equilibra una càrrega de 300 N situant el fulcre al mig (1r gènere) i fent una força aplicada màxima de 150 N.',
    hint: 'En una palanca de 1r gènere, el fulcre està entre R i F. Per reduir F a la meitat, el braç de força aplicada (dF) ha de ser el doble que el de resistència (dR).',
    requiredClass: 1,
    resistanceForce: 300,
    maxEffortForce: 150,
    initialFulcrum: 3.0,
    initialResistancePos: 1.5,
    initialEffortPos: 4.5,
    initialEffortForce: 100,
    initialEffortDirection: 'down',
    starThresholds: {
      threeStarsMaxEffort: 110,
      twoStarsMaxEffort: 140,
    },
  },
  {
    id: 'lever-2',
    kind: 'standard',
    title: 'El carretó d’obra (2n gènere)',
    description:
      'Construeix una palanca de 2n gènere (resistència entre fulcre i força aplicada) per equilibrar 400 N sense superar 140 N.',
    hint: 'Col·loca el fulcre a un extrem, la resistència (R) prop del fulcre i estira la força aplicada (F) cap amunt a l’altre extrem!',
    requiredClass: 2,
    resistanceForce: 400,
    maxEffortForce: 140,
    initialFulcrum: 0.6,
    initialResistancePos: 2.8,
    initialEffortPos: 5.2,
    initialEffortForce: 90,
    initialEffortDirection: 'up',
    starThresholds: {
      threeStarsMaxEffort: 95,
      twoStarsMaxEffort: 125,
    },
  },
  {
    id: 'lever-3',
    kind: 'standard',
    title: 'Pinces de precisió (3r gènere)',
    description:
      'Configura una palanca de 3r gènere (la força aplicada al mig!) que sostingui una resistència de 90 N aplicant com a màxim 240 N.',
    hint: 'En el 3r gènere sempre cal més força que resistència (AM < 1), perquè guanyem precisió i recorregut. Apropa F a R perquè dF sigui el màxim de gran possible.',
    requiredClass: 3,
    resistanceForce: 90,
    maxEffortForce: 240,
    initialFulcrum: 0.6,
    initialResistancePos: 5.4,
    initialEffortPos: 2.0,
    initialEffortForce: 150,
    initialEffortDirection: 'up',
    starThresholds: {
      threeStarsMaxEffort: 140,
      twoStarsMaxEffort: 200,
    },
  },
  {
    id: 'lever-4',
    kind: 'limit',
    title: 'Valor límit: Aixecar el roc gegant',
    description:
      'La palanca té les distàncies fixades: dR = 0,8 m i dF = 4,0 m. Troba la força aplicada límit mínima (amb el marge de la comprovació) a partir de la qual la palanca venç els 600 N!',
    hint: 'Calcula o prova per assaig-error: dR = 0,8 m i dF = 4,0 m. A partir de quina F exacta es compleix F · dF ≥ R · dR?',
    requiredClass: 1,
    resistanceForce: 600,
    maxEffortForce: 600,
    lockPositions: true,
    limitToleranceRatio: 0.08,
    initialFulcrum: 1.4,
    initialResistancePos: 0.6,
    initialEffortPos: 5.4,
    initialEffortForce: 70,
    initialEffortDirection: 'down',
    starThresholds: {
      threeStarsMaxEffort: 125,
      twoStarsMaxEffort: 135,
    },
  },
  {
    id: 'lever-5',
    kind: 'limit',
    title: 'Valor límit: El trencanous exacte',
    description:
      'Palanca de 2n gènere amb distàncies fixades: dR = 1,2 m i dF = 4,8 m. La nou resisteix 480 N. Troba la força mínima exacta (amb el marge de la comprovació) per aixecar-la!',
    hint: 'dR = 1,2 m i dF = 4,8 m (AM = 4). Prova forces creixents fins veure en quin valor exacte la barra comença a girar cap amunt.',
    requiredClass: 2,
    resistanceForce: 480,
    maxEffortForce: 480,
    lockPositions: true,
    limitToleranceRatio: 0.08,
    initialFulcrum: 0.5,
    initialResistancePos: 1.7,
    initialEffortPos: 5.3,
    initialEffortForce: 80,
    initialEffortDirection: 'up',
    starThresholds: {
      threeStarsMaxEffort: 125,
      twoStarsMaxEffort: 135,
    },
  },
  {
    id: 'lever-6',
    kind: 'standard',
    title: 'Avantatge mecànic extrem (6:1)',
    description:
      'Mou el fulcre, la càrrega i la força aplicada lliurement per aixecar 540 N amb només 90 N com a màxim.',
    hint: 'Necessites que dF sigui com a mínim 6 vegades més gran que dR (ex.: dR = 0,7 m i dF = 4,5 m).',
    resistanceForce: 540,
    maxEffortForce: 90,
    initialFulcrum: 3.0,
    initialResistancePos: 0.8,
    initialEffortPos: 4.8,
    initialEffortForce: 85,
    initialEffortDirection: 'down',
    starThresholds: {
      threeStarsMaxEffort: 75,
      twoStarsMaxEffort: 88,
    },
  },
], 'resistanceForce', {
  // Steps preserve an exact 5 N force setting with arm ratios 2, 4, 1/2, 5, 4 and 6.
  'lever-1':10, 'lever-2':20, 'lever-3':10, 'lever-4':25, 'lever-5':20, 'lever-6':30,
}, 'Compara els moments de les dues forces respecte del fulcre. Si el repte té un màxim, comprova també el límit de força.');

export const INCLINED_CHALLENGES: InclinedChallenge[] = vary<InclinedChallenge>([
  {
    id: 'incline-1',
    kind: 'standard',
    title: 'La rampa del camió',
    description:
      'Puja una caixa de 40 kg (392 N) fins a 2,0 m sobre fusta polida sense superar els 220 N de força de tracció.',
    hint: 'Redueix l’angle de la rampa per baixar F∥, i ajusta la força de tracció (F) perquè superi F∥ + Ff.',
    massKg: 40,
    targetHeight: 2.0,
    maxEffortForce: 220,
    lockedMaterial: 'fusta',
    initialMaterial: 'fusta',
    initialAngleDeg: 36,
    initialPullForce: 150,
    starThresholds: {
      threeStarsMaxForce: 170,
      twoStarsMaxForce: 205,
    },
  },
  {
    id: 'incline-2',
    kind: 'limit',
    title: 'Valor límit: Força mínima sobre gel',
    description:
      'Angle fixat a 24° sobre gel (μ = 0,05) amb una caixa de 50 kg. Troba a partir de quina força mínima (marge de 14 N per sobre del mínim) comença a pujar fins dalt!',
    hint: 'Prova d’estirar amb diferents forces: si poses massa poca força la caixa rellisca avall; si en poses massa, no serà el valor límit!',
    massKg: 50,
    targetHeight: 2.0,
    maxEffortForce: 490,
    limitMode: 'min-force',
    limitTolerance: 14,
    lockedMaterial: 'gel',
    lockedAngleDeg: 24,
    initialMaterial: 'gel',
    initialAngleDeg: 24,
    initialPullForce: 140,
    starThresholds: {
      threeStarsMaxForce: 230,
      twoStarsMaxForce: 242,
    },
  },
  {
    id: 'incline-3',
    kind: 'standard',
    title: 'Domina el fregament',
    description:
      'Sobre formigó rugós (μ = 0,45), puja 30 kg fins a 1,8 m aplicant com a màxim 235 N.',
    hint: 'Amb fregament alt, angles massa grans disparen F∥. Apropa’t als 14°–18° i posa prou força sense passar-te de 235 N.',
    massKg: 30,
    targetHeight: 1.8,
    maxEffortForce: 235,
    lockedMaterial: 'formigo',
    initialMaterial: 'formigo',
    initialAngleDeg: 38,
    initialPullForce: 180,
    starThresholds: {
      threeStarsMaxForce: 205,
      twoStarsMaxForce: 225,
    },
  },
  {
    id: 'incline-4',
    kind: 'limit',
    title: 'Valor límit: Angle màxim de la rampa',
    description:
      'El motor només pot fer 210 N sobre fusta (μ = 0,22) amb 40 kg. Troba l’angle màxim (marge ±2°) amb què encara aconsegueixes pujar la caixa!',
    hint: 'Amb F = 210 N fixat, prova angles al voltant de 18°–26° fins trobar el pendent límit abans que deixi de pujar.',
    massKg: 40,
    targetHeight: 2.0,
    maxEffortForce: 210,
    limitMode: 'max-angle',
    limitTolerance: 2,
    lockedMaterial: 'fusta',
    initialMaterial: 'fusta',
    initialAngleDeg: 34,
    initialPullForce: 210,
    starThresholds: {
      threeStarsMaxForce: 210,
      twoStarsMaxForce: 210,
    },
  },
  {
    id: 'incline-5',
    kind: 'standard',
    title: 'Transport òptim al moll',
    description:
      'Escull el material i l’angle adients per pujar 60 kg (589 N) a 2,2 m amb menys de 190 N.',
    hint: 'Tria gel (μ = 0,05) i un angle suau al voltant de 12°–15°, i comprova quina força necessites per pujar.',
    massKg: 60,
    targetHeight: 2.2,
    maxEffortForce: 190,
    initialMaterial: 'formigo',
    initialAngleDeg: 32,
    initialPullForce: 150,
    starThresholds: {
      threeStarsMaxForce: 145,
      twoStarsMaxForce: 175,
    },
  },
], 'massKg', 1, 'Compara la força de tracció amb la component del pes al llarg de la rampa i el fregament.');

export const PULLEY_CHALLENGES: PulleyChallenge[] = vary<PulleyChallenge>([
  {
    id: 'pulley-1',
    kind: 'standard',
    title: 'Canvi de direcció (Politja fixa)',
    description:
      'Aixeca 120 N fins a 2,2 m amb una politja fixa. Regula tu mateix la força aplicada (sense superar 150 N) per comprovar quan puja!',
    hint: 'En una politja fixa, F ha de superar R (120 N). Si poses 100 N veuràs que no té prou força!',
    loadForce: 120,
    maxEffortForce: 150,
    targetLiftHeight: 2.2,
    requiredModeCategory: 'fixa',
    initialMode: 'fixa',
    initialAppliedForce: 90,
  },
  {
    id: 'pulley-2',
    kind: 'limit',
    title: 'Valor límit: La politja mòbil',
    description:
      'Tens una càrrega de 300 N en una politja mòbil. Troba la força mínima exacta (marge de 12 N per sobre del mínim) a partir de la qual comença a pujar fins a 2,0 m!',
    hint: 'Una politja mòbil divideix la càrrega entre 2 trams. Prova valors al voltant de 140–170 N i comprova quan comença a pujar.',
    loadForce: 300,
    maxEffortForce: 300,
    targetLiftHeight: 2.0,
    lockedMode: 'mobil',
    initialMode: 'mobil',
    initialAppliedForce: 110,
    limitToleranceN: 12,
  },
  {
    id: 'pulley-3',
    kind: 'standard',
    title: 'El polispast del port',
    description:
      'Aixeca un bloc motor de 600 N fins a 2,0 m amb una força màxima de 165 N. Tria un polispast factorial i aplica la força adient.',
    hint: 'Un polispast factorial de 4 politges divideix la força entre 4 (150 N). Si poses menys de 150 N no pujarà!',
    loadForce: 600,
    maxEffortForce: 165,
    targetLiftHeight: 2.0,
    requiredModeCategory: 'factorial',
    initialMode: 'mobil',
    initialAppliedForce: 140,
  },
  {
    id: 'pulley-4',
    kind: 'limit',
    title: 'Valor límit: Polispast factorial de 6',
    description:
      'Has d’aixecar 720 N amb un polispast factorial de 6 politges. Troba la força límit mínima (marge de 12 N per sobre del mínim) per pujar-lo a 2,0 m!',
    hint: 'Amb 6 trams actius, P_min = 720 / 6. Comprova amb força insuficient primer i després acosta’t al valor límit!',
    loadForce: 720,
    maxEffortForce: 720,
    targetLiftHeight: 2.0,
    lockedMode: 'factorial-6',
    initialMode: 'factorial-6',
    initialAppliedForce: 90,
    limitToleranceN: 12,
  },
  {
    id: 'pulley-5',
    kind: 'standard',
    title: 'Potència exponencial',
    description:
      'Aixeca 760 N fins a 1,8 m sense superar 110 N de força aplicada fent servir un polispast exponencial.',
    hint: 'Amb 3 politges mòbils en sèrie (exponencial), P_min = 760 / 2³ = 95 N. Selecciona’l i aplica entre 96 N i 110 N.',
    loadForce: 760,
    maxEffortForce: 110,
    targetLiftHeight: 1.8,
    requiredModeCategory: 'exponencial',
    initialMode: 'factorial-4',
    initialAppliedForce: 85,
  },
  {
    id: 'pulley-6',
    kind: 'limit',
    title: 'Valor límit: Polispast exponencial (2 mòbils)',
    description:
      'Càrrega de 520 N en un polispast exponencial de 2 politges mòbils. Troba a partir de quina força (marge de 12 N per sobre del mínim) aconsegueix pujar!',
    hint: 'En un polispast exponencial de 2 mòbils, l’avantatge mecànic és 2² = 4. Calcula o prova fins trobar el límit!',
    loadForce: 520,
    maxEffortForce: 520,
    targetLiftHeight: 1.8,
    lockedMode: 'exponencial-2',
    initialMode: 'exponencial-2',
    initialAppliedForce: 100,
    limitToleranceN: 12,
  },
], 'loadForce', {
  // Keep the theoretical threshold on the 5 N grid for the intended pulley system.
  'pulley-1':5, 'pulley-2':10, 'pulley-3':20, 'pulley-4':30, 'pulley-5':40, 'pulley-6':20,
}, 'Divideix el pes de la càrrega per l’avantatge mecànic del muntatge per estimar la força mínima.');

export const WINCH_CHALLENGES: WinchChallenge[] = vary<WinchChallenge>([
  {
    id: 'winch-1',
    kind: 'standard',
    title: 'Treure aigua del pou',
    description:
      'Ajusta la maneta i la força que hi fas (màx. 85 N) per pujar una galleda de 240 N fins a 3,0 m.',
    hint: 'La llei del torn diu F · Rm ≥ R · r. Si fas poca força o la maneta és massa curta, el pes guanyarà i la galleda caurà!',
    loadForce: 240,
    maxEffortForce: 85,
    targetHeight: 3.0,
    initialDrumRadiusCm: 15,
    initialCrankRadiusCm: 25,
    initialAppliedForce: 70,
    starThresholds: {
      threeStarsMaxEffort: 65,
      twoStarsMaxEffort: 80,
    },
  },
  {
    id: 'winch-2',
    kind: 'limit',
    title: 'Valor límit: Força mínima a la maneta',
    description:
      'Tambor fixat a r = 15 cm i maneta a Rm = 45 cm, amb càrrega de 360 N. Troba la força límit mínima (marge de 10 N per sobre del mínim) per poder girar i pujar la càrrega!',
    hint: 'Aquí Rm / r = 3. Prova a girar la maneta amb 90 N, 110 N, 125 N... i observa a partir de quin valor venç la càrrega.',
    loadForce: 360,
    maxEffortForce: 360,
    targetHeight: 2.6,
    lockedDrumRadiusCm: 15,
    lockedCrankRadiusCm: 45,
    initialDrumRadiusCm: 15,
    initialCrankRadiusCm: 45,
    initialAppliedForce: 90,
    limitMode: 'min-force',
    limitTolerance: 10,
    starThresholds: {
      threeStarsMaxEffort: 124,
      twoStarsMaxEffort: 130,
    },
  },
  {
    id: 'winch-3',
    kind: 'standard',
    title: 'El tambor compacte',
    description:
      'La maneta no pot mesurar més de 40 cm. Redueix el radi del cilindre i aplica com a màxim 100 N per pujar 400 N fins a 2,6 m.',
    hint: 'Si poses r = 10 cm i Rm = 40 cm, l’avantatge és 4×: necessites almenys 100 N per vèncer 400 N (o r = 9 cm per anar folgat).',
    loadForce: 400,
    maxEffortForce: 100,
    targetHeight: 2.6,
    maxCrankRadiusCm: 40,
    initialDrumRadiusCm: 18,
    initialCrankRadiusCm: 40,
    initialAppliedForce: 85,
    starThresholds: {
      threeStarsMaxEffort: 82,
      twoStarsMaxEffort: 95,
    },
  },
  {
    id: 'winch-4',
    kind: 'limit',
    title: 'Valor límit: Maneta mínima necessària',
    description:
      'Tambor fixat a r = 14 cm, càrrega de 420 N i només pots fer 120 N de força. Troba el radi mínim de maneta Rm (marge de 3 cm per sobre del mínim) perquè el torn funcioni!',
    hint: 'Cal que Rm ≥ (R · r) / F = (420 · 14) / 120. Ves allargant la maneta fins al punt exacte on comença a aixecar!',
    loadForce: 420,
    maxEffortForce: 120,
    targetHeight: 2.8,
    lockedDrumRadiusCm: 14,
    initialDrumRadiusCm: 14,
    initialCrankRadiusCm: 30,
    initialAppliedForce: 120,
    limitMode: 'min-crank',
    limitTolerance: 3,
    starThresholds: {
      threeStarsMaxEffort: 120,
      twoStarsMaxEffort: 120,
    },
  },
  {
    id: 'winch-5',
    kind: 'standard',
    title: 'Seguretat amb trinquet',
    description:
      'Activa el trinquet antiretorn, configura el torn per aixecar 480 N amb una força màxima de 120 N i puja-ho fins a 3,2 m.',
    hint: 'Sense trinquet, si deixes anar la maneta caurà! Activa’l, posa Rm / r ≥ 4 i gira amb prou força.',
    loadForce: 480,
    maxEffortForce: 120,
    targetHeight: 3.2,
    requireRatchet: true,
    initialDrumRadiusCm: 16,
    initialCrankRadiusCm: 32,
    initialAppliedForce: 95,
    starThresholds: {
      threeStarsMaxEffort: 92,
      twoStarsMaxEffort: 112,
    },
  },
], 'loadForce', {
  // Winch 2 uses 45/15, and winch 4 uses a 14 cm drum with a 120 N reference force.
  'winch-1':20, 'winch-2':15, 'winch-3':25, 'winch-4':60, 'winch-5':30,
}, 'Compara el moment aplicat a la maneta i el moment resistent al tambor. Fes servir la mateixa unitat per als dos radis.');

export const LEVER_OBJECTS: LeverObjectItem[] = [
  {
    id: 'tisores',
    name: 'Tisores',
    leverClass: 1,
    summary: 'El cargol central actua com a fulcre entre la mà i les fulles de tall.',
    physicsExplanation:
      'És una palanca de 1r gènere perquè el fulcre (Suport, el cargol) se situa entre la força aplicada (F, els dits als mànecs) i la resistència (R, el material que tallem).',
    svgType: 'tisores',
    points: {
      P: { x: 64, y: 88, label: 'Dits (F)' },
      F: { x: 164, y: 90, label: 'Cargol (Suport)' },
      R: { x: 254, y: 90, label: 'Fulla de tall (R)' },
    },
  },
  {
    id: 'carreto',
    name: 'Carretó d’obra',
    leverClass: 2,
    summary: 'La roda davantera és el fulcre i la càrrega queda al mig entre la roda i les mans.',
    physicsExplanation:
      'És una palanca de 2n gènere perquè la resistència (R, la sorra/càrrega) es troba entre el fulcre (Suport, l’eix de la roda) i la força aplicada (F, els mànecs). Sempre té avantatge mecànic (AM > 1).',
    svgType: 'carreto',
    points: {
      F: { x: 66, y: 132, label: 'Roda (Suport)' },
      R: { x: 146, y: 88, label: 'Càrrega (R)' },
      P: { x: 274, y: 74, label: 'Mànecs (F)' },
    },
  },
  {
    id: 'pinces',
    name: 'Pinces de precisió',
    leverClass: 3,
    summary: 'La unió posterior és el fulcre i pressionem al centre per subjectar amb la punta.',
    physicsExplanation:
      'És una palanca de 3r gènere perquè la força aplicada (F, els dits al mig) s’aplica entre el fulcre (Suport, l’extrem unit) i la resistència (R, la punta). Sacrifica força per guanyar precisió.',
    svgType: 'pinces',
    points: {
      F: { x: 48, y: 90, label: 'Unió posterior (Suport)' },
      P: { x: 160, y: 84, label: 'Pressió dels dits (F)' },
      R: { x: 278, y: 90, label: 'Punta de subjecció (R)' },
    },
  },
  {
    id: 'trencanous',
    name: 'Trencanous',
    leverClass: 2,
    summary: 'La frontissa queda a un extrem, la nou al centre i estrenyem des de les puntes.',
    physicsExplanation:
      'Palanca de 2n gènere: la resistència (R, la closca de la nou) està entre el fulcre (Suport, la frontissa) i la força aplicada (F, les mans als extrems). Multiplica molt la força!',
    svgType: 'trencanous',
    points: {
      F: { x: 56, y: 90, label: 'Frontissa (Suport)' },
      R: { x: 132, y: 90, label: 'Nou (R)' },
      P: { x: 264, y: 76, label: 'Extrems del mànec (F)' },
    },
  },
  {
    id: 'balanci',
    name: 'Balancí de parc',
    leverClass: 1,
    summary: 'El suport central pivota amb un infant a cada extrem.',
    physicsExplanation:
      'Clàssic exemple de 1r gènere: el fulcre és al centre, amb la resistència (R) a un costat i la força aplicada (F) a l’altre costat.',
    svgType: 'balanci',
    points: {
      R: { x: 56, y: 86, label: 'Càrrega (R)' },
      F: { x: 160, y: 112, label: 'Suport central (Suport)' },
      P: { x: 264, y: 86, label: 'Força aplicada (F)' },
    },
  },
  {
    id: 'canya',
    name: 'Canya de pescar',
    leverClass: 3,
    summary: 'La mà inferior recolza la base i la mà davantera estira cap amunt el peix.',
    physicsExplanation:
      'Palanca de 3r gènere: el fulcre és el pom recolzat al cos/mà inferior, la força aplicada (F) és la mà que estira al mig, i la resistència (R) és el peix a la punta. Aconsegueix gran velocitat de desplaçament!',
    svgType: 'canya',
    points: {
      F: { x: 46, y: 128, label: 'Base recolzada (Suport)' },
      P: { x: 122, y: 108, label: 'Mà que estira (F)' },
      R: { x: 274, y: 66, label: 'Peix a la punta (R)' },
    },
  },
  {
    id: 'grapadora',
    name: 'Grapadora d’oficina',
    leverClass: 3,
    summary: 'La frontissa posterior pivota, premem al cos i la grapa surt per la punta.',
    physicsExplanation:
      'Quan l’agafem com una pinça o premem al mig del braç superior, la força aplicada (F) està entre el fulcre posterior (F) i la grapa a la punta (R): 3r gènere!',
    svgType: 'grapadora',
    points: {
      F: { x: 58, y: 112, label: 'Frontissa (Suport)' },
      P: { x: 170, y: 74, label: 'Mà prement (F)' },
      R: { x: 262, y: 102, label: 'Sortida de la grapa (R)' },
    },
  },
  {
    id: 'rem',
    name: 'Rem d’una barca',
    leverClass: 1,
    summary: 'L’escalam de la barca fa de fulcre entre les mans i la pala dins l’aigua.',
    physicsExplanation:
      'Palanca de 1r gènere: l’escalam subjectat a la barca és el fulcre, situat entre la força aplicada (F, les mans del remer) i la resistència (R, l’empenta de l’aigua a la pala).',
    svgType: 'rem',
    points: {
      P: { x: 64, y: 72, label: 'Mans del remer (F)' },
      F: { x: 146, y: 92, label: 'Escalam de la barca (Suport)' },
      R: { x: 256, y: 120, label: 'Pala dins l’aigua (R)' },
    },
  },
  {
    id: 'brac',
    name: 'Braç humà (bíceps)',
    leverClass: 3,
    summary: 'El colze és l’articulació (fulcre), el bíceps estira l’avantbraç i la mà sosté el pes.',
    physicsExplanation:
      'El nostre cos està ple de palanques de 3r gènere! El colze és el fulcre, el tendó del bíceps aplica la força aplicada (F) molt a prop del colze, i la càrrega (R) és a la mà.',
    svgType: 'brac',
    points: {
      F: { x: 64, y: 118, label: 'Colze (Suport)' },
      P: { x: 118, y: 106, label: 'Inserció del bíceps (F)' },
      R: { x: 258, y: 108, label: 'Pes a la mà (R)' },
    },
  },
];

export const BUILDER_PROMPTS = [
      {
        targetClass: 1 as LeverClass,
        prompt: 'Muntem una palanca de 1r gènere (com unes tisores o un balancí). Quin element ha d’anar al centre?',
      },
      {
        targetClass: 2 as LeverClass,
        prompt: 'Construeix una palanca de 2n gènere (com un carretó o un trencanous). On va la resistència?',
      },
      {
        targetClass: 3 as LeverClass,
        prompt: 'Construeix una palanca de 3r gènere (com unes pinces o el braç humà). On s’aplica la força aplicada?',
      },
      {
        targetClass: 2 as LeverClass,
        prompt: 'Necessites una palanca que SEMPRE multipliqui la força (AM > 1). Quin gènere és i com s’ordena?',
      },
      {
        targetClass: 3 as LeverClass,
        prompt: 'Necessites una palanca que prioritzi la velocitat i precisió a la punta (AM < 1). Munta-la!',
      },
    ];
