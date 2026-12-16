import { useEffect, useState } from 'react';
import { emphasized } from '../data/variants';
import { hasStorageError, readEvidence } from '../utils/evidence';

export interface RegisterEntry {
  id: string;
  title: string;
  description: string;
  resistanceForce?: number;
  loadForce?: number;
}

const escape = (value: string) => value.replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char] ?? char);
const display = (value: string | number | boolean | null) =>
  value === null ? '—' : typeof value === 'boolean' ? (value ? 'Sí' : 'No') :
    typeof value === 'number' ? value.toLocaleString('ca-ES', { maximumFractionDigits: 2 }) : value;
const date = (value: string) => new Date(value).toLocaleString('ca-ES');
const status = (evidence: ReturnType<typeof readEvidence>) =>
  !evidence ? 'No comprovat' : evidence.completed ? 'Superat' : 'No superat';

function isEarlierVariant(entry: RegisterEntry, evidence: ReturnType<typeof readEvidence>) {
  const currentLoad = entry.resistanceForce ?? entry.loadForce;
  return currentLoad !== undefined && evidence?.values['Càrrega (N)'] !== undefined &&
    evidence.values['Càrrega (N)'] !== currentLoad;
}

function result(entry: RegisterEntry, evidence: ReturnType<typeof readEvidence>) {
  return isEarlierVariant(entry,evidence) ? 'No comprovat amb aquests valors' : status(evidence);
}

function score(evidence: ReturnType<typeof readEvidence>) {
  if (!evidence?.completed) return '';
  const stars = evidence.values.Estrelles;
  const attempts = evidence.values.Intent;
  const parts: string[] = [];
  if (typeof stars === 'number') parts.push(`Puntuació obtinguda: ${stars}/3 ★`);
  if (typeof attempts === 'number') parts.push(attempts === 1 ? 'Resolt en 1 intent' : `Resolt en ${attempts} intents`);
  return parts.join(' · ');
}

function exportCode(title: string, entries: RegisterEntry[]) {
  const rows = entries.map((entry,i)=>{
  const evidence = readEvidence(entry.id);
  const statement = emphasized(entry.description).map((part,i)=>i%2?`<strong>${escape(part)}</strong>`:escape(part)).join('');
  const data = evidence ? `<p>${date(evidence.date)}</p><dl>${Object.entries(evidence.values).map(([label,value])=>
    `<dt>${escape(label)}</dt><dd>${escape(display(value))}</dd>`).join('')}</dl>${evidence.image ? `<img alt="Captura de la comprovació" src="${escape(evidence.image)}">` : ''}` :
    '<p>Encara no hi ha cap comprovació registrada.</p>';
  const previous = isEarlierVariant(entry,evidence) ? `<p>Comprovació amb una càrrega anterior · ${status(evidence)}${score(evidence) ? ' · '+score(evidence) : ''}</p>` : '';
  return `<tr><th scope="row">${i+1}</th><td><strong>${escape(entry.title)}</strong><p>${statement}</p></td><td>${result(entry,evidence)}${!previous && score(evidence) ? `<p>${score(evidence)}</p>` : ''}
    <details><summary>Dades de l’última comprovació</summary>${previous}${data}</details></td></tr>`;
  }).join('');
  return `<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title>
    <style>body{font:1rem/1.55 system-ui;margin:1rem;color:#282727}table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:.65rem;border-bottom:1px solid #e8dfd8}th{background:#fff1e5}td:first-child{width:4rem}details{margin-top:1rem;border:1px solid #e8dfd8;border-radius:8px;padding:.7rem}summary{cursor:pointer;color:#923c07;font-weight:700}dt{font-weight:600}dd{margin:0 0 .4rem}img{display:block;width:100%;max-width:760px;height:auto}</style></head>
    <body><h1>${escape(title)}</h1><table><thead><tr><th scope="col">Nivell</th><th scope="col">Enunciat</th><th scope="col">Resultat</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
}

export function ChallengeRegister({title,entries}: {title:string; entries:RegisterEntry[]}) {
  const [, refresh] = useState(0);
  const [message,setMessage] = useState('');
  const [manual,setManual] = useState('');
  useEffect(() => {
    const update = () => refresh(version => version+1);
    window.addEventListener('sa2-evidence',update);
    window.addEventListener('storage',update);
    return () => {
      window.removeEventListener('sa2-evidence',update);
      window.removeEventListener('storage',update);
    };
  }, []);
  const copy = async () => {
    const code = exportCode(title,entries);
    setManual('');
    try {
      await navigator.clipboard.writeText(code);
      setMessage(`Codi de «${title}» copiat. A Google Sites, obre Insereix → Insereix contingut → Codi d’inserció.`);
    } catch {
      setManual(code);
      setMessage(`Selecciona i copia el codi de «${title}».`);
    }
  };

  return <section className="challenge-register" id="registre">
    <h2>Registre de reptes</h2>
    <p>Es desa l’última comprovació de cada repte en aquest navegador. El botó copia tots els nivells d’aquest joc a Google Sites.</p>
    <button type="button" className="register-copy" onClick={copy}>Copia per a Google Sites</button>
    {hasStorageError() && <p role="alert">El navegador no ha pogut desar alguna comprovació. Pots copiar el registre a Google Sites abans de tancar aquesta pàgina.</p>}
    <div className="register-scroll"><table>
      <thead><tr><th scope="col">Nivell</th><th scope="col">Enunciat</th><th scope="col">Resultat</th></tr></thead>
      <tbody>{entries.map((entry,i)=>{
        const evidence = readEvidence(entry.id);
        return <tr key={entry.id}>
          <th scope="row">{i+1}</th>
          <td><strong>{entry.title}</strong><p>{emphasized(entry.description).map((part,j)=>j%2?<strong key={j}>{part}</strong>:part)}</p></td>
          <td><span className={evidence?.completed && !isEarlierVariant(entry,evidence) ? 'register-passed' : undefined}>{result(entry,evidence)}</span>
            {!isEarlierVariant(entry,evidence) && score(evidence) && <p>{score(evidence)}</p>}
            {evidence && <details><summary>Dades de l’última comprovació</summary>
              {isEarlierVariant(entry,evidence) && <p>Comprovació amb una càrrega anterior · {status(evidence)}{score(evidence) && ` · ${score(evidence)}`}</p>}
              <p>{date(evidence.date)}</p><dl>{Object.entries(evidence.values).map(([label,value])=>
                <div key={label}><dt>{label}</dt><dd>{display(value)}</dd></div>)}</dl>
              {evidence.image && <img alt="Captura de la comprovació" loading="lazy" src={evidence.image}/>}
            </details>}
          </td>
        </tr>;
      })}</tbody>
    </table></div>
    <p role="status">{message}</p>
    {manual && <label>Codi HTML<textarea readOnly rows={5} value={manual} ref={node=>{node?.focus();node?.select();}}/></label>}
  </section>;
}
