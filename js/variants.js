// Prepared second-round values keep the arithmetic appropriate for 3r ESO.
export const variants = [
  ['Estires una caixa 4 m amb una força constant de 35 N en la direcció del moviment.', 'W = 35 × □ = □', [4,140], 'F = 35 N, d = 4 m. Busquem W.', 'W = F·d', ['W = 35 N · 4 m = 140 J.']],
  ['Una màquina fa 840 J de treball en 28 s.', 'P = □ ÷ 28 = □', [840,30], 'W = 840 J i t = 28 s. Busquem P.', 'P = W/t', ['P = 840 J / 28 s = 30 W.']],
  ['Un muntatge consumeix 500 J i eleva 150 N una alçada de 2 m.', 'W<sub>u</sub> = 150 × 2 = □; η = W<sub>u</sub> / 500 × 100 = □', [300,60], 'W<sub>c</sub> = 500 J, F = 150 N i d = 2 m.', 'W = F · d; W<sub>u</sub> = F · d; η = 100·W<sub>u</sub>/W<sub>c</sub>', ['W<sub>u</sub> = 150 N · 2 m = 300 J.', 'η = 100 · 300 / 500 = 60%.']],
  ['La càrrega és de 100 N a 20 cm del fulcre. Pots aplicar 25 N.', '25 × □ = 100 × 20; i = 100 / 25 = □', [80,4], 'R = 100 N, d<sub>R</sub> = 20 cm i F = 25 N. Busquem d<sub>F</sub> i i.', 'd<sub>F</sub> = R·d<sub>R</sub>/F; i = R/F', ['d<sub>F</sub> = 100 N · 20 cm / 25 N = 80 cm.', 'i = 100 / 25 = 4.']],
  ['Una politja fixa aixeca 140 N una alçada de 3 m.', 'F = R = □; d<sub>1</sub> = d<sub>2</sub> = □', [140,3], 'R = 140 N, d<sub>2</sub> = 3 m.', 'F = R; d<sub>1</sub> = d<sub>2</sub>', ['F = R = 140 N.', 'd<sub>1</sub> = d<sub>2</sub> = 3 m.']],
  ['Un polispast té tres politges mòbils, dos trams de suport per politja mòbil i una càrrega de 300 N.', '2 · n = 2 × 3 = □; F = 300 / (2 · 3) = □', [6,50], 'n = 3 i R = 300 N. Busquem 2n i F.', 'F · 2 · n = R; F = R / (2 · n)', ['2 · n = 2 · 3 = 6 trams.', 'F = 300 N / 6 = 50 N.']],
  ['Una força de 30 N aplicada a una maneta de 40 cm aixeca una càrrega de 120 N.', '30 × 40 = 120 × □', [10], 'F = 30 N, ℓ = 40 cm i R = 120 N. Busquem r.', 'r = F·ℓ/R', ['r = 30 N · 40 cm / 120 N = 10 cm.']],
  ['Una càrrega de 240 N puja 1,5 m per una rampa amb una força de 60 N.', '60 × □ = 240 × 1,5', [6], 'R = 240 N, h = 1,5 m i F = 60 N. Busquem ℓ.', 'ℓ = R·h/F', ['ℓ = 240 N · 1,5 m / 60 N = 6 m.']],
  ['Una maneta de 50 mm fa girar un cargol de pas 3 mm amb una càrrega axial de 400 N.', 'F = (400 × 3) / (2π × 50) = □; 12 / 3 = □', [3.82,4], 'R = 400 N, ℓ = 50 mm, p = 3 mm i avanç total = 12 mm.', 'F = R·p/(2πℓ); voltes = avanç/p', ['F = 400 N · 3 mm / (2π · 50 mm) ≈ 3,82 N.', '12 mm / (3 mm per volta) = 4 voltes.']]
];

export function formulaExercise(index, alternate, base, solutions) {
  const [title,scenario,equation,fields,hint] = base[index];
  if (!alternate) return {title,scenario,equation,fields,hint,solution:solutions[index]};
  const [prompt,expression,answers,data,formula,steps] = variants[index];
  return {title,scenario:prompt,equation:expression,hint,
    fields:fields.map(([label,unit],i)=>[label,unit,answers[i]]),
    solution:{data,formula,steps}};
}
