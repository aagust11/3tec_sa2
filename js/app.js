import { installSitesExport } from './sites-export.js';
import { recordAttempt, savedReview, journalHTML, copyJournal, exportJournal } from './journal.js';
import { trainerPage, bindTrainer } from './trainer.js';
import { equations, calculation } from './math.js';
import { lessons, problemSketch, compound, compoundSketch } from './lessons.js';
import { formulaExercise } from './variants.js';
import { labs, sessions, exercises, solutions, investigations, comparisons, momentor, rube } from './content.js';
import { diagram, leverGenre, wedge } from './diagrams.js';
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
state.variants ??= {};

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));
const formatControlText = value => esc(value).replace(/\bd([FR])\b/g, 'd<sub>$1</sub>');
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

const priorQuestions = [
  [
    "Massa i pes",
    "Una caixa de llibres té una massa de 18 kg. A la Terra, cada quilogram pesa uns 10 N. Calcula el pes de la caixa i escriu-ne la unitat.",
    "El pes és aproximadament 180 N. Els kg mesuren massa i els N mesuren força.",
    "<rect x='97' y='16' width='104' height='37'/><text x='149' y='40'>18 kg</text><path d='M149 55v20l-5-5m5 5 5-5'/><text x='204' y='76'>Pes?</text>"
  ],
  [
    "Palanca",
    "Vols aixecar una pedra empenyent cap avall l’altre extrem d’una barra. Pots posar el bloc de suport a A o a B. Amb quina posició hauràs de fer menys força amb les mans? Per què?",
    "A la posició A, més a prop de la pedra. Així la distància del bloc a les mans és més gran i la distància del bloc a la pedra és més petita.",
    "<path d='M31 48h238m-192 4-10 15h20zm147 0-10 15h20zM246 17v24l-5-5m5 5 5-5'/><text x='53' y='36'>Pedra</text><text x='77' y='84'>A</text><text x='214' y='84'>B</text><text x='247' y='14'>Mans</text>"
  ],
  [
    "Rampa",
    "Has de pujar la mateixa caixa fins a una plataforma d’1 m d’alçada. La rampa A fa 2 m de llarg i la B en fa 4 m. Mesurem la llargada sobre el pendent, des del peu de la rampa fins a la plataforma (la hipotenusa del triangle). Si ignorem el fregament, amb quina faràs menys força? Amb quina caminaràs més metres?",
    "Amb la rampa B (4 m de pendent) faràs menys força i recorreràs més distància. Totes dues pugen 1 m en vertical.",
    "<path d='M12 72h90V20zM128 72h172V20z'/><text x='49' y='38'>A · 2 m</text><text x='208' y='38'>B · 4 m</text><text x='115' y='60'>1 m</text><text x='314' y='60'>1 m</text>"
  ],
  [
    "Politja fixa",
    "La politja està subjecta a la biga i no es mou. La galleda penja d’un extrem de la corda. Tu estires l’altre extrem cap avall. Cap on va la galleda? Si la corda i la roda no freguen, fas menys força que si aixequessis la galleda directament?",
    "La galleda puja. La politja fixa canvia la direcció de la força. En el model ideal, has de fer una força igual al pes de la galleda.",
    "<path d='M116 9h70m-35 0v15M132 64V39a19 19 0 0 1 38 0v25m-5-5 5 5 5-5'/><circle cx='151' cy='39' r='14'/><rect x='119' y='64' width='26' height='17'/><text x='81' y='78'>Galleda</text><text x='224' y='62'>Estires avall</text>"
  ],
  [
    "Torn i cargol",
    "Al torn del pou, la maneta llarga deixa la mà més lluny de l’eix. Amb quina maneta hauràs de fer menys força per aixecar la mateixa galleda? Ara pensa en un serjant: quan gires el cargol per subjectar un tauló, cap on avança la punta?",
    "Amb la maneta llarga hauràs de fer menys força. La punta del cargol avança en línia recta cap al tauló quan l’estrenys.",
    "<circle cx='39' cy='33' r='12'/><circle cx='108' cy='33' r='12'/><path d='M39 33h21v8m48-8h43v8M222 11v48m-13-48h26m-22 13h18m-18 9h18m-18 9h18'/><rect x='195' y='65' width='54' height='9'/><text x='42' y='83'>Curta</text><text x='120' y='83'>Llarga</text><text x='280' y='73'>Tauló</text>"
  ],
  [
    "Treball i potència",
    "L’Aina puja una caixa del terra fins a un prestatge en 5 segons. En Pol fa el mateix amb la mateixa caixa, però triga 10 segons. Qui fa més treball útil sobre la caixa? Qui fa el mateix treball en menys temps?",
    "Tots dos fan el mateix treball útil perquè la caixa puja la mateixa alçada. L’Aina tarda la meitat i, per tant, desenvolupa el doble de potència útil mitjana.",
    "<path d='M25 29h100M25 67h100M190 29h100m-100 38h100M75 61V36l-5 5m5-5 5 5m160 20V36l-5 5m5-5 5 5'/><text x='75' y='19'>Aina · 5 s</text><text x='240' y='19'>Pol · 10 s</text><text x='158' y='85'>Mateixa alçada</text>"
  ],
  [
    "Força i treball",
    "Has de posar una caixa sobre una taula. Pots aixecar-la en vertical o empènyer-la per una rampa. Per la rampa llisa fas menys força però recorres més metres. Creus que fas menys treball si ignorem el fregament? Què canviaria si la rampa fregués molt?",
    "Sense fregament, el treball és el mateix: la disminució de força es compensa amb un recorregut més llarg. Si hi ha fregament, cal aportar més treball per arribar a la mateixa alçada.",
    "<path d='M35 44h70m-70 2v31m70-31v31m-23-4V48l-4 4m4-4 4 4M169 77l106-33h33m-33 2v31m33-31v31'/><text x='75' y='30'>En vertical</text><text x='232' y='30'>Per la rampa</text>"
  ]
];

function previous() {
  const questions = priorQuestions.map(([title,question,answer,sketch], i) =>
    box('practice','Pregunta '+(i+1),title,`<p>${question}</p>
      <svg aria-hidden="true" viewBox="0 0 330 90" style="display:block;width:100%;max-width:440px;margin:12px auto;color:var(--ink)">
        <g fill="none" stroke="currentColor" stroke-width="1.5" style="font:12px system-ui;text-anchor:middle">${sketch.replaceAll('<text ', '<text fill="currentColor" stroke="none" ')}</g>
      </svg>
      ${note('previ-'+i,'La meva resposta i el perquè')}
      <details><summary>Comprova la teva idea</summary><p>${answer}</p></details>`)
  ).join('');
  return head('Abans de començar','Què en sabem?','Dedica uns 15 minuts a fer les teves prediccions. Escriu què creus que passarà i per què abans d’obrir l’explicació.') +
    (state.notes.previ ? box('practice','Resposta desada','Les meves primeres idees',note('previ','Resposta de l’activitat inicial')) : '') +
    questions +
    box('practice','Torna-hi després dels laboratoris','Quina idea has canviat?',note('previ-reflexio','Tria una predicció i explica què t’ha fet confirmar-la o canviar-la.')) +
    btn('#aprendre','Continua a Aprèn i consulta');
}

function sessionPage() {
  return head('Pla de treball','Sessions','Vuit sessions orientatives de 50 minuts. A cada laboratori, registra la predicció, els resultats i una conclusió pròpia.') +
    `<div class="session-list">${sessions.map(([title,body,href],i) => `<a class="card session-card" href="${href}"><span class="number">${i+1}</span><div><h2>${title}</h2><p>${body}</p></div><span aria-hidden="true">→</span></a>`).join('')}</div>`;
}

function formulaReference() {
  const formulas = labs.map(l => [l.title,l.formula,l.idea]);
  const basics = [
    ['Pes','R = m · g','Mesura la massa en kg. A la Terra, g ≈ 9,81 N/kg.'],
    ['Treball','W = F · d','Quan la força és constant i paral·lela al moviment. F en N, d en m i W en J.'],
    ['Potència mitjana','P = W / t','Amb W en joules i t en segons, P es mesura en watts.'],
    ['Rendiment','η = W<sub>u</sub> / W<sub>c</sub> · 100','W<sub>u</sub> és el treball útil i W<sub>c</sub> el treball consumit. També es pot calcular amb les potències útil i consumida del mateix interval.'],
    ['Avantatge mecànic','i = R / F','La relació entre la força resistent R i l’aplicada F és adimensional.']
  ];
  return head('Autoaprenentatge','Formulari de consulta','Fes servir la taula per decidir quina relació necessites en cada prova.') +
    box('read','Idees essencials','Força, distància i energia','<p>Una màquina simple pot canviar la direcció de la força o intercanviar força per distància. En una màquina ideal es conserva el treball. En una màquina real, una part de l’energia es dissipa, per exemple, a causa del fregament.</p><p>Una palanca és de primer gènere si el fulcre és al mig (tisores), de segon si la càrrega és al mig (carretó) i de tercer si la força aplicada és al mig (pinces de depilar).</p>') +
    box('example','Exemple resolt','La mateixa caixa per una rampa', '<p>Volem pujar una càrrega de 180 N fins a 1 m per una rampa de 3 m. Com que F · ℓ = R · h, obtenim F = 180 × 1 / 3 = <strong>60 N</strong>. El treball útil és 180 × 1 = 180 J. Si el muntatge real ha consumit 225 J, el rendiment és 180 / 225 × 100 = <strong>80%</strong>.</p><p>Si la maniobra real dura 15 s, la potència útil mitjana és 180 / 15 = <strong>12 W</strong>.</p>') +
    box('read','Formulari','Relacions per als laboratoris', `<p>Per obtenir joules, converteix les distàncies a metres. Quan compares dos braços, radis o longituds en una mateixa equació, pots treballar en cm o mm si els expresses tots en la mateixa unitat. En les fórmules, F és la força aplicada i R la força resistent.</p><div class="table-wrap"><table><thead><tr><th scope="col">Concepte</th><th scope="col">Relació</th><th scope="col">Significat</th></tr></thead><tbody>${[...basics,...formulas].map(([name,f,meaning]) => `<tr><th scope="row">${name}</th><td>${equations(f)}</td><td>${meaning}</td></tr>`).join('')}</tbody></table></div>`) +
    `<div class="toolbar">${btn('#formules','Practica les fórmules')}${btn('#laboratori','Prova els laboratoris')}</div>`;
}

function worked(problem, sketch = '') {
  return `<h3>Dades de l’enunciat</h3><p>${problem.data}</p>${sketch}
    <h3>Fórmula a fer servir</h3>${equations(problem.formula)}
    <h3>Càlculs</h3><ol>${problem.steps.map(step=>`<li>${calculation(step)}</li>`).join('')}</ol>
    ${problem.meaning ? `<p><strong>Interpretació</strong> ${problem.meaning}</p>` : ''}`;
}

function learn() {
  return head('Autoaprenentatge','Aprèn i consulta','Comença amb un objecte quotidià. Aprèn a plantejar un problema amb un exemple complet i intenta el següent amb menys ajuda.') +
    `<div class="cards">${lessons.map(lesson=>`<a class="card" href="#tema/${lesson.id}"><h3>${lesson.title}</h3><p>${lesson.object}</p><div class="card-foot"><strong>Obre la lliçó →</strong></div></a>`).join('')}</div>` +
    `<div class="toolbar">${btn('#formulari','Consulta el formulari')}${btn('#compostes','Estudia una màquina composta')}</div>`;
}

function lessonPage(lesson) {
  const [example,guided,independent] = lesson.problems;
  const sketch = `<div class="lesson-sketch">${lesson.sketch()}</div>`;
  return head('Lliçó',lesson.title,lesson.object) +
    box('read','Observa','Com funciona?',`${sketch}<p>${lesson.theory}</p><p>${lesson.key}</p>
      <details><summary>${lesson.check[0]}</summary><p>${lesson.check[1]}</p></details>`) +
    (lesson.id === 'palanca' ? leverComparison() : '') +
    (lesson.id === 'roda' ? pulleyLesson() : '') +
    (lesson.id === 'pla' ? wedgeActivity() : '') +
    box('example','Exemple complet','Del dibuix al resultat',`<p>${example.scenario}</p>${worked(example,problemSketch(lesson,0))}`) +
    box('practice','Problema guiat','Aïlla la incògnita',`<p>${guided.scenario}</p><p>Escriu les dades, fes un esquema i aïlla la incògnita abans de substituir.</p>
      ${note('guiat-'+lesson.id,'El meu plantejament i resultat')}
      <details><summary>Veure una pista</summary><p>Recupera la relació de l’exemple. Localitza la incògnita i desfés les operacions que la relacionen amb les dades.</p></details>
      <details><summary>Veure la solució</summary>${worked(guided,problemSketch(lesson,1))}</details>`) +
    box('practice','Problema autònom','Tria com el resoldràs',`<p>${independent.scenario}</p>
      ${note('autonom-'+lesson.id,'Dades i esquema, fórmula, càlculs i interpretació')}
      <details><summary>Veure la solució</summary>${worked(independent,problemSketch(lesson,2))}</details>`) +
    `<div class="toolbar">${btn(lesson.lab,'Ves al laboratori')}${btn('#formules','Practica amb més exercicis')}${lesson.id === 'roda' ? btn('#lab/torn','Obre el torn')+btn('#lab/polispast','Obre el polispast') : ''}${lesson.id === 'pla' ? btn('#lab/cargol','Obre el cargol') : ''}</div>`;
}

function pulleyLesson() {
  return box('read','Roda i eix','La politja fixa i la politja mòbil',`
    <p>Una politja és una roda amb una canal per on passa una corda. En un pou, una politja fixa et permet estirar cap avall mentre la galleda puja. En una grua, una politja mòbil puja amb la càrrega i reparteix el pes entre els trams de corda que la sostenen.</p>
    <p>Fem servir d<sub>1</sub> per a la distància de corda estirada i d<sub>2</sub> per a la distància que puja la càrrega.</p>
    <div class="pulley-comparison">
      <figure><h3>Politja fixa</h3>${diagram('politja',{k:1,highlight:true})}<figcaption>L’eix queda subjecte al suport. Un sol tram sosté la càrrega, marcat en taronja. Estires amb una força igual al pes i reculls tanta corda com puja la càrrega.</figcaption>${equations('F = R; d<sub>1</sub> = d<sub>2</sub>')}</figure>
      <figure><h3>Politja mòbil</h3>${diagram('politja',{k:2,highlight:true})}<figcaption>L’eix puja amb la càrrega. Dos trams la sostenen, marcats en taronja. Fas la meitat de força i estires el doble de corda. Pots afegir una politja fixa per estirar cap avall mantenint el mateix avantatge.</figcaption>${equations('F = R / 2; d<sub>1</sub> = 2 · d<sub>2</sub>')}</figure>
    </div>
    <details><summary>Exemple resolt · Elevar 120 N fins a 1 m</summary>${worked({
      data:'Càrrega R = 120 N i alçada d<sub>2</sub> = 1 m. Comparem un muntatge fix i un de mòbil. Busquem la força F i la longitud de corda.',
      formula:'F = R; d<sub>1</sub> = d<sub>2</sub>; F = R / 2; d<sub>1</sub> = 2 · d<sub>2</sub>',
      steps:['F = 120 N / 1 = 120 N; d<sub>1</sub> = 1 · 1 m = 1 m.', 'F = 120 N / 2 = 60 N; d<sub>1</sub> = 2 · 1 m = 2 m.'],
      meaning:'En tots dos casos, el treball ideal és 120 J. Canviar el muntatge permet repartir l’esforç al llarg de més recorregut.'
    })}</details>
    <details><summary>Si la càrrega puja 2 m amb la politja mòbil, quanta corda has d’estirar?</summary><p>Has d’estirar 4 m de corda. La força és la mateixa que quan pujava només 1 m si el pes i el muntatge es mantenen.</p></details>
    ${btn('#lab/politja','Compara els muntatges al simulador')}`);
}

function leverComparison() {
  return box('experiment','Compara','Els tres gèneres de palanca',`
    <label for="lever-genre">Objecte</label>
    <select id="lever-genre"><option value="1">Tisores</option><option value="2">Carretó</option><option value="3">Pinces de depilar</option></select>
    <div id="lever-figure" class="lesson-sketch">${leverGenre(1)}</div>
    <label for="lever-middle">Què queda al mig?</label>
    <select id="lever-middle"><option value="">Tria un element</option><option value="1">Fulcre</option><option value="2">Càrrega</option><option value="3">Força aplicada</option></select>
    <button class="btn small" type="button" id="check-lever">Comprova</button><p id="lever-feedback" role="status"></p>`);
}

function wedgeActivity() {
  return box('experiment','Activitat curta','Falques de 20° i 45°',`<div class="lesson-sketch">${wedge(20)}${wedge(45)}</div>
    <p>Imagina que totes dues avancen el mateix tros dins la fusta. Indica cap on es mou la falca i cap on empeny cadascuna de les dues cares. Quina obrirà més la fusta amb el mateix avanç?</p>
    ${note('falca','Predicció i justificació')}
    <details><summary>Comprova l’explicació</summary><p>La falca avança endavant i les seves cares separen el material transversalment. Amb el mateix avanç, la de 45° obre més el material. La força real també depèn del fregament i de la fusta.</p></details>`);
}

function compoundPage() {
  return head('Aplicació','Màquines compostes','Segueix el camí de la força i resol el muntatge etapa per etapa.') +
    box('example','Exemple resolt','Una rampa amb un polispast',`<p>${compound.scenario}</p>${worked(compound,compoundSketch)}`) +
    box('practice','Aplica-ho','Canvia el nombre de trams',`<p>Amb la mateixa caixa i rampa, què passa si el polispast té sis trams de suport?</p>${note('compostes','Calcula la força i la corda que cal estirar. Compara amb quatre trams.')}
      <details><summary>Veure la solució</summary>${worked({data:'R = 240 N, h = 1 m, ℓ = 4 m i n = 3. Busquem F i d<sub>1</sub>.',formula:'F<sub>r</sub> = R·h/ℓ; F = F<sub>r</sub>/(2·n); d<sub>1</sub> = d<sub>2</sub>·2·n.',steps:['F<sub>r</sub> = 240 N · 1 m / 4 m = 60 N.','F = 60 N / 6 = 10 N i d<sub>1</sub> = 4 m · 2 · 3 = 24 m.'],meaning:'Amb més trams, baixa la força i augmenta la corda. El treball ideal es manté en 240 J.'})}</details>`) + btn('#repte','Aplica-ho al repte final');
}

function individual() {
  return head('Tancament','Comprovació individual','Respon pel teu compte després del repte en parelles. Fes servir les teves proves per justificar el que diries d’una màquina real.') +
    box('practice','Identifica','Un carretó carregat',`<p>Quin gènere de palanca és? Indica què queda al mig i on actuen el fulcre, la força i la càrrega.</p>${note('individual-objecte','Classificació i justificació')}`) +
    box('practice','Calcula','Troba l’alçada',`<p>Una força de 50 N empeny una caixa de 200 N per una rampa ideal de 4 m. A quina alçada arriba?</p>${note('individual-calcul','Dades i esquema, fórmula, càlculs i interpretació')}`) +
    box('experiment','Reflexiona','Un límit del model',`<p>Si la rampa real és rugosa, què esperes que passi amb la força necessària? Relaciona un límit del model amb una diferència entre els càlculs d’equilibri i el que vau observar al repte de Rube Goldberg.</p>${note('individual-model','Límit del model i evidència del repte')}`) +
    `<details><summary>Revisa els criteris i les respostes</summary><p>Carretó de segon gènere, amb càrrega entre l’eix i les mans. Per trobar l’alçada, h = F·ℓ/R = 50 N · 4 m / 200 N = 1 m. Per la mateixa rampa, el fregament augmenta la força necessària. Al repte, els impactes i les acceleracions poden fer que el model d’equilibri sigui insuficient.</p></details>` + btn('#quadern','Revisa i descarrega les evidències');
}

function control([id,label,min,max,step,value,unit]) {
  if (Array.isArray(min)) {
    return `<label for="control-${id}">${label}</label><select id="control-${id}" name="${id}">${min.map(([v,t]) => `<option value="${v}"${Number(v) === max ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  }
  return `<label for="control-${id}">${formatControlText(label)} · <span data-value="${id}">${nf.format(value)} ${unit}</span></label><input id="control-${id}" name="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
}

function labComparison(lab) {
  return box('experiment','Compara dues proves','Què expliquen les teves dades?',`
    ${note(lab.id+'-canvi','Quines dues proves compares i quina variable has canviat?')}
    ${note(lab.id+'-constants','Quines variables has mantingut constants?')}
    ${note(lab.id+'-evidencia','Quins dos resultats amb unitats justifiquen la conclusió?')}`);
}

function rulerActivity() {
  return box('experiment','Experiment real','Un regle en equilibri',`
    <ol><li>Equilibra un regle sobre el seu centre amb un suport baix i estable. Usa volanderes iguals o monedes iguals.</li>
    <li>Posa dues volanderes a 5 cm d’un costat i una a 10 cm de l’altre. Observa si s’equilibra.</li>
    <li>Acosta la volandera de 10 a 5 cm, mantenint la resta. Observa cap on s’inclina.</li></ol>
    ${note('regle','Predicció, què has mesurat i en què coincideix o difereix del model ideal')}`);
}

function labPage(lab) {
  const next = labs[labs.indexOf(lab)+1];
  return head('Laboratori guiat',lab.title,lab.question) +
    `<nav class="lab-tabs" aria-label="Tria un laboratori">${labs.map(l => `<a class="btn secondary small"${lab.id === l.id ? ' aria-current="page"' : ''} href="#lab/${l.id}">${l.title}</a>`).join('')}</nav>` +
    box('read','Prepara la prova','Què estem modelitzant?',`<p>${lab.idea}</p>${equations(lab.formula)}${lab.id === 'politja' ? `<p>Amb politja mòbil i dos trams de suport:</p>${equations('F = R / 2; d<sub>1</sub> = 2 · d<sub>2</sub>')}` : ''}<p>Model ideal en equilibri o a velocitat constant, amb fregament nul i sense comptar el pes dels components.</p>`) +
    box('experiment','1 · Prediu','Abans de tocar els controls',`<p>${lab.fixed} Comença amb les proves A, B i C. Després prova què passa quan canvies els altres controls.</p>${note(lab.id+'-pred','Què passarà en cada comparació? Justifica la teva predicció.')}`) +
    box('practice','2 · Experimenta','Prepara i compara les proves',`<p>Prepara una configuració amb els botons o ajusta els controls a mà. Calcula què hauries d’obtenir i compara-ho amb la lectura del model.</p><div class="table-wrap"><table><thead><tr><th scope="col">Prova</th><th scope="col">Controls del muntatge</th><th scope="col">Acció</th></tr></thead><tbody>${investigations[lab.id].map(([letter,title,changes],i) => `<tr><th scope="row">${letter} · ${title}</th><td>${formatControlText(conditions(lab, {...defaults(lab), ...changes}))}</td><td><button type="button" class="btn secondary small" data-prepare="${i}">Prepara ${letter}</button></td></tr>`).join('')}</tbody></table></div>`) +
    `<section class="lab-grid"><div class="lab-visual"><figure><div id="lab-diagram"></div><figcaption>Esquema del muntatge. Les proporcions són orientatives.</figcaption></figure></div><form id="simulation" class="lab-controls"><h2 id="simulator-title" tabindex="-1">Simulador</h2><p id="current-trial"></p>${lab.id === 'politja' || lab.id === 'polispast' ? '<fieldset><legend>Assenyala els trams de suport</legend><p>Tria els trams d’esquerra a dreta que estiren de la càrrega o del bloc mòbil. Un desviament fix pot deixar un tram lliure que només canvia la direcció de tracció.</p><div id="rope-marks"></div><button class="btn small secondary" id="check-rope" type="button">Comprova els trams</button><p id="rope-feedback" role="status"></p></fieldset>' : ''}${lab.controls.map(control).join('')}<div class="lab-result"><output id="lab-result" aria-live="polite"></output></div><div class="toolbar"><button type="button" class="btn" id="record-trial">Registra aquesta prova +</button><button type="reset" class="btn secondary">Restaura els controls</button></div></form></section>` +
    box('experiment','3 · Registra','Compara les lectures desades',`<p>Cada registre desa tots els controls, els resultats i una imatge fixa de l’esquema. També pots registrar una configuració pròpia. Les proves queden disponibles al quadern.</p><p class="save-status" id="trial-status" role="status"></p><div id="trials"></div>${legacyReadings(lab).length ? `<details><summary>Lectures de la versió anterior</summary><ul>${legacyReadings(lab).map(row => `<li>${formatControlText(row)}</li>`).join('')}</ul></details>` : ''}`) +
    labComparison(lab) + (lab.id === 'palanca' ? leverComparison() + rulerActivity() : '') +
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
  return `<div class="table-wrap"><table><thead><tr><th scope="col">Prova</th><th scope="col">Condicions</th><th scope="col">Resultat del model</th>${removable ? '<th scope="col">Acció</th>' : ''}</tr></thead><tbody>${trials.map((trial,i) => `<tr><th scope="row">${i+1} · ${esc(trial.label)}</th><td>${formatControlText(trial.controls)}</td><td>${esc(trial.result)}${trialFigure(trial.image,i+1,esc)}</td>${removable ? `<td><button type="button" class="btn secondary small" data-remove="${i}" aria-label="Elimina la prova ${i+1}">Elimina</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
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
  let marked = [];
  let ropeKey;
  const ropeMarks = document.querySelector('#rope-marks');
  const ropeInputs = () => [...ropeMarks.querySelectorAll('input')];
  const ropeFeedback = document.querySelector('#rope-feedback');
  document.querySelector('#check-rope')?.addEventListener('click', () => {
    const selected = ropeInputs().filter(input=>input.checked).map(input=>Number(input.dataset.rope));
    const data = readControls();
    const supports = lab.id === 'polispast' ? 2*data.n : data.k;
    ropeFeedback.textContent = selected.length === supports && selected.every(i=>i < supports)
      ? `Correcte. Has identificat els ${supports} trams de suport.`
      : 'Repassa quins trams estiren directament de la càrrega o del bloc mòbil.';
  });
  form.addEventListener('submit', e => e.preventDefault());

  function update() {
    const data = readControls();
    const preset = presets.find(({values}) => Object.keys(data).every(key => data[key] === values[key]));
    title.textContent = preset?.label || 'Configuració pròpia';
    for (const [id,,,,,,unit] of lab.controls) {
      const label = form.querySelector(`[data-value="${id}"]`);
      if (label) label.textContent = `${nf.format(data[id])} ${unit}`;
    }
    if (ropeMarks) {
      const key = data.n ?? data.k;
      if (key !== ropeKey) {
        ropeKey = key;
        const total = lab.id === 'polispast' ? 2*data.n+1 : 2;
        let options = '';
        for (let i=0; i<total; i++) options += `<label class="check-label"><input type="checkbox" data-rope="${i}"> Tram ${i+1}</label>`;
        ropeMarks.innerHTML = options;
      }
      marked = ropeInputs().filter(input=>input.checked).map(input=>Number(input.dataset.rope));
      ropeFeedback.textContent = '';
    }
    document.querySelector('#lab-diagram').innerHTML = diagram(lab.id, {...data,marked,numbered:Boolean(ropeMarks)});
    const force = `${nf.format(lab.calculate(data))} N`;
    const extra = lab.extra?.(data);
    const second = extra ? `${nf.format(extra[1])} ${extra[2]}` : '';
    const result = `${lab.result}: ${force}${extra ? ` · ${extra[0]}: ${second}` : ''}`;
    current = {label:title.textContent, controls:conditions(lab,data), result};
    document.querySelector('#lab-result').innerHTML = `${lab.result} <strong>${force}</strong>${extra ? `<br>${extra[0]} <strong>${second}</strong>` : ''}`;
  }

  form.addEventListener('input', update);
  form.addEventListener('reset', () => { ropeKey = undefined; requestAnimationFrame(update); });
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

const exerciseAt = i => formulaExercise(i, Boolean(state.variants[i]), exercises, solutions);
const practiceKey = (i,j) => state.variants[i] ? `v-${i}-${j}` : `${i}-${j}`;

function formulas() {
  return head('Pràctica autocorrectiva','Practica les fórmules','Omple els buits amb números. Llegeix les unitats al costat de cada camp. Pots usar coma o punt decimal. Si cal arrodonir, dona dos decimals.') +
    btn('#entrena','Entrena amb problemes de dades aleatòries') +
    exercises.map((_,i) => {
      const {title,scenario,equation,fields,hint,solution} = exerciseAt(i);
      return box('practice',`Exercici ${i+1} · ${state.variants[i] ? 'Variant' : 'Original'}`,title,`
      <p>${scenario}</p>${equations(equation)}
      <form class="formula-form" data-exercise="${i}">
        ${fields.map(([label,unit],j) => `<div class="question"><label for="f-${i}-${j}">${label}</label><input required inputmode="decimal" id="f-${i}-${j}" name="value-${j}" data-practice="${i}-${j}" aria-describedby="u-${i}-${j} e-${i}-${j}" value="${esc(state.practice[practiceKey(i,j)])}"> <span id="u-${i}-${j}">${unit}</span><p class="feedback" role="status" id="e-${i}-${j}"></p></div>`).join('')}
        <button class="btn" type="submit">Comprova</button>
      </form><div class="toolbar"><button class="btn secondary small" type="button" data-variant="${i}" id="variant-${i}">${state.variants[i] ? 'Torna a l’original' : 'Nova variant'}</button></div>
      <details><summary>Veure una pista</summary><p>${hint}</p></details><details><summary>Veure la solució</summary>${worked(solution)}</details>`);
    }).join('') +
    box('experiment','Revisió','Quin pas et costa més?',note('formules','Tria un error i explica com el corregiries en un problema nou.'));
}

function challenge() {
  return head('En parelles','Repte final','Dissenyeu una reacció en cadena que acabi fent una tasca útil. Ha de contenir tres màquines simples, com a mínim de dos tipus, i una ha de ser una palanca.') +
    box('read','Prepara el repte','Segueix la força de peça en peça',`<p>Abans de construir, resol la combinació de rampa i polispast i identifica què connecta les dues etapes.</p>${btn('#compostes','Obre l’exemple de màquina composta')}`) +
    box('experiment','Prototip digital','Dissenya, prova i afina',`<ol class="steps"><li>Trieu un objectiu del simulador, com ara marcar un gol o regar una planta. Esbosseu l’ordre de les peces i què activa cadascuna.</li><li>Construïu i engegueu la màquina. Identifiqueu on s’encalla. Reinicieu-la, canvieu una sola cosa i anoteu el resultat de la segona prova.</li><li>Amb el mode d’anàlisi, identifiqueu el fulcre, la càrrega i el punt on s’aplica la força. Dibuixeu la palanca i classifiqueu-la. Mesureu els braços amb la quadrícula i estimeu F per a una càrrega hipotètica de 40 N. Expliqueu per què l’impacte en el simulador pot diferir de l’equilibri estàtic.</li><li>Copieu l’enllaç de la màquina. Prepareu una captura o esquema amb les peces numerades i una explicació breu de què ha millorat entre les dues proves.</li></ol>${external(rube,'Obre el simulador de Rube Goldberg')}<p><small>Simulador de mfeu-edu. <a class="text-link" href="https://github.com/mfeu-edu/simulador-maquines-simples">Codi font i llicència</a>.</small></p>`) +
    box('practice','Lliurament','Què heu de poder demostrar?',`<ul class="steps"><li>La màquina completa la tasca i l’enllaç permet obrir-la.</li><li>L’esquema identifica tres màquines simples i com es transmet el moviment.</li><li>L’anàlisi de la palanca inclou gènere, braços, equació i unitats.</li><li>Les dues proves mostren què heu canviat i amb quina conseqüència.</li></ul>${note('repte','Desa l’enllaç, el càlcul de la palanca i la comparació de les proves.')}<p>Descarregueu el quadern i lliureu-lo amb l’esquema o la captura pel canal que indiqui el professorat.</p>${btn('#individual','Fes la comprovació individual')}`);
}

function notebookEntries() {
  return [
    ['Idees inicials',state.notes.previ],
    ...priorQuestions.map(([title,question],i)=>['Què en sabem? · '+title,state.notes['previ-'+i] ? question+'\n'+state.notes['previ-'+i] : '']),
    ['Què en sabem? · Reflexió',state.notes['previ-reflexio']],
    ...labs.map(lab => {
      const rows = [
        ...legacyReadings(lab),
        ...(state.trials[lab.id] || []).map((t,i) => `${i+1}. ${t.label}\n${t.controls}\n${t.result}`)
      ];
      const prediction = state.notes[lab.id+'-pred'];
      const reflection = state.notes[lab.id+'-ref'];
      const lines = [prediction?.trim() && `Predicció\n${prediction}`, ...rows, ...[['canvi','Variable canviada'],['constants','Variables constants'],['evidencia','Evidències']].map(([key,label])=>state.notes[lab.id+'-'+key] && label+'\n'+state.notes[lab.id+'-'+key]), reflection?.trim() && `Conclusió\n${reflection}`];
      return [lab.title,lines.filter(Boolean).join('\n\n')];
    }),
    ...lessons.flatMap(({id,title})=>[[title+' · Problema guiat',state.notes['guiat-'+id]],[title+' · Problema autònom',state.notes['autonom-'+id]]]),
    ['Falca',state.notes.falca],['Pràctica amb el regle',state.notes.regle],['Màquines compostes',state.notes.compostes],
    ['Comprovació · Classificació',state.notes['individual-objecte']],['Comprovació · Càlcul',state.notes['individual-calcul']],['Comprovació · Model',state.notes['individual-model']],
    ['Revisió de fórmules',state.notes.formules], ['Repte final',state.notes.repte], ['Reflexió final',state.notes.final]
  ].filter(([,value]) => value?.trim());
}

function notebook() {
  const entries = notebookEntries();
  return head('Evidències','El meu quadern','El quadern recull les teves prediccions, lectures i conclusions. En un ordinador compartit, descarrega una còpia abans de marxar.') +
    box('experiment','Reflexió individual','Què has après i què provaries ara?', `<p>Recupera la teva predicció inicial. Quina dada concreta et va fer canviar o confirmar la idea? Si haguessis de moure una càrrega real, quin límit tindries en compte i què voldries mesurar?</p>${note('final','Escriu la reflexió final.')}<div class="toolbar"><button id="download" class="btn" type="button">Descarrega el quadern (.txt)</button></div>`) +
    box('practice','Historial','Problemes autocorregibles',`<p>L’HTML conserva un desplegable per problema. Pots obrir-lo o incrustar-ne el codi a Google Sites.</p><div class="toolbar"><button class="btn" id="copy-problems" type="button">Copia per a Google Sites</button><button class="btn secondary" id="export-problems" type="button">Descarrega HTML</button></div><p id="export-problems-status" role="status"></p><textarea id="export-problems-code" aria-label="Codi HTML per a Google Sites" hidden readonly></textarea>${journalHTML() || '<p>Els intents apareixeran quan comprovis un exercici.</p>'}`) +
    labs.filter(lab => state.trials[lab.id]?.length).map(lab => `<section class="notebook-entry"><h2>${lab.title} · Captures</h2>${trialTable(lab)}</section>`).join('') +
    (entries.length ? entries.map(([title,value]) => `<section class="notebook-entry"><h2>${title}</h2><pre>${formatControlText(value)}</pre></section>`).join('') : '<p class="empty">Les evidències apareixeran aquí quan completis les primeres proves o escriguis una reflexió.</p>');
}

const challengeGames = {
  palanques:'Palanques i equilibri',
  generes:'Gèneres de palanca',
  'pla-inclinat':'Pla inclinat',
  politges:'Politges i polispasts',
  torn:'Torn amb maneta',
};

function challengesPage(id) {
  const links = Object.entries(challengeGames).map(([key,title]) =>
    `<a class="btn ${key === id ? '' : 'secondary'}" href="#reptes/${key}"${key === id ? ' aria-current="page"' : ''}>${title}</a>`).join('');
  return head('Taller de màquines simples',challengeGames[id] || 'Reptes','Tria un joc i comprova les teves solucions. El registre de cada joc conserva l’última comprovació de cada repte.') +
    `<nav class="lab-tabs" aria-label="Jocs de reptes">${links}</nav>` +
    (Object.hasOwn(challengeGames,id) ? `<iframe id="challenge-frame" title="${challengeGames[id]}" src="taller/index.html?integrat=1&amp;joc=${id}" allow="clipboard-write"></iframe>` : '');
}

window.addEventListener('message', event => {
  const frame = document.querySelector('#challenge-frame');
  if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow) return;
  const message = event.data;
  if (message?.type === 'sa2-reptes-height' && Number.isFinite(message.height)) {
    frame.style.height = Math.min(150000,Math.max(240,message.height))+'px';
  }
  if (message?.type === 'sa2-reptes-route' && Object.hasOwn(challengeGames,message.tab)) {
    location.hash = 'reptes/' + message.tab;
  }
});

const fontKey = 'sa2-mida-lletra';
const fontControl = document.querySelector('#font-size-setting');
try { fontControl.value = localStorage.getItem(fontKey) || '0'; } catch {}
function applyFontSize() {
  const steps = Number(fontControl.value) || 0;
  document.documentElement.style.fontSize = `${100 + steps * 10}%`;
  document.documentElement.style.setProperty('--font-scale',String(1 + steps * .1));
}
fontControl.addEventListener('change', () => {
  applyFontSize();
  try { localStorage.setItem(fontKey,fontControl.value); }
  catch { document.querySelector('#storage-warning').hidden = false; }
});
applyFontSize();

const pages = {reptes:challengesPage,inici:home,previ:previous,sessions:sessionPage,aprendre:learn,
  laboratori: () => head('Experimentació','Laboratoris','Canvia una variable, registra les proves i justifica què has observat.')+cards(),
  entrena:trainerPage,formules:formulas,formulari:formulaReference,compostes:compoundPage,individual,repte:challenge,quadern:notebook};

function addSitesExport(lab, page) {
  const hasJournal = page === 'formules' || page === 'entrena' || page === 'quadern';
  if (!lab && !hasJournal && !main.querySelector('[data-note]')) return;

  mountSitesExport(() => {
    const sections = new Map();
    for (const input of page === 'quadern' ? [] : main.querySelectorAll('[data-note]')) {
      if (!input.value.trim()) continue;
      const section = input.closest('.idevice') || input.parentElement;
      const fields = sections.get(section) || [];
      fields.push(`<p><strong>${esc(input.labels[0]?.textContent || 'Resposta')}</strong></p><pre>${esc(input.value)}</pre>`);
      sections.set(section, fields);
    }
    const parts = [...sections].map(([section,fields]) => {
      const title = section.querySelector('h2')?.textContent || 'Resposta';
      const context = [...section.querySelectorAll('p, ol, ul, svg')].filter(el =>
        !el.closest('details, li, svg svg') && !el.matches('.device-kind, [role=status]') &&
        (el.tagName.toLowerCase() !== 'svg' || page === 'previ'));
      return `<details><summary>${esc(title)}</summary>${context.map(el =>
        el.tagName.toLowerCase() === 'svg' ? el.outerHTML : `<p>${esc(el.innerText)}</p>`
      ).join('')}${fields.join('')}</details>`;
    });
    if (lab && state.trials[lab.id]?.length) parts.push(`<details><summary>Proves del laboratori</summary>${trialTable(lab)}</details>`);
    if (hasJournal) parts.push(journalHTML(entry => page === 'quadern' || String(entry.id).startsWith('fixed-') === (page === 'formules'), false));
    if (page === 'quadern') {
      parts.push(...notebookEntries().map(([title,value])=>`<details><summary>${esc(title)}</summary><pre>${esc(value)}</pre></details>`));
      for (const item of labs.filter(item=>state.trials[item.id]?.length)) {
        parts.push(`<details><summary>${esc(item.title)} · Proves del laboratori</summary>${trialTable(item)}</details>`);
      }
    }
    return '<h1>'+esc(main.querySelector('h1').textContent)+'</h1>' +
      (parts.join('') || '<p>Encara no hi ha respostes o proves per copiar.</p>');
  });
}

function render() {
  const [route,id] = location.hash.slice(1).split('/');
  const lab = route === 'lab' && labs.find(l => l.id === id);
  const page = Object.hasOwn(pages,route) ? route : 'inici';
  const lesson = route === 'tema' && lessons.find(l=>l.id === id);
  const active = lab ? 'laboratori' : lesson || route === 'formulari' || route === 'compostes' ? 'aprendre' : page;
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  main.innerHTML = lab ? labPage(lab) : lesson ? lessonPage(lesson) : pages[page](id);
  if (lab) bindLab(lab);
  if (page === "entrena") bindTrainer();
  addSitesExport(lab, page);
  if (page === 'formules') main.querySelectorAll('[data-exercise]').forEach(form=>savedReview('fixed-'+practiceKey(form.dataset.exercise,0),form.parentElement));
  const genre = document.querySelector('#lever-genre');
  if (genre) {
    const middle = document.querySelector('#lever-middle');
    const feedback = document.querySelector('#lever-feedback');
    genre.addEventListener('change', () => {
      document.querySelector('#lever-figure').innerHTML = leverGenre(Number(genre.value));
      feedback.textContent = '';
      middle.value = '';
    });
    middle.addEventListener('change', () => { feedback.textContent = ''; });
    document.querySelector('#check-lever').addEventListener('click', () => {
      feedback.textContent = middle.value === genre.value
        ? `Correcte. És de ${['primer','segon','tercer'][Number(genre.value)-1]} gènere.`
        : 'Observa l’ordre dels tres elements a l’esquema.';
    });
  }
  updateProgress();
}

main.addEventListener('input', ({target}) => {
  const {note,practice,done} = target.dataset;
  if (note) state.notes[note] = target.value;
  else if (practice) {
    const [i,j] = practice.split('-');
    state.practice[practiceKey(i,j)] = target.value;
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
  const exercise = exerciseAt(i);
  const fields = exercise.fields.map(([label,unit,answer],j) => {
    const input = event.target.elements.namedItem('value-'+j);
    const raw = input.value.trim();
    const numeric = /^-?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw);
    const correct = numeric && Math.abs(Number(raw.replace(',','.'))-answer) < .0051;
    input.setAttribute('aria-invalid',String(!correct));
    const feedback = document.getElementById(`e-${i}-${j}`);
    feedback.dataset.correct = String(correct);
    feedback.textContent = correct ? 'Correcte.' : 'Revisa el càlcul i les unitats. Pots obrir la pista i tornar-ho a provar.';
    return {label,response:raw+' '+unit,ok:correct};
  });
  recordAttempt({id:'fixed-'+practiceKey(i,0),title:exercise.title+(state.variants[i]?' · Variant':' · Original'),
    prompt:`<p>${exercise.scenario}</p>${equations(exercise.equation)}`,solution:worked(exercise.solution)},fields,event.target.parentElement);
});

main.addEventListener('click', ({target}) => {
  const {variant} = target.dataset;
  if (variant !== undefined) {
    state.variants[variant] = !state.variants[variant];
    save();
    render();
    document.querySelector('#variant-'+variant).focus();
    return;
  }
  if (target.id === 'copy-problems') copyJournal();
  if (target.id === 'export-problems') exportJournal();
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
const mountSitesExport = installSitesExport(main,state,save);
render();

