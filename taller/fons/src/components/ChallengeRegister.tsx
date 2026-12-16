import { useEffect, useState } from 'react';
import { emphasized } from '../data/variants';
import { hasStorageError, readEvidence } from '../utils/evidence';

export interface RegisterEntry {
  id: string;
  title: string;
  description: string;
}

const escape = (value: string) => value.replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char] ?? char);
const display = (value: string | number | boolean | null) =>
  value === null ? '—' : typeof value === 'boolean' ? (value ? 'Sí' : 'No') :
    typeof value === 'number' ? value.toLocaleString('ca-ES', { maximumFractionDigits: 2 }) : value;
const date = (value: string) => new Date(value).toLocaleString('ca-ES');
const status = (evidence: ReturnType<typeof readEvidence>) =>
  !evidence ? 'No comprovat' : evidence.completed ? 'Superat' : 'No superat';

function exportCode(entry: RegisterEntry, level: number) {
  const evidence = readEvidence(entry.id);
  const statement = emphasized(entry.description).map((part,i)=>i%2?`<strong>${escape(part)}</strong>`:escape(part)).join('');
  const data = evidence ? `<p>${date(evidence.date)}</p><dl>${Object.entries(evidence.values).map(([label,value])=>
    `<dt>${escape(label)}</dt><dd>${escape(display(value))}</dd>`).join('')}</dl>${evidence.image ? `<img alt="Captura de la comprovació" src="${escape(evidence.image)}">` : ''}` :
    '<p>Encara no hi ha cap comprovació registrada.</p>';
  return `<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(entry.title)}</title>
    <style>body{font:1rem/1.55 system-ui;margin:1rem;color:#282727}table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:.65rem;border-bottom:1px solid #e8dfd8}th{background:#fff1e5}td:first-child{width:4rem}details{margin-top:1rem;border:1px solid #e8dfd8;border-radius:8px;padding:.7rem}summary{cursor:pointer;color:#923c07;font-weight:700}dt{font-weight:600}dd{margin:0 0 .4rem}img{display:block;width:100%;max-width:760px;height:auto}</style></head>
    <body><table><thead><tr><th>Nivell</th><th>Enunciat</th><th>Resultat</th></tr></thead><tbody><tr><td>${level}</td><td><strong>${escape(entry.title)}</strong><p>${statement}</p></td><td>${status(evidence)}</td></tr></tbody></table>
    <details><summary>Dades de l’última comprovació</summary>${data}</details></body></html>`;
}

export function ChallengeRegister({entries}: {entries: RegisterEntry[]}) {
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
  const copy = async (entry: RegisterEntry, level: number) => {
    const code = exportCode(entry,level);
    setManual('');
    try {
      await navigator.clipboard.writeText(code);
      setMessage(`Codi de «${entry.title}» copiat. A Google Sites, obre Insereix → Insereix contingut → Codi d’inserció.`);
    } catch {
      setManual(code);
      setMessage(`Selecciona i copia el codi de «${entry.title}».`);
    }
  };

  return <section className="challenge-register" id="registre">
    <h2>Registre de reptes</h2>
    <p>Es desa l’última comprovació de cada repte en aquest navegador. Cada fila es pot copiar per separat a Google Sites.</p>
    {hasStorageError() && <p role="alert">No s’ha pogut desar la comprovació. Revisa l’espai disponible al navegador.</p>}
    <div className="register-scroll"><table>
      <thead><tr><th scope="col">Nivell</th><th scope="col">Enunciat</th><th scope="col">Resultat</th></tr></thead>
      <tbody>{entries.map((entry,i)=>{
        const evidence = readEvidence(entry.id);
        return <tr key={entry.id}>
          <th scope="row">{i+1}</th>
          <td><strong>{entry.title}</strong><p>{emphasized(entry.description).map((part,j)=>j%2?<strong key={j}>{part}</strong>:part)}</p></td>
          <td><span className={evidence?.completed ? 'register-passed' : undefined}>{status(evidence)}</span>
            {evidence && <details><summary>Dades de l’última comprovació</summary>
              <p>{date(evidence.date)}</p><dl>{Object.entries(evidence.values).map(([label,value])=>
                <div key={label}><dt>{label}</dt><dd>{display(value)}</dd></div>)}</dl>
              {evidence.image && <img alt="Captura de la comprovació" loading="lazy" src={evidence.image}/>}
            </details>}
            <button type="button" className="register-copy" onClick={()=>copy(entry,i+1)} aria-label={`Copia per a Google Sites · ${entry.title}`}>Copia per a Google Sites</button>
          </td>
        </tr>;
      })}</tbody>
    </table></div>
    <p role="status">{message}</p>
    {manual && <label>Codi HTML<textarea readOnly rows={5} value={manual} ref={node=>{node?.focus();node?.select();}}/></label>}
  </section>;
}
