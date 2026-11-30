// MathML is rendered by the browser and works without a CDN.
const symbols = /([\p{L}]+)_\{([^}]+)\}|\d+(?:[,.]\d+)*|[\p{L}]+|[^\s]/gu;
const units = new Set(['N','J','W','s','m','cm','mm','kg','voltes','avanç','total']);
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

function tokens(text) {
  return [...text.matchAll(symbols)].map(match => {
    const [token,base,sub] = match;
    if (sub) return `<msub><mi>${base}</mi><mi mathvariant="normal">${sub}</mi></msub>`;
    if (/^\d/.test(token)) return `<mn>${token}</mn>`;
    if (units.has(token)) return `<mi mathvariant="normal">${token}</mi>`;
    if (token === 'πr' || token === 'πℓ') return `<mi>π</mi><mi>${token[1]}</mi>`;
    if (/^\p{L}+$/u.test(token)) return `<mi>${token}</mi>`;
    return `<mo>${escape(token)}</mo>`;
  }).join('');
}

const row = content => `<mrow>${content}</mrow>`;
const ungroup = text => text.trim().replace(/^\(([^()]*)\)$/,'$1');

function term(source) {
  const radical = /^√\(([^()]*)\)$/.exec(source.trim());
  if (radical) return `<msqrt>${tokens(radical[1])}</msqrt>`;
  const text = ungroup(source).replace(/^\(([^()]*(?:\/)[^()]*)\)(?=\s*[·×])/,'$1');
  let depth = 0;
  let slash = -1;
  let end = text.length;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (depth !== 0) continue;
    if (char === '/') slash = i;
    if (slash >= 0 && (char === '·' || char === '×')) {
      end = i;
      break;
    }
  }
  if (slash < 0) return tokens(text);
  const numerator = ungroup(text.slice(0,slash));
  const denominator = ungroup(text.slice(slash+1,end));
  return `<mfrac>${row(tokens(numerator))}${row(tokens(denominator))}</mfrac>${tokens(text.slice(end))}`;
}

function math(expression) {
  const parts = expression.replaceAll(/<sub>([^<]+)<\/sub>/g,'_{$1}').split(/\s*([=≈])\s*/);
  return `<math display="block">${row(parts.map(term).join(''))}</math>`;
}

export function equations(text) {
  const formulas = text.trim().replace(/\.$/,'').split(/\s*(?:[;→]|,(?!\d)|\si\s)\s*/u);
  return `<div class="equations">${formulas.map(formula=>`<div class="equation">${math(formula)}</div>`).join('')}</div>`;
}

export function calculation(step) {
  if (!/^(?:[\p{L}](?:<sub>[^<]+<\/sub>)?|\d+)\s*=/u.test(step)) return step;
  const [expression, explanation] = step.replace(/\.$/,'').split(/\. |, (?=[\p{L}])/u,2);
  return equations(expression)+(explanation ? `<p>${explanation}.</p>` : '');
}
