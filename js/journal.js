const key = '3tec-sa2-problemes-v1';
let records = {};
try { records = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
export const escape = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reviewLabels = ['Dades i incògnita','Fórmula','Aïllament o plantejament','Càlculs i unitats'];
const date = value => new Date(value).toLocaleString('ca-ES');
const plain = html => {const el=document.createElement('div');el.innerHTML=html;return el.textContent;};

function save() {
  try { localStorage.setItem(key,JSON.stringify(records)); }
  catch { document.querySelector('#storage-warning').hidden=false; }
}

export function recordAttempt(problem, fields, mount) {
  const entry = records[problem.id] ??= {...problem, attempts:[], review:[], error:'', learning:''};
  entry.attempts.push({date:new Date().toISOString(),fields});
  save();
  mountReview(entry,mount);
}

function mountReview(entry,mount) {
  if (mount.querySelector('.problem-review')) return;
  const section=document.createElement('section');
  section.className='problem-review question';
  section.innerHTML=`<h3>Revisa el teu intent</h3><p>Compara el teu procediment amb «Veure la solució». Els intents i la reflexió es desen al quadern.</p>
    <fieldset><legend>Com ho he fet a cada pas?</legend>${reviewLabels.map((label,i)=>`<label class="note-label">${label}
    <select data-step="${i}"><option value="">Per revisar</option><option>Bé</option><option>A corregir</option><option>No aplica</option></select></label>`).join('')}</fieldset>
    <label class="note-label">Quin error he fet i com el corregiria?<textarea data-reflection="error"></textarea></label>
    <label class="note-label">Què he après?<textarea data-reflection="learning"></textarea></label>`;
  section.querySelectorAll('[data-step]').forEach(el=>el.value=entry.review[el.dataset.step] || '');
  section.querySelectorAll('textarea').forEach(el=>el.value=entry[el.dataset.reflection]);
  section.addEventListener('input',({target})=>{
    if (target.dataset.step !== undefined) entry.review[target.dataset.step]=target.value;
    if (target.dataset.reflection) entry[target.dataset.reflection]=target.value;
    save();
  });
  const solution = [...mount.querySelectorAll('details')].find(details=>details.querySelector('summary')?.textContent==='Veure la solució');
  if (!solution) { mount.append(section); return; }
  solution.append(section);
  const button=document.createElement('button');
  button.className='btn secondary small';
  button.type='button';
  button.textContent='Obre la solució i revisa el procediment';
  button.onclick=()=>{
    solution.open=true;
    section.querySelector('select').focus();
  };
  solution.before(button);
}

export function savedReview(id,mount) {
  if (records[id]) mountReview(records[id],mount);
}

export function journalHTML(filter = () => true, includeSolution = true) {
  return Object.values(records).filter(filter).reverse().map(entry=>{
    const last=entry.attempts.at(-1);
    const result=last.fields.every(field=>field.ok)?'Correcte':'A corregir';
    return `<details><summary>${escape(entry.title)} · ${date(last.date)} · ${result}</summary>
      <h3>Dades de l’enunciat</h3>${entry.prompt}
      ${entry.attempts.map(attempt=>`<h3>Intent · ${date(attempt.date)}</h3><ul>${attempt.fields.map(field=>`<li>${escape(plain(field.label))} — ${escape(field.response)} · ${field.ok?'Correcte':'Incorrecte'}</li>`).join('')}</ul>`).join('')}
      ${includeSolution ? `<details><summary>Solució</summary>${entry.solution}</details>` : ''}
      <h3>Revisió del procediment</h3><ul>${reviewLabels.map((label,i)=>`<li>${label} · ${escape(entry.review[i] || 'Per revisar')}</li>`).join('')}</ul>
      <p><strong>Error i correcció</strong></p><pre>${escape(entry.error)}</pre><p><strong>Què he après?</strong></p><pre>${escape(entry.learning)}</pre></details>`;
  }).join('');
}

export function sitesHTML(title, content) {
  return `<!doctype html><html lang="ca"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>SA2 · ${escape(title)}</title><style>body{font:1rem/1.55 system-ui;color:#282727;margin:1rem auto;padding:0 1rem;max-width:780px}details{margin:1rem 0;padding:.75rem;border:1px solid #ddd;border-radius:8px}summary{cursor:pointer;font-weight:bold}pre{white-space:pre-wrap;font:inherit}svg{max-width:320px;width:100%;height:auto}.equations{display:flex;flex-wrap:wrap;gap:1rem}</style><h1>${escape(title)}</h1>${content}</html>`;
}

function exportHTML() {
  return sitesHTML('Problemes resolts', journalHTML() || '<p>Encara no hi ha intents desats.</p>');
}

export async function copyJournal() {
  const code = exportHTML();
  const status = document.querySelector('#export-problems-status');
  try {
    await navigator.clipboard.writeText(code);
    status.textContent='Codi copiat. A Google Sites, obre Insereix → Insereix contingut → Codi d’inserció.';
  } catch {
    const field = document.querySelector('#export-problems-code');
    field.hidden=false;
    field.value=code;
    field.focus();
    field.select();
    status.textContent='Copia manualment el codi seleccionat.';
  }
}

export function exportJournal() {
  const url=URL.createObjectURL(new Blob([exportHTML()],{type:'text/html;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='SA2-problemes-google-sites.html';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
