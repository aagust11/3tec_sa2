const number = new Intl.NumberFormat('ca-ES', { maximumFractionDigits: 2 });
const seedKey = 'sa2-reptes-variant';
let seed = 0;
try {
  const saved = localStorage.getItem(seedKey);
  seed = saved === null ? crypto.getRandomValues(new Uint32Array(1))[0] : Number(saved);
  if (saved === null) localStorage.setItem(seedKey, String(seed));
} catch {}

export function vary<T extends { id: string; description: string; hint: string }>(
  challenges: T[], field: keyof T, step: number | Record<string,number>, hint: string,
): T[] {
  return challenges.map(challenge => {
    const original = Number(challenge[field]);
    const hash = [...challenge.id].reduce((value, char) => (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0, seed);
    const increment = typeof step === 'number' ? step : step[challenge.id];
    const value = original - (hash % 3) * increment;
    const unit = field === 'massKg' ? 'kg' : 'N';
    const description = challenge.description.replace(
      new RegExp(`\\b${original}(?= ${unit}\\b)`, 'g'), number.format(value),
    ).replace(/(\d+ kg) \(\d+ N\)/g, '$1');
    return {...challenge, [field]:value, description, hint: value === original ? challenge.hint : hint};
  });
}

export function emphasized(text: string) {
  return text.split(/(\d+(?:[,.]\d+)?(?:\s?(?:kg|N|cm|m|°|:1)(?!\p{L})))/gu);
}
