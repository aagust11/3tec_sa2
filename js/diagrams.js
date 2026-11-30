const line = (x, y, x2, y2) => `<path d="M${x} ${y}L${x2} ${y2}"/>`;
const circle = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8ef"/>`;
const label = (x,y,value) => `<text x="${x}" y="${y}" stroke="none" fill="#292f35" text-anchor="middle">${value}</text>`;
const load = (x,y) => `<rect x="${x-24}" y="${y}" width="48" height="35" rx="3" fill="#ffdfbd"/>${label(x,y+23,'R')}`;
const arrow = (x,y) => `<path d="M${x} ${y}v36m-7-8 7 8 7-8" stroke="#ad490b"/>${label(x+14,y+19,'F')}`;

export function diagram(id, data) {
  let drawing;
  switch (id) {
    case 'palanca': {
      const x = 180 - data.a*1.2;
      const y = 180 + data.b*1.8;
      drawing = `<path d="M158 162l22-50 22 50z" fill="#ead9c6"/><path d="M43 108H315" stroke-width="8"/>${arrow(x,65)}${line(y,109,y,133)}${load(y,133)}${label(180,188,'Fulcre')}${label((x+180)/2,55,'d<tspan baseline-shift="sub" font-size="9">F</tspan>')}${label((y+180)/2,55,'d<tspan baseline-shift="sub" font-size="9">R</tspan>')}${line(x,62,y,62)}`;
      break;
    }
    case 'politja':
    case 'polispast':
      drawing = ropeSystem(id === 'politja' ? (data.k === 1 ? 0 : 1) : data.n, data.marked ?? (data.highlight ? true : []), id === 'polispast', data.numbered);
      break;
    case 'torn': {
      const radius = 13+data.r*1.2;
      const end = 151+data.L*2.5;
      drawing = `${circle(151,105,radius)}${circle(151,105,4)}${line(151,105,end,105)}${circle(end,105,5)}${arrow(end,110)}${line(151-radius,105,151-radius,164)}${load(151-radius,164)}${label((151+end)/2,87,'ℓ')}${label(150,42,'Tambor')}`;
      break;
    }
    case 'rampa': {
      const rise = 100*data.h/1.5;
      const width = 95+data.L*20;
      const x = 325-width;
      const y = 181-rise;
      drawing = `<path d="M${x} 181H325V${y}z" fill="#ead9c6"/>${data.base ? label((x+325)/2,204,'x') : ''}${label(337,(181+y)/2,'h')}<g transform="translate(${(x+325)/2} ${(181+y)/2}) rotate(${-Math.atan2(rise,width)*180/Math.PI})"><rect x="-23" y="-38" width="46" height="38" fill="#ffdfbd"/>${label(0,-13,'R')}<path d="M-85-19h54m-8-6 8 6-8 6" stroke="#ad490b"/>${label(-65,-28,'F')}${label(36,16,'ℓ')}</g>`;
      break;
    }
    case 'cargol': {
      const pitch = 8+data.p*3;
      const turns = Array.from({length:Math.floor(100/pitch)}, (_,i) => {
        const y = 85+i*pitch;
        return line(162,y+8,198,y);
      }).join('');
      drawing = `<path d="M162 75v113h36V75" fill="#ead9c6"/>${turns}${line(180,75,180,57)}${line(180,57,180+data.r*1.45,57)}${label(180+data.r*.73,42,'ℓ')}${label(216,109,'p')}${label(180,213,'Avanç axial ↓')}`;
      break;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 232" aria-hidden="true" focusable="false"><g stroke="#66554a" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,sans-serif" font-size="13">${drawing}</g></svg>`;
}

function ropeSystem(count, marked, redirect, numbered) {
  const support = i => marked === true || marked.includes(i);
  const highlight = (x,y,y2,i) => support(i) ? `<path d="M${x} ${y}V${y2}" stroke="#ad490b" stroke-width="6"/>` : '';
  if (!count) {
    return `<path d="M133 28H225M180 28V62M154 151V88a26 26 0 0 1 52 0v57"/>${circle(180,88,21)}${highlight(154,94,151,0)}${highlight(206,94,145,1)}${numbered ? label(143,125,'1')+label(217,125,'2') : ''}${load(154,151)}${arrow(206,145)}`;
  }
  const radius = 13;
  const start = 172 - count*26;
  const end = start + (2*count-1)*26;
  let rope = `M${start} 43V140`;
  let wheels = '';
  let marks = '';
  for (let i = 0; i < count; i++) {
    const x = start + i*52;
    rope += `a13 13 0 0 0 26 0V66`;
    wheels += circle(x+radius,140,10) + line(x+radius,150,x+radius,168);
    marks += highlight(x,i ? 66 : 43,140,2*i) + highlight(x+26,66,140,2*i+1);
    if (numbered) marks += `<circle cx="${x}" cy="124" r="8" fill="#fff8ef" stroke="none"/>`+label(x,129,2*i+1)+`<circle cx="${x+26}" cy="124" r="8" fill="#fff8ef" stroke="none"/>`+label(x+26,129,2*i+2);
    if (i < count-1 || redirect) {
      rope += 'a13 13 0 0 1 26 0';
      wheels += circle(x+39,66,10)+line(x+39,43,x+39,56);
      if (i < count-1) rope += 'V140';
    }
  }
  const free = redirect ? end+26 : end;
  rope += redirect ? 'V111' : 'V49';
  const center = (start+end)/2;
  return `<path d="M${start-17} 43H${free+17}M${start+13} 168H${end-13}M${center} 168v17"/><path d="${rope}"/>${wheels}${marks}${redirect ? highlight(free,67,111,2*count) : ''}${redirect && numbered ? label(free+12,100,2*count+1) : ''}${load(center,185)}${redirect ? arrow(free,111) : label(free+26,53,'F ↑')}${label(start+10,31,'Ancoratge')}`;
}

export function leverGenre(genre) {
  const order = [['F','P','R'],['P','R','F'],['P','F','R']][genre-1];
  const marks = order.map((item,i) => {
    const x = 65+i*115;
    return item === 'P'
      ? `<path d="M${x-16} 138l16-32 16 32z" fill="#f4d6ba"/>${label(x,162,'Fulcre (P)')}`
      : `${circle(x,104,5)}${label(x,78,item === 'F' ? 'Força (F)' : 'Càrrega (R)')}`;
  }).join('');
  return `<svg viewBox="0 0 360 180" role="img" aria-label="D’esquerra a dreta: ${order.join(', ')}"><g stroke="#66554a" stroke-width="3" font-family="Arial"><path d="M42 104H319"/>${marks}</g></svg>`;
}

export function wedge(angle) {
  const span = 130*Math.tan(angle*Math.PI/360);
  return `<svg viewBox="0 0 360 160" role="img" aria-label="Falca de ${angle} graus que avança cap a la dreta i separa el material amunt i avall"><g fill="none" stroke="#66554a" stroke-width="3" font-family="Arial"><path d="M115 ${80-span}L245 80L115 ${80+span}Z" fill="#f4d6ba"/><path d="M33 80h60m-9-6 9 6-9 6M176 49V27m-6 6 6-6 6 6M176 111v22m-6-6 6 6 6-6"/>${label(275,85,angle+'°')}${label(61,62,'Avanç')}</g></svg>`;
}
