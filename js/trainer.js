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

export function trainerPage() {
  return '<header class="page-head"><p class="eyebrow">Repàs de càlcul</p><h1>Entrena amb problemes</h1><p>Tria un aplicatiu. Cada exercici genera dades noves. Calcula amb tots els decimals i arrodoneix la resposta final a dues xifres decimals.</p></header><section class="article"><label for="trainer-mode">Aplicatiu </label><select id="trainer-mode">'+names.map((n,i)=>`<option value="${i}">${n}</option>`).join('')+'</select><div id="trainer-task"></div></section>';
}

export function bindTrainer() {
  const mode = document.querySelector('#trainer-mode');
  const task = document.querySelector('#trainer-task');
  let hard = false;
  function generate() {
    const index = Number(mode.value);
    let answers = [];
    let body, solution;
    if (index === 6) {
      const f = rand(0,formulas.length-1);
      const tokens = formulas[f].split(' ');
      const candidates = tokens.map((t,i)=>({t,i})).filter(({t})=>!['·','=','/','(',')','+','2','100','π'].includes(t));
      const hidden = [pick(candidates).i];
      if (hard) hidden.push(pick(candidates.filter(({i})=>i!==hidden[0])).i);
      const choices = [...new Set(formulas.flatMap(s=>s.split(' ')).filter(t=>!['·','=','/','(',')','+','2','100'].includes(t)))];
      body = `<label><input id="trainer-hard" type="checkbox" ${hard?'checked':''}> Dos buits</label><h3>${concepts[f]}</h3><div class="toolbar">${tokens.map((t,i)=>{
        if(!hidden.includes(i)) return '<span>'+display(t)+'</span>';
        answers.push(t);
        return `<select aria-label="Símbol del buit ${answers.length}" required name="answer"><option value="">?</option>${choices.map(c=>`<option value="${c}">${display(c).replace(/<[^>]+>/g,'')}</option>`).join('')}</select>`;
      }).join('')}</div>`;
      solution = equations(tokens.map(display).join(' '));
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
    const difficulty=task.querySelector('#trainer-hard');if(difficulty)difficulty.onchange=()=>{hard=difficulty.checked;generate();};
  }
  mode.onchange=generate;generate();
}
