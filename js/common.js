/* ===== FUNÇÕES COMPARTILHADAS ===== */
const sb = (CFG.SUPABASE_URL && window.supabase) ? supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY) : null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n => Number(n).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const nao = v => !v || /^\s*(n[aã]o|nenhum[a]?|nada|-|n\/a)\.?\s*$/i.test(v);
const idade = d => { if (!d) return ''; const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a };

/* aparece ao rolar */
let io;
function observe() {
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), {threshold: .12});
  document.querySelectorAll('.rv:not(.in)').forEach((el, i) => { const p = el.parentElement; el.style.transitionDelay = (el.closest('.tl') || p.classList.contains('chips') ? [...p.children].indexOf(el) * 70 : 0) + 'ms'; io.observe(el) });
}
