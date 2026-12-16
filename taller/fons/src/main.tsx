import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initialiseEvidence } from './utils/evidence';

const root = document.getElementById('root')!;
void initialiseEvidence().finally(() => createRoot(root).render(<App />));

const fontKey = 'sa2-mida-lletra';
function applyFont() {
  let steps = 0;
  try { steps = Math.max(0, Math.min(5, Number(localStorage.getItem(fontKey)) || 0)); } catch {}
  document.documentElement.style.fontSize = `${100 + steps * 10}%`;
}
applyFont();
window.addEventListener('storage', event=>{if(event.key===fontKey)applyFont();});
if (window.parent !== window) {
  const observer = new ResizeObserver(()=>{
    window.parent.postMessage({type:'sa2-reptes-height',height:Math.ceil(root.getBoundingClientRect().height)},location.origin);
  });
  observer.observe(root);
}
