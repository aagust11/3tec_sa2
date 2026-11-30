import { diagram, leverGenre } from './diagrams.js';
import { equations } from './math.js';

const names = ['Palanques','Polispasts','Torn','Rampa','Rampa amb Pitàgores','Cargol','Completa les fórmules'];
const symbol = {a:'d<sub>F</sub>',b:'d<sub>R</sub>',l:'ℓ'};
const show = key => symbol[key] || key;
const fmt = value => Number(value.toFixed(2)).toLocaleString('ca');
const rand = (a,b) => a+Math.floor(Math.random()*(b-a+1));
const pick = list => list[rand(0,list.length-1)];
const formulas = ['F · a = R · b','F = R','F · 2 · n = R','F · l = R · r','F · l = R · h','F · 2 · π · l = R · p','d₁ = d₂','d₁ = d₂ · 2 · n','W = F · d','P = W / t','η = ( Wᵤ / W𝒸 ) · 100','i = R / F','l² = h² + x²'];
const concepts = ['Palanca','Politja fixa','Polispast','Torn','Rampa','Cargol','Corda de la politja fixa','Corda del polispast','Treball','Potència','Rendiment','Avantatge mecànic','Pitàgores'];
const labels = { ...symbol, 'Wᵤ':'W<sub>u</sub>', 'W𝒸':'W<sub>c</sub>', 'l²':'ℓ²'};
const display = token => labels[token] || token;
const unit = {F:'N',R:'N',a:'cm',b:'cm',l:'cm',r:'cm',h:'cm',x:'cm',p:'mm',n:'politges'};

const isSymbol = token => !['·','=','/','(',')','+','2','100'].includes(token);
const normalizeSymbol = text => text.normalize('NFKC').toLowerCase().replace(/[\s_{}^]/g,'').replaceAll('π','pi').replaceAll('η','eta');
const canonicalToken = token => normalizeSymbol(display(token).replace(/<[^>]+>/g,''));

export function trainerPage() {
  return '<header class="page-head"><p class="eyebrow">Repàs de càlcul</p><h1>Entrena amb problemes</h1><p>Tria un aplicatiu. Cada exercici genera dades noves. Calcula amb tots els decimals i arrodoneix la resposta final a dues xifres decimals.</p></header><section class="article"><label for="trainer-mode">Aplicatiu </label><select id="trainer-mode">'+names.map((n,i)=>`<option value="${i}">${n}</option>`).join('')+'</select><div id="trainer-task"></div></section>';
}

export function bindTrainer() {
  const mode = document.querySelector('#trainer-mode');
  const task = document.querySelector('#trainer-task');
  let level = 'easy';
  function generate() {
    const index = Number(mode.value);
    let answers = [];
    let body, solution;
    if (index === 6) {
      const f = rand(0,formulas.length-1);
      const tokens = formulas[f].split(' ');
      const symbols = tokens.filter(isSymbol);
      const answer = pick(symbols);
      const blank = tokens.indexOf(answer);
      const easy = level === 'easy';
      const distractors = [...new Set(formulas.flatMap(formula => formula.split(' ')).filter(isSymbol))]
        .filter(token => canonicalToken(token) !== canonicalToken(answer));
      const choices = [answer];
      while (choices.length < 4) {
        const candidate = pick(distractors);
        if (!choices.some(token => canonicalToken(token) === canonicalToken(candidate))) choices.push(candidate);
      }
      for (let i = choices.length - 1; i > 0; i--) {
        const j = rand(0,i);
        [choices[i],choices[j]] = [choices[j],choices[i]];
      }
      const formula = tokens.map((token,i) => i === blank
        ? (easy ? '<span class="symbol-drop" id="symbol-drop">?</span>' : '<input id="symbol-input" name="symbol" aria-label="Símbol que falta" required autocomplete="off" autocapitalize="off" spellcheck="false">')
        : '<span>'+display(token)+'</span>').join(' ');
      task.innerHTML = `<form class="formula-form"><h2>Completa les fórmules</h2>
        <label for="formula-level">Nivell</label><select id="formula-level"><option value="easy">Fàcil</option><option value="normal">Normal</option></select>
        <h3>${concepts[f]}</h3><p>${easy ? 'Arrossega el símbol al buit o prem una de les quatre opcions.' : 'Escriu el símbol que falta. Pots escriure els subíndexs en línia (dF o df) i π com a pi.'}</p>
        <div class="symbol-equation">${formula}</div>
        ${easy ? '<div class="toolbar">'+choices.map((token,i) => `<button class="btn secondary" type="button" draggable="true" data-choice="${i}">${display(token)}</button>`).join('')+'</div>' : '<button class="btn" type="submit">Comprova</button>'}
        <p role="status"></p><button type="button" class="btn secondary" id="trainer-next">Nou exercici</button></form>
        <details><summary>Veure la solució</summary>${equations(tokens.map(display).join(' '))}</details>`;
      const select = task.querySelector('#formula-level');
      select.value = level;
      select.onchange = () => {level = select.value;generate();task.querySelector('#formula-level').focus();};
      const report = ok => {task.querySelector('[role=status]').textContent = ok ? 'Correcte!' : 'Aquest símbol no completa la relació. Torna-ho a provar.';};
      const drop = task.querySelector('#symbol-drop');
      const choose = i => {drop.innerHTML = display(choices[i]);report(choices[i] === answer);};
      if (easy) {
        for (const button of task.querySelectorAll('[data-choice]')) {
          button.onclick = () => choose(Number(button.dataset.choice));
          button.ondragstart = e => e.dataTransfer.setData('application/x-sa2-choice',button.dataset.choice);
        }
        drop.ondragover = e => e.preventDefault();
        drop.ondrop = e => {
          e.preventDefault();
          const raw = e.dataTransfer.getData('application/x-sa2-choice');
          if (/^[0-3]$/.test(raw)) choose(Number(raw));
        };
      }
      task.querySelector('form').onsubmit = e => {
        e.preventDefault();
        if (easy) return;
        const raw = task.querySelector('#symbol-input').value.trim();
        // In the winch formula R (load) and r (drum radius) are distinct.
        const caseMatters = symbols.includes('R') && symbols.includes('r') && ['R','r'].includes(answer);
        report(caseMatters ? raw === answer : normalizeSymbol(raw) === canonicalToken(answer));
      };
      task.querySelector('#trainer-next').onclick = generate;
      return;
    } else {
      const R = index===1 ? rand(2,12)*24 : rand(4,25)*10, n = rand(1,4), r = rand(1,4)*5, p = rand(1,6);
      const genre = rand(1,3), b = rand(2,8)*5;
      const a = genre===3 ? b/2 : b*rand(2,4);
      const h = rand(1,6)*3, x = h*4/3;
      const l = index===4 ? Math.hypot(x,h) : index===3 ? h*rand(2,5) : rand(3,8)*10;
      const advantage = [a/b,2*n,l/r,l/h,l/h,2*Math.PI*l*10/p][index];
      const values = {F:R/advantage,R,a,b,n,l,r,p,h,x};
      const keys = [['F','R','a','b'],['F','R','n'],['F','R','l','r'],['F','R','l','h'],['F','R','x','h'],['F','R','l','p']][index];
      const unknown = pick(index===4 ? ['F','R'] : keys);
      // Round the given force before solving so displayed data determine the answer.
      if (unknown!=='F') {
        values.F=Number(values.F.toFixed(2));
        const ratio=R/values.F;
        if(unknown==='R') values.R=values.F*advantage;
        else if(unknown==='a') values.a=ratio*b;
        else if(unknown==='b') values.b=a/ratio;
        else if(unknown==='l') values.l=ratio*([0,0,r,h,h,p/(20*Math.PI)][index]);
        else if(unknown==='r') values.r=l/ratio;
        else if(unknown==='h') values.h=l/ratio;
        else if(unknown==='p') values.p=20*Math.PI*l/ratio;
      }
      const fields = index===4 ? [['Longitud inclinada ℓ (cm)',l]] : [];
      fields.push([`${show(unknown)} (${unit[unknown]})`,values[unknown]],['Avantatge mecànic i',values.R/values.F]);
      const figures=[()=>leverGenre(genre),()=>diagram('polispast',{n}),()=>diagram('torn',{L:l,r}),()=>diagram('rampa',{L:4,h:1}),()=>diagram('rampa',{L:4,h:1}),()=>diagram('cargol',{r:l,p})];
      body=`<div class="lesson-sketch">${figures[index]()}</div><p>${keys.filter(k=>k!==unknown).map(k=>`${show(k)} = ${fmt(values[k])} ${unit[k]}`).join(' · ')}</p>${index===4?'<p>x és la base horitzontal. Calcula primer la longitud inclinada amb Pitàgores.</p>':''}${index===5?'<p>Expressa el braç de la clau i el pas en la mateixa unitat.</p>':''}`;
      if(index===0){body+='<label>Gènere de la palanca<select name="answer" required><option value="">Tria</option><option>Primer</option><option>Segon</option><option>Tercer</option></select></label>';answers.push(['Primer','Segon','Tercer'][genre-1]);}
      for(const [label,value] of fields){body+=`<label class="note-label">${label} <input required name="answer" inputmode="decimal"></label>`;answers.push(value);}
      const formula=[0,2,3,4,4,5][index];
      solution = '<h3>Dades de l’enunciat</h3>'+equations(keys.filter(k=>k!==unknown).map(k=>show(k)+' = '+fmt(values[k])+' '+unit[k]).join('; '))+'<h3>Fórmula a fer servir</h3>'+equations((index===4?'ℓ² = x² + h²; ':'')+formulas[formula].split(' ').map(display).join(' ')+'; i = R / F')+'<h3>Càlculs</h3>';
      const v=k=>fmt(values[k]);
      const expr = [
        {F:`${v('R')} × ${v('b')} / ${v('a')}`,R:`${v('F')} × ${v('a')} / ${v('b')}`,a:`${v('R')} × ${v('b')} / ${v('F')}`,b:`${v('F')} × ${v('a')} / ${v('R')}`},
        {F:`${R} / (2 × ${n})`,R:`${v('F')} × 2 × ${n}`,n:`${R} / (2 × ${v('F')})`},
        ...[r,h,h,p].map((small,j)=>{const factor=j===3?20*Math.PI:1;const arm=factor===1?v('l'):`(2π × 10 × ${v('l')})`;return {F:`${R} × ${small} / ${arm}`,R:`${v('F')} × ${arm} / ${small}`,l:`${R} × ${small} / (${v('F')}${j===3?' × 2π × 10':''})`,[['r','h','h','p'][j]]:`${v('F')} × ${arm} / ${R}`};})
      ][index];
      const relation = value => Math.abs(value - Number(value.toFixed(2))) < 1e-10 ? '=' : '≈';
      const value = values[unknown];
      const ratio = values.R / values.F;
      const steps = [];
      if (index === 4) steps.push(`ℓ = √(${fmt(x)}² + ${fmt(h)}²) = ${fmt(l)} cm`);
      steps.push(`${show(unknown)} = ${expr[unknown]} ${relation(value)} ${fmt(value)} ${unit[unknown]}`);
      steps.push(`i = R / F ${relation(values.F) === '=' && relation(values.R) === '=' ? '=' : '≈'} ${v('R')} / ${v('F')} ${relation(ratio) === '=' && relation(values.F) === '=' && relation(values.R) === '=' ? '=' : '≈'} ${fmt(ratio)}`);
      solution += equations(steps.join('; '));
    }
    task.innerHTML=`<form class="formula-form"><h2>${names[index]}</h2>${body}<div class="toolbar"><button class="btn">Comprova</button><button type="button" class="btn secondary" id="trainer-next">Nou exercici</button></div><p role="status"></p></form><details><summary>Veure la solució</summary>${solution}</details>`;
    task.querySelector('form').onsubmit=e=>{e.preventDefault();const inputs=[...task.querySelectorAll('[name=answer]')];let passed=0;inputs.forEach((input,i)=>{const raw=input.value.trim().replace(',','.');const ok=typeof answers[i]==='string'?raw===answers[i]:/^[0-9]+(?:\.[0-9]+)?$/.test(raw)&&Math.abs(Number(raw)-answers[i])<=.00501;input.setAttribute('aria-invalid',String(!ok));if(ok)passed++;});task.querySelector('[role=status]').textContent=passed===answers.length?'Correcte!':`${passed} de ${answers.length} respostes correctes. Revisa els camps marcats.`;};
    task.querySelector('#trainer-next').onclick=generate;

  }
  mode.onchange=generate;generate();
}
