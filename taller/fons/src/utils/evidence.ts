export type Values = Record<string, string | number | boolean | null>;
export interface Evidence {
  completed: boolean;
  date: string;
  values: Values;
  image?: string;
}

const prefix = 'sa2-repte-v1:';
export function readEvidence(id: string): Evidence | undefined {
  try { return JSON.parse(localStorage.getItem(prefix + id) || 'null') || undefined; }
  catch { return undefined; }
}

export function savedAttempts(id: string, fallback = 0, expected?: [string,number]) {
  const values = readEvidence(id)?.values;
  if (expected && values?.[expected[0]] != null && values[expected[0]] !== expected[1]) return 0;
  const attempts = values?.Intent;
  return typeof attempts === 'number' && Number.isInteger(attempts) && attempts >= 0 ? attempts : fallback;
}

let storageError = false;
export function hasStorageError() { return storageError; }

function screenshot(source: HTMLCanvasElement | SVGSVGElement | null) {
  if (!source) return undefined;
  if (source instanceof SVGSVGElement) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(source));
  }
  if (!source.width || !source.height) return undefined;
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(source.width, 760);
  canvas.height = Math.round(canvas.width * source.height / source.width);
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.78);
}

export function recordEvidence(id: string, completed: boolean, values: Values, source: HTMLCanvasElement | SVGSVGElement | null) {
  // A simulation step paints its canvas before the microtask takes the snapshot.
  queueMicrotask(() => {
    const evidence = {completed,date:new Date().toISOString(),values,image:screenshot(source)};
    try { localStorage.setItem(prefix + id, JSON.stringify(evidence)); }
    catch { storageError = true; }
    window.dispatchEvent(new Event('sa2-evidence'));
  });
}

export function builderSnapshot(slots: (string | null)[]) {
  const template = document.createElement('template');
  template.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="100" viewBox="0 0 360 100">
    <rect width="360" height="100" fill="#fff5ed"/><path d="M25 57h310" stroke="#382a23" stroke-width="8"/>
    ${slots.map((role,i)=>`<circle cx="${65+i*115}" cy="48" r="20" fill="#ad490b"/><text x="${65+i*115}" y="54" text-anchor="middle" fill="white" font-size="18" font-family="system-ui">${role ?? '?'}</text>`).join('')}
  </svg>`;
  return template.content.firstElementChild as SVGSVGElement;
}
