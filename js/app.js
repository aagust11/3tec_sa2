import { labs, sessions, exercises, solutions, investigations, comparisons, momentor, rube } from './content.js';
import { diagram } from './diagrams.js';
import { captureTrial, trialFigure } from './snapshot.js';

const main = document.querySelector('#main');
const storageKey = '3tec-sa2-quadern-v1';
const warning = document.querySelector('#storage-warning');
const nf = new Intl.NumberFormat('ca', { maximumFractionDigits: 2 });
const blank = () => ({ notes: {}, readings: {}, done: {}, practice: {} });
let state = blank();
try {
  state = JSON.parse(localStorage.getItem(storageKey)) || blank();
} catch {
  warning.hidden = false;
}
state.trials ??= {};

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));
const external = (url, label) => `<a class="btn secondary" href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
const btn = (href, title) => `<a class="btn" href="${href}">${title} →</a>`;
const head = (kind, title, intro) => `<header class="page-head"><p class="eyebrow">${kind}</p><h1>${title}</h1><p>${intro}</p></header>`;
const box = (type, kind, title, html) => `<section class="idevice idevice-${type}"><header><p class="device-kind">${kind}</p><h2>${title}</h2></header><div class="device-body">${html}</div></section>`;
const note = (key, label) => `<label class="note-label" for="note-${key}">${label}</label><textarea id="note-${key}" data-note="${key}">${esc(state.notes[key])}</textarea>`;
const checkedCount = () => labs.filter(l => state.done[l.id]).length;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    warning.hidden = false;
  }
  updateProgress();
}

function updateProgress() {
  document.querySelector('#progress-bar').style.width = `${checkedCount()/labs.length*100}%`;
  document.querySelector('#progress-text').textContent = `${checkedCount()} de ${labs.length} laboratoris revisats`;
}

function cards() {
  return `<div class="cards">${labs.map((lab,i) => `<a class="card" href="#lab/${lab.id}"><div class="card-head"><span class="card-icon" aria-hidden="true">${lab.icon}</span><span class="number">0${i+1}</span></div><h3>${lab.title}</h3><p>${lab.question}</p><div class="card-foot"><span>${state.done[lab.id] ? 'Revisat' : 'Pràctica guiada'}</span><strong>Obre →</strong></div></a>`).join('')}</div>`;
}

function home() {
  return `<section class="hero"><div class="hero-copy"><p class="eyebrow">Situació d’aprenentatge 02</p><h1>Moure més<br><em>amb menys força.</em></h1><p>Com pujaries una càrrega que pesa més del que pots aixecar directament? Prova sis màquines simples i defensa la teva tria amb dades.</p>${btn('#previ','Comença l’itinerari')}</div><div class="blueprint">${diagram('palanca',{a:70,b:30})}</div></section>
    <div class="intro-strip"><div><span class="intro-icon">◇</span><div><b>Prediu</b><small>Què passarà si canvies una variable?</small></div></div><div><span class="intro-icon">▤</span><div><b>Mesura</b><small>Canvia un control cada vegada.</small></div></div><div><span class="intro-icon">✎</span><div><b>Explica</b><small>Justifica les decisions al quadern.</small></div></div></div>
    <div class="section-heading"><div><h2>El teu itinerari</h2><p>Obre un laboratori o segueix les sessions de classe.</p></div><a href="#sessions">Veure les sessions →</a></div>${cards()}
    <section class="lab-banner"><div><h3>De la prova al prototip</h3><p>Aplica el que has descobert a una màquina en cadena.</p></div>${btn('#repte','Obre el repte final')}</section>`;
}

function previous() {
  return head('Abans de començar','Què sabem?','Fes una primera estimació i revisa-la després dels laboratoris.') +
    box('practice','Diagnosi','Què canvia quan fem servir una màquina?', `<ol class="steps"><li>Una caixa de 10 kg pesa aproximadament 100 N si fem servir g ≈ 10 N/kg. Quin pes tindria una caixa de 18 kg?</li><li>Tens dues rampes que arriben a la mateixa alçada. Quina et demanarà menys força si ignorem el fregament?</li><li>Què creus que passa amb el treball si necessites menys força però recorres més distància?</li></ol>${note('previ','Escriu les respostes i la teva justificació.')}<details><summary>Comprova les teves idees</summary><p>La caixa pesa uns 180 N. La rampa més llarga requereix menys força. En el model ideal el treball d’entrada és igual al treball útil, perquè la distància augmenta en la mateixa proporció que es redueix la força.</p></details>${btn('#aprendre','Repassa les idees i les fórmules')}`);
}

function sessionPage() {
  return head('Pla de treball','Sessions','Set sessions orientatives de 50 minuts. A cada laboratori, registra la predicció, els resultats i una conclusió pròpia.') +
    `<div class="session-list">${sessions.map(([title,body,href],i) => `<a class="card session-card" href="${href}"><span class="number">${i+1}</span><div><h2>${title}</h2><p>${body}</p></div><span aria-hidden="true">→</span></a>`).join('')}</div>`;
}

function learn() {
  const formulas = labs.map(l => [l.title,l.formula,l.idea]);
  const basics = [
    ['Pes','R = m · g','Mesura la massa en kg. A la Terra, g ≈ 9,81 N/kg.'],
    ['Treball','W = F · d','Quan la força és constant i paral·lela al moviment. F en N, d en m i W en J.'],
    ['Potència mitjana','P = W / t','Amb W en joules i t en segons, P es mesura en watts.'],
    ['Rendiment','η = Wútil / Wconsumit · 100','També es pot calcular amb potències útil i consumida mesurades en el mateix interval.'],
    ['Avantatge mecànic','i = R / F','La relació entre la força resistent R i l’aplicada F és adimensional.']
  ];
  return head('Autoaprenentatge','Aprèn i consulta','Llegeix l’exemple i fes servir la taula per decidir quina relació necessites en cada prova.') +
    box('read','Idees essencials','Força, distància i energia','<p>Una màquina simple pot canviar la direcció de la força o intercanviar força per distància. En una màquina ideal es conserva el treball. En una màquina real, una part de l’energia es dissipa, per exemple, a causa del fregament.</p><p>Una palanca és de primer gènere si el fulcre és al mig (tisores), de segon si la càrrega és al mig (carretó) i de tercer si la força aplicada és al mig (pinces de depilar).</p>') +
    box('example','Exemple resolt','La mateixa caixa per una rampa', '<p>Volem pujar una càrrega de 180 N fins a 1 m per una rampa de 3 m. Com que F · L = R · h, obtenim F = 180 × 1 / 3 = <strong>60 N</strong>. El treball útil és 180 × 1 = 180 J. Si el muntatge real ha consumit 225 J, el rendiment és 180 / 225 × 100 = <strong>80%</strong>.</p><p>Si la maniobra real dura 15 s, la potència útil mitjana és 180 / 15 = <strong>12 W</strong>.</p>') +
    box('read','Formulari','Relacions per als laboratoris', `<p>Per obtenir joules, converteix les distàncies a metres. Quan compares dos braços, radis o longituds en una mateixa equació, pots treballar en cm o mm si els expresses tots en la mateixa unitat. En les fórmules, F és la força aplicada i R la força resistent.</p><div class="table-wrap"><table><thead><tr><th scope="col">Concepte</th><th scope="col">Relació</th><th scope="col">Significat</th></tr></thead><tbody>${[...basics,...formulas].map(([name,f,meaning]) => `<tr><th scope="row">${name}</th><td>${f}</td><td>${meaning}</td></tr>`).join('')}</tbody></table></div>`) +
    `<div class="toolbar">${btn('#formules','Practica les fórmules')}${btn('#laboratori','Prova els laboratoris')}</div>`;
}

function control([id,label,min,max,step,value,unit]) {
  if (Array.isArray(min)) {
    return `<label for="control-${id}">${label}</label><select id="control-${id}" name="${id}">${min.map(([v,t]) => `<option value="${v}"${Number(v) === max ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  }
  return `<label for="control-${id}">${label} · <span data-value="${id}">${nf.format(value)} ${unit}</span></label><input id="control-${id}" name="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
}

function labPage(lab) {
  const next = labs[labs.indexOf(lab)+1];
  return head('Laboratori guiat',lab.title,lab.question) +
    `<nav class="lab-tabs" aria-label="Tria un laboratori">${labs.map(l => `<a class="btn secondary small"${lab.id === l.id ? ' aria-current="page"' : ''} href="#lab/${l.id}">${l.title}</a>`).join('')}</nav>` +
    box('read','Prepara la prova','Què estem modelitzant?',`<p>${lab.idea}</p><p><strong>${lab.formula}</strong></p><p>Model ideal en equilibri o a velocitat constant, amb fregament nul i sense comptar el pes dels components.</p>`) +
    box('experiment','1 · Prediu','Abans de tocar els controls',`<p>${lab.fixed} Comença amb les proves A, B i C. Després prova què passa quan canvies els altres controls.</p>${note(lab.id+'-pred','Què passarà en cada comparació? Justifica la teva predicció.')}`) +
    box('practice','2 · Experimenta','Prepara i compara les proves',`<p>Prepara una configuració amb els botons o ajusta els controls a mà. Calcula què hauries d’obtenir i compara-ho amb la lectura del model.</p><div class="table-wrap"><table><thead><tr><th scope="col">Prova</th><th scope="col">Controls del muntatge</th><th scope="col">Acció</th></tr></thead><tbody>${investigations[lab.id].map(([letter,title,changes],i) => `<tr><th scope="row">${letter} · ${title}</th><td>${conditions(lab, {...defaults(lab), ...changes})}</td><td><button type="button" class="btn secondary small" data-prepare="${i}">Prepara ${letter}</button></td></tr>`).join('')}</tbody></table></div>`) +
    `<section class="lab-grid"><div class="lab-visual"><figure><div id="lab-diagram"></div><figcaption>Esquema del muntatge. Les proporcions són orientatives.</figcaption></figure></div><form id="simulation" class="lab-controls"><h2 id="simulator-title" tabindex="-1">Simulador</h2><p id="current-trial"></p>${lab.controls.map(control).join('')}<div class="lab-result"><output id="lab-result" aria-live="polite"></output></div><div class="toolbar"><button type="button" class="btn" id="record-trial">Registra aquesta prova +</button><button type="reset" class="btn secondary">Restaura els controls</button></div></form></section>` +
    box('experiment','3 · Registra','Compara les lectures desades',`<p>Cada registre desa tots els controls, els resultats i una imatge fixa de l’esquema. També pots registrar una configuració pròpia. Les proves queden disponibles al quadern.</p><p class="save-status" id="trial-status" role="status"></p><div id="trials"></div>${legacyReadings(lab).length ? `<details><summary>Lectures de la versió anterior</summary><ul>${legacyReadings(lab).map(row => `<li>${esc(row)}</li>`).join('')}</ul></details>` : ''}`) +
    box('practice','4 · Explica','Què demostren les dades?',`<p>${lab.reflect}</p><p>${comparisons[lab.id]}</p>${note(lab.id+'-ref','Respon amb un càlcul amb unitats i una comparació entre dues proves.')}<details><summary>Comprova les observacions</summary><p>${lab.check}</p></details><label class="check-label"><input type="checkbox" data-done="${lab.id}" ${state.done[lab.id] ? 'checked' : ''}> He revisat les mesures i la conclusió.</label>`) +
    (lab.extension ? box('example','Amplia','Reprodueix una prova a Momentor',`<p>${lab.extension}</p>${external(momentor,'Obre Momentor')}`) : '') +
    `<div class="toolbar">${next ? btn('#lab/'+next.id,'Següent · '+next.title) : btn('#formules','Practica les fórmules')}</div>`;
}

function defaults(lab) {
  return Object.fromEntries(lab.controls.map(([id,,min,max,,value]) => [id, Array.isArray(min) ? max : value]));
}

function conditions(lab, data) {
  return lab.controls.map(([id,label,min,,,,unit]) => {
    const value = Array.isArray(min) ? min.find(([v]) => Number(v) === data[id])[1] : `${nf.format(data[id])}${unit ? ' '+unit : ''}`;
    return `${label}: ${value}`;
  }).join(' · ');
}

function legacyReadings(lab) {
  return lab.trials.flatMap((label,i) => {
    const value = state.readings[lab.id+'-'+i];
    return value?.trim() ? [`${label} → ${value}`] : [];
  });
}

function trialTable(lab, removable = false) {
  const trials = state.trials[lab.id] || [];
  if (!trials.length) return '<p class="empty">Encara no has registrat cap prova amb el simulador.</p>';
  return `<div class="table-wrap"><table><thead><tr><th scope="col">Prova</th><th scope="col">Condicions</th><th scope="col">Resultat del model</th>${removable ? '<th scope="col">Acció</th>' : ''}</tr></thead><tbody>${trials.map((trial,i) => `<tr><th scope="row">${i+1} · ${esc(trial.label)}</th><td>${esc(trial.controls)}</td><td>${esc(trial.result)}${trialFigure(trial.image,i+1,esc)}</td>${removable ? `<td><button type="button" class="btn secondary small" data-remove="${i}" aria-label="Elimina la prova ${i+1}">Elimina</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

function bindLab(lab) {
  const form = document.querySelector('#simulation');
  const group = document.querySelector('#trials');
  const status = document.querySelector('#trial-status');
  const trials = state.trials[lab.id] ??= [];
  const title = document.querySelector('#current-trial');
  const presets = investigations[lab.id].map(([letter,name,changes]) => ({
    label: `${letter} · ${name}`, values: {...defaults(lab), ...changes}
  }));
  const readControls = () => Object.fromEntries([...new FormData(form)].map(([k,v]) => [k,Number(v)]));
  let current;
  form.addEventListener('submit', e => e.preventDefault());

  function update() {
    const data = readControls();
    const preset = presets.find(({values}) => Object.keys(data).every(key => data[key] === values[key]));
    title.textContent = preset?.label || 'Configuració pròpia';
    for (const [id,,,,,,unit] of lab.controls) {
      const label = form.querySelector(`[data-value="${id}"]`);
      if (label) label.textContent = `${nf.format(data[id])} ${unit}`;
    }
    document.querySelector('#lab-diagram').innerHTML = diagram(lab.id, data);
    const force = `${nf.format(lab.calculate(data))} N`;
    const extra = lab.extra?.(data);
    const second = extra ? `${nf.format(extra[1])} ${extra[2]}` : '';
    const result = `${lab.result}: ${force}${extra ? ` · ${extra[0]}: ${second}` : ''}`;
    current = {label:title.textContent, controls:conditions(lab,data), result};
    document.querySelector('#lab-result').innerHTML = `${lab.result} <strong>${force}</strong>${extra ? `<br>${extra[0]} <strong>${second}</strong>` : ''}`;
  }

  form.addEventListener('input', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  main.querySelectorAll('[data-prepare]').forEach(button => button.addEventListener('click', () => {
    for (const [key,value] of Object.entries(presets[button.dataset.prepare].values)) {
      form.elements.namedItem(key).value = value;
    }
    update();
    document.querySelector('#simulator-title').focus();
  }));
  const record = document.querySelector('#record-trial');
  record.addEventListener('click', () => {
    trials.push({...current, image:captureTrial(main)});
    save();
    group.innerHTML = trialTable(lab,true);
    status.textContent = `Prova ${trials.length} registrada al quadern.`;
  });
  group.addEventListener('click', ({target}) => {
    const remove = target.closest('[data-remove]');
    if (!remove) return;
    trials.splice(Number(remove.dataset.remove),1);
    save();
    group.innerHTML = trialTable(lab,true);
    status.textContent = 'Prova eliminada.';
    (group.querySelector('[data-remove]') || record).focus();
  });
  update();
  group.innerHTML = trialTable(lab,true);
}

function formulas() {
  return head('Pràctica autocorrectiva','Practica les fórmules','Omple els buits amb números. Llegeix les unitats al costat de cada camp. Pots usar coma o punt decimal. Si cal arrodonir, dona dos decimals.') +
    exercises.map(([title,scenario,equation,fields,hint],i) => box('practice','Exercici '+(i+1),title,`
      <p>${scenario}</p><p class="callout"><strong>${equation}</strong></p>
      <form class="formula-form" data-exercise="${i}">
        ${fields.map(([label,unit],j) => `<div class="question"><label for="f-${i}-${j}">${label}</label><input required inputmode="decimal" id="f-${i}-${j}" name="value-${j}" data-practice="${i}-${j}" aria-describedby="u-${i}-${j} e-${i}-${j}" value="${esc(state.practice[i+'-'+j])}"> <span id="u-${i}-${j}">${unit}</span><p class="feedback" role="status" id="e-${i}-${j}"></p></div>`).join('')}
        <button class="btn" type="submit">Comprova</button>
      </form><details><summary>Veure una pista</summary><p>${hint}</p></details><details><summary>Veure la solució</summary>
        <h3>Dades de l’enunciat</h3><p>${solutions[i].data}</p>
        <h3>Fórmula a fer servir</h3><p><strong>${solutions[i].formula}</strong></p>
        <h3>Càlculs</h3><ol>${solutions[i].steps.map(step => `<li>${step}</li>`).join('')}</ol>
      </details>`)).join('') +
    box('experiment','Revisió','Quin pas et costa més?',note('formules','Tria un error i explica com el corregiries en un problema nou.'));
}

function challenge() {
  return head('En parelles','Repte final','Dissenyeu una reacció en cadena que acabi fent una tasca útil. Ha de contenir tres màquines simples, com a mínim de dos tipus, i una ha de ser una palanca.') +
    box('experiment','Prototip digital','Dissenya, prova i afina',`<ol class="steps"><li>Trieu un objectiu del simulador, com ara marcar un gol o regar una planta. Esbosseu l’ordre de les peces i què activa cadascuna.</li><li>Construïu i engegueu la màquina. Identifiqueu on s’encalla. Reinicieu-la, canvieu una sola cosa i anoteu el resultat de la segona prova.</li><li>Amb el mode d’anàlisi, identifiqueu el fulcre, la càrrega i el punt on s’aplica la força. Dibuixeu la palanca i classifiqueu-la. Mesureu els braços amb la quadrícula i estimeu F per a una càrrega hipotètica de 40 N. Expliqueu per què l’impacte en el simulador pot diferir de l’equilibri estàtic.</li><li>Copieu l’enllaç de la màquina. Prepareu una captura o esquema amb les peces numerades i una explicació breu de què ha millorat entre les dues proves.</li></ol>${external(rube,'Obre el simulador de Rube Goldberg')}<p><small>Simulador de mfeu-edu. <a class="text-link" href="https://github.com/mfeu-edu/simulador-maquines-simples">Codi font i llicència</a>.</small></p>`) +
    box('practice','Lliurament','Què heu de poder demostrar?',`<ul class="steps"><li>La màquina completa la tasca i l’enllaç permet obrir-la.</li><li>L’esquema identifica tres màquines simples i com es transmet el moviment.</li><li>L’anàlisi de la palanca inclou gènere, braços, equació i unitats.</li><li>Les dues proves mostren què heu canviat i amb quina conseqüència.</li></ul>${note('repte','Desa l’enllaç, el càlcul de la palanca i la comparació de les proves.')}<p>Descarregueu el quadern i lliureu-lo amb l’esquema o la captura pel canal que indiqui el professorat.</p>${btn('#quadern','Revisa el quadern')}`);
}

function notebookEntries() {
  return [
    ['Idees inicials',state.notes.previ],
    ...labs.map(lab => {
      const rows = [
        ...legacyReadings(lab),
        ...(state.trials[lab.id] || []).map((t,i) => `${i+1}. ${t.label}\n${t.controls}\n${t.result}`)
      ];
      const prediction = state.notes[lab.id+'-pred'];
      const reflection = state.notes[lab.id+'-ref'];
      const lines = [prediction?.trim() && `Predicció\n${prediction}`, ...rows, reflection?.trim() && `Conclusió\n${reflection}`];
      return [lab.title,lines.filter(Boolean).join('\n\n')];
    }),
    ['Revisió de fórmules',state.notes.formules], ['Repte final',state.notes.repte], ['Reflexió final',state.notes.final]
  ].filter(([,value]) => value?.trim());
}

function notebook() {
  const entries = notebookEntries();
  return head('Evidències','El meu quadern','El quadern recull les teves prediccions, lectures i conclusions. En un ordinador compartit, descarrega una còpia abans de marxar.') +
    box('experiment','Reflexió individual','Què has après i què provaries ara?', `<p>Recupera la teva predicció inicial. Quina dada concreta et va fer canviar o confirmar la idea? Si haguessis de moure una càrrega real, quin límit tindries en compte i què voldries mesurar?</p>${note('final','Escriu la reflexió final.')}<div class="toolbar"><button id="download" class="btn" type="button">Descarrega el quadern (.txt)</button></div>`) +
    labs.filter(lab => state.trials[lab.id]?.length).map(lab => `<section class="notebook-entry"><h2>${lab.title} · Captures</h2>${trialTable(lab)}</section>`).join('') +
    (entries.length ? entries.map(([title,value]) => `<section class="notebook-entry"><h2>${title}</h2><pre>${esc(value)}</pre></section>`).join('') : '<p class="empty">Les evidències apareixeran aquí quan completis les primeres proves o escriguis una reflexió.</p>');
}

const pages = {inici:home,previ:previous,sessions:sessionPage,aprendre:learn,
  laboratori: () => head('Experimentació','Laboratoris','Canvia una variable, registra les proves i justifica què has observat.')+cards(),
  formules:formulas,repte:challenge,quadern:notebook};

function render() {
  const [route,id] = location.hash.slice(1).split('/');
  const lab = route === 'lab' && labs.find(l => l.id === id);
  const page = Object.hasOwn(pages,route) ? route : 'inici';
  const active = lab ? 'laboratori' : page;
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  main.innerHTML = lab ? labPage(lab) : pages[page]();
  if (lab) bindLab(lab);
  updateProgress();
}

main.addEventListener('input', ({target}) => {
  const {note,practice,done} = target.dataset;
  if (note) state.notes[note] = target.value;
  else if (practice) {
    state.practice[practice] = target.value;
    target.removeAttribute('aria-invalid');
    document.getElementById('e-'+practice).textContent = '';
  } else if (done) state.done[done] = target.checked;
  else return;
  save();
});

main.addEventListener('submit', event => {
  const i = event.target.dataset.exercise;
  if (i === undefined) return;
  event.preventDefault();
  exercises[i][3].forEach(([, ,answer],j) => {
    const input = event.target.elements.namedItem('value-'+j);
    const raw = input.value.trim();
    const numeric = /^-?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw);
    const correct = numeric && Math.abs(Number(raw.replace(',','.'))-answer) < .0051;
    input.setAttribute('aria-invalid',String(!correct));
    const feedback = document.getElementById(`e-${i}-${j}`);
    feedback.dataset.correct = String(correct);
    feedback.textContent = correct ? 'Correcte.' : 'Revisa el càlcul i les unitats. Pots obrir la pista i tornar-ho a provar.';
  });
});

main.addEventListener('click', ({target}) => {
  if (target.id !== 'download') return;
  const body = notebookEntries().map(([title,entry]) => title+'\n'+entry).join('\n\n');
  const url = URL.createObjectURL(new Blob(['SA2 · Màquines simples\n\n'+body], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.download = 'SA2-quadern-maquines-simples.txt';
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
});

window.addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  render();
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
});
render();
