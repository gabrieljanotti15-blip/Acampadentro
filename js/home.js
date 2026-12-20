/* ===== PÁGINA INICIAL ===== */
let C = {...DEF}, alvo = null;

function render() {
  FX.palavras($('#chamada'), esc(C.chamada), 500);
  FX.palavras($('#vers'), esc(C.versiculo).replace(/(enraizados e edificados nele,?)/i, '<mark>$1</mark>'), 900);
  $('#versRef').textContent = C.versiculo_ref;
  $('#dataTxt').textContent = C.data_texto;
  const w = ['ENRAIZADOS', 'FIRMES NELE', 'EDIFICADOS NELE', 'CHEIOS DE GRATIDÃO', 'ACAMPADENTRO'];
  $('#mq').innerHTML = [...w, ...w, ...w, ...w].map(x => `<span>${x}</span><span>•</span>`).join('');
  $('#info').innerHTML = [
    ['Quando', `<b>${esc(C.data_texto)}</b>`],
    ['Onde', `<b>${esc(C.local)}</b>`],
    ['Investimento', `<b data-count="${C.valor}" data-fmt="brl">${brl(0)}</b>`],
    ['Vagas', `<b id="vgTxt" data-count="${C.vagas}" data-suf=" no total">0 no total</b>`]
  ].map(([l, b], i) => `<div data-tilt style="--i:${i}"><small>${l}</small>${b}</div>`).join('');
  $('#sobreT').textContent = C.sobre_titulo;
  $('#sobreTx').innerHTML = String(C.sobre).split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join('');
  const g = {};
  lines(C.programacao).forEach(l => { const [d, h, ...a] = l.split('|'); (g[d.trim()] = g[d.trim()] || []).push([h, a.join('|')]) });
  $('#days').innerHTML = Object.entries(g).map(([d, it]) => `<div class="day rv"><h3>${esc(d)}</h3><div class="tl">${it.map(([h, a]) => `<div class="rv"><b>${esc(h)}</b>${esc(a)}</div>`).join('')}</div></div>`).join('');
  $('#chips').innerHTML = lines(C.levar).map(x => `<span class="rv">${esc(x)}</span>`).join('');
  alvo = new Date(C.inicio);
  $('#count').innerHTML = ['dias', 'horas', 'min', 'seg'].map(l => `<div><b data-k="${l}">00</b><small>${l}</small></div>`).join('');
  tick(); observe(); FX.observarContagem(); linhaDoTempo();
}

/* contagem regressiva: cada número "vira" quando muda */
function tick() {
  const s = Math.max(0, Math.floor((alvo - Date.now()) / 1000));
  const v = {dias: Math.floor(s / 86400), horas: Math.floor(s % 86400 / 3600), min: Math.floor(s % 3600 / 60), seg: s % 60};
  document.querySelectorAll('#count b').forEach(b => {
    const t = String(v[b.dataset.k]).padStart(2, '0');
    if (b.textContent === t) return;
    b.textContent = t;
    if (!FX.calmo) { b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip') }
  });
}
setInterval(() => alvo && tick(), 1000);

/* logo que inclina seguindo o mouse */
const lg = $('.logo img');
addEventListener('pointermove', e => {
  if (FX.calmo || e.pointerType === 'touch') return;
  lg.style.transform = `perspective(900px) rotateY(${(e.clientX / innerWidth - .5) * 14}deg) rotateX(${-(e.clientY / innerHeight - .5) * 10}deg)`;
});

/* faixa verde: acelera e entorta conforme você rola a página */
(function faixa() {
  if (FX.calmo) return;
  const m = $('#mq'); let x = 0, v = 0, last = scrollY;
  (function f() {
    const d = scrollY - last; last = scrollY; v += (d - v) * .1;
    x -= 1.2 + v * .5; const w = m.scrollWidth / 2;
    if (w) { if (x <= -w) x += w; if (x > 0) x -= w }
    m.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-12, Math.min(12, -v * .4))}deg)`;
    requestAnimationFrame(f);
  })();
})();

/* linha do tempo que se preenche conforme você rola */
function linhaDoTempo() {
  const tls = document.querySelectorAll('.tl');
  const f = () => tls.forEach(t => {
    const r = t.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .65 - r.top) / r.height));
    t.style.setProperty('--p', p);
    [...t.children].forEach(c => c.classList.toggle('on', c.offsetTop + 10 < p * r.height));
  });
  addEventListener('scroll', f, {passive: true}); addEventListener('resize', f); f();
}

async function vagas() {
  try {
    const r = Math.max(C.vagas - await db.count(), 0);
    const suf = r === 0 ? '' : r === 1 ? ' vaga restante' : ' vagas restantes';
    const fmt = n => r === 0 ? 'Vagas esgotadas' : Math.round(n) + suf;
    const c = $('#vgTxt'); c.removeAttribute('data-count');
    FX.contar(c, r, fmt); FX.contar($('#restam'), r, fmt);
  } catch {}
}

/* quem já se inscreveu neste aparelho vê um aviso */
const minhas = demo.get('acd_minhas') || [];
if (minhas.length) {
  $('#aviso').innerHTML = `Você já está inscrito, ${esc(String(minhas[0].nome).split(' ')[0])}! <a href="inscricao.html">Ver minha inscrição</a>`;
  $('#aviso').classList.remove('hide');
  document.querySelectorAll('a.btn[href="inscricao.html"]').forEach(a => { if (a.textContent.trim() !== 'Inscreva-se') a.textContent = 'Ver minha inscrição' });
}

(async () => { C = await db.cfg(); render(); vagas() })();
