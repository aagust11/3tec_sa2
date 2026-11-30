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
      drawing = `<path d="M158 162l22-50 22 50z" fill="#ead9c6"/><path d="M43 108H315" stroke-width="8"/>${arrow(x,65)}${line(y,109,y,133)}${load(y,133)}${label(180,188,'Fulcre')}${label((x+180)/2,55,'dF')}${label((y+180)/2,55,'dR')}${line(x,62,y,62)}`;
      break;
    }
    case 'politja':
      drawing = data.k === 1
        ? `<path d="M120 28H240M180 28v40M154 147V92a26 26 0 0 1 52 0v58"/>${circle(180,93,21)}${load(154,147)}${arrow(206,148)}`
        : `<path d="M110 28H260M120 28v105a30 30 0 0 0 60 0V70M150 130v47"/>${circle(150,133,24)}${load(150,177)}${label(193,57,'F ↑')}`;
      break;
    case 'polispast': {
      const blocks = Array.from({length:data.n}, (_,i) => {
        const x = 88+i*53;
        return `${line(x-17,70,x-17,141)}${line(x+17,70,x+17,141)}${circle(x,65,17)}${circle(x,145,17)}`;
      }).join('');
      drawing = `<path d="M55 42H293M59 171H288M174 171v15"/>${blocks}${load(174,186)}${label(175,26,`${data.n*2} trams de suport`)}`;
      break;
    }
    case 'torn': {
      const radius = 13+data.r*1.2;
      const end = 151+data.L*2.5;
      drawing = `${circle(151,105,radius)}${circle(151,105,4)}${line(151,105,end,105)}${circle(end,105,5)}${arrow(end,110)}${line(151-radius,105,151-radius,164)}${load(151-radius,164)}${label((151+end)/2,87,'L')}${label(150,42,'Tambor')}`;
      break;
    }
    case 'rampa': {
      const rise = 100*data.h/1.5;
      const width = 95+data.L*20;
      const x = 325-width;
      const y = 181-rise;
      drawing = `<path d="M${x} 181H325V${y}z" fill="#ead9c6"/>${label(337,(181+y)/2,'h')}<g transform="translate(${(x+325)/2} ${(181+y)/2}) rotate(${-Math.atan2(rise,width)*180/Math.PI})"><rect x="-23" y="-38" width="46" height="38" fill="#ffdfbd"/>${label(0,-13,'R')}<path d="M-85-19h54m-8-6 8 6-8 6" stroke="#ad490b"/>${label(-65,-28,'F')}${label(36,16,'L')}</g>`;
      break;
    }
    case 'cargol': {
      const pitch = 8+data.p*3;
      const turns = Array.from({length:Math.floor(100/pitch)}, (_,i) => {
        const y = 85+i*pitch;
        return line(162,y+8,198,y);
      }).join('');
      drawing = `<path d="M162 75v113h36V75" fill="#ead9c6"/>${turns}${line(180,75,180,57)}${line(180,57,180+data.r*1.45,57)}${label(180+data.r*.73,42,'r')}${label(216,109,'p')}${label(180,213,'Avanç axial ↓')}`;
      break;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 232" aria-hidden="true" focusable="false"><g stroke="#66554a" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,sans-serif" font-size="13">${drawing}</g></svg>`;
}
