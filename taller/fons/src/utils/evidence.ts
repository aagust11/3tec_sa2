export type Values = Record<string, string | number | boolean | null>;
export interface Evidence {
  completed: boolean;
  date: string;
  values: Values;
  image?: string;
}

const prefix = 'sa2-repte-v1:';
const storeName = 'comprovacions';
const cache = new Map<string,Evidence>();
let database: IDBDatabase | undefined;

export function readEvidence(id: string): Evidence | undefined {
  const cached = cache.get(id);
  try {
    const legacy = JSON.parse(localStorage.getItem(prefix + id) || 'null') as Evidence | null;
    if (legacy && (!cached || legacy.date > cached.date)) return legacy;
  } catch { /* The in-memory record is still available. */ }
  return cached;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open('sa2-registre-reptes',1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB bloquejada'));
  });
}

function updateDatabase(db: IDBDatabase, records: [string,Evidence][]): Promise<void> {
  return new Promise((resolve,reject) => {
    const transaction = db.transaction(storeName,'readwrite');
    const store = transaction.objectStore(storeName);
    for (const [id,evidence] of records) {
      const current = store.get(id);
      current.onsuccess = () => {
        if (!current.result || current.result.date <= evidence.date) store.put(evidence,id);
      };
    }
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
}

function hydrate(db: IDBDatabase): Promise<void> {
  return new Promise((resolve,reject) => {
    const cursor = db.transaction(storeName).objectStore(storeName).openCursor();
    cursor.onerror = () => reject(cursor.error);
    cursor.onsuccess = () => {
      const row = cursor.result;
      if (!row) { resolve(); return; }
      cache.set(String(row.key),row.value);
      row.continue();
    };
  });
}

export async function initialiseEvidence() {
  try {
    database = await openDatabase();
    const legacy = new Map<string,string>();
    try {
      for (let i=0; i<localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith(prefix)) continue;
        const raw = localStorage.getItem(key);
        if (raw) legacy.set(key,raw);
      }
    } catch { /* IndexedDB remains available when localStorage is disabled. */ }

    const records: [string,Evidence][] = [];
    for (const [key,raw] of legacy) {
      try {
        const evidence = JSON.parse(raw);
        if (evidence?.date && evidence.values) records.push([key.slice(prefix.length),evidence]);
      } catch { /* Leave unrecognised records untouched. */ }
    }
    if (records.length) {
      try {
        await updateDatabase(database,records);
        for (const [id] of records) {
          const key = prefix+id;
          if (localStorage.getItem(key) === legacy.get(key)) localStorage.removeItem(key);
        }
      } catch { /* Keep legacy records if migration cannot be committed. */ }
    }
    await hydrate(database);
  } catch { database = undefined; }
}

export function savedAttempts(id: string, fallback = 0, expected?: [string,number]) {
  const values = readEvidence(id)?.values;
  if (expected && values?.[expected[0]] != null && values[expected[0]] !== expected[1]) return 0;
  const attempts = values?.Intent;
  return typeof attempts === 'number' && Number.isInteger(attempts) && attempts >= 0 ? attempts : fallback;
}

const unsaved = new Set<string>();
export function hasStorageError() { return unsaved.size > 0; }

async function persist(id: string, evidence: Evidence) {
  try {
    if (database) await updateDatabase(database,[[id,evidence]]);
    else localStorage.setItem(prefix + id,JSON.stringify(evidence));
    if (cache.get(id) === evidence) unsaved.delete(id);
  } catch {
    // When IndexedDB cannot accept a capture, try the original store.
    if (cache.get(id) !== evidence) return;
    try {
      localStorage.setItem(prefix + id,JSON.stringify(evidence));
      unsaved.delete(id);
    } catch { unsaved.add(id); }
  }
  window.dispatchEvent(new Event('sa2-evidence'));
}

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
    cache.set(id,evidence);
    window.dispatchEvent(new Event('sa2-evidence'));
    void persist(id,evidence);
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
