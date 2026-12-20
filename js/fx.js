/* ===== ANIMAÇÕES EM JAVASCRIPT (compartilhadas por todas as páginas) =====
   Respeita quem desativou animações no aparelho (prefers-reduced-motion). */
const FX = {
  calmo: matchMedia('(prefers-reduced-motion: reduce)').matches,
  on: document.body.dataset.fx === 'on',      // efeitos de fundo só nas páginas públicas
  m: {x: -999, y: -999},                       // posição do mouse/dedo
  ease: t => 1 - Math.pow(1 - t, 3),

  /* número que sobe até o valor final */
  contar(el, para, fmt = n => Math.round(n), ms = 1100) {
    if (!el) return;
    const id = el._c = (el._c || 0) + 1;            // uma contagem nova cancela a anterior
    if (FX.calmo) { el.textContent = fmt(para); return }
    const t0 = performance.now();
    (function f(t) { if (el._c !== id) return; const k = Math.min((t - t0) / ms, 1); el.textContent = fmt(para * FX.ease(k)); if (k < 1) requestAnimationFrame(f) })(t0);
  },
  /* conta quando o elemento aparece na tela: <b data-count="120" data-fmt="brl" data-suf=" vagas"> */
  observarContagem() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target; if (!el.dataset.count) return;
      FX.contar(el, +el.dataset.count, n => el.dataset.fmt === 'brl' ? brl(Math.round(n)) : Math.round(n) + (el.dataset.suf || ''));
    }), {threshold: .4});
    document.querySelectorAll('[data-count]:not([data-ok])').forEach(el => { el.dataset.ok = 1; io.observe(el) });
  },

  /* texto que entra palavra por palavra (aceita <mark> dentro) */
  palavras(el, html, atraso = 0) {
    let i = 0;
    el.innerHTML = FX.calmo ? html : html.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, w) => tag ? tag : `<span class="w" style="animation-delay:${atraso + (i++) * 45}ms">${w}</span>`);
  },

  /* barra de progresso da rolagem */
  barra() {
    const b = document.createElement('div'); b.id = 'prog'; document.body.append(b);
    let t = false;
    const f = () => { t = false; const h = document.documentElement.scrollHeight - innerHeight; b.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})` };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(f) } }, {passive: true}); f();
  },

  /* luz de lanterna suave que segue o mouse ou o dedo */
  luz() {
    let tx = innerWidth / 2, ty = innerHeight * .3, x = tx, y = ty;
    const set = e => { const p = e.touches ? e.touches[0] : e; tx = FX.m.x = p.clientX; ty = FX.m.y = p.clientY };
    addEventListener('pointermove', set); addEventListener('touchmove', set, {passive: true});
    (function f() { x += (tx - x) * .12; y += (ty - y) * .12; const s = document.documentElement.style; s.setProperty('--x', x + 'px'); s.setProperty('--y', y + 'px'); requestAnimationFrame(f) })();
  },

  /* vaga-lumes: partículas que flutuam e são atraídas pela lanterna */
  vagalumes() {
    const c = document.createElement('canvas'); c.id = 'fly'; document.body.append(c);
    const g = c.getContext('2d'), D = Math.min(devicePixelRatio || 1, 2); let W, H;
    const rs = () => { W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; c.style.width = W + 'px'; c.style.height = H + 'px'; g.setTransform(D, 0, 0, D, 0, 0) };
    rs(); addEventListener('resize', rs);
    const P = Array.from({length: innerWidth < 700 ? 22 : 44}, () => ({x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, r: 1.4 + Math.random() * 2.4, f: Math.random() * 6.28, s: .01 + Math.random() * .02, c: Math.random() < .75 ? '190,255,100' : '246,236,211'}));
    (function f() {
      g.clearRect(0, 0, W, H);
      for (const p of P) {
        p.f += p.s; p.vx += (Math.random() - .5) * .03; p.vy += (Math.random() - .5) * .03;
        const dx = FX.m.x - p.x, dy = FX.m.y - p.y, d = Math.hypot(dx, dy), perto = d < 220;
        if (perto && d > 1) { p.vx += dx / d * .015; p.vy += dy / d * .015 }
        p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        const a = (.35 + .65 * Math.abs(Math.sin(p.f))) * (perto ? 1.6 : 1);
        g.beginPath(); g.fillStyle = `rgba(${p.c},${.16 * a})`; g.arc(p.x, p.y, p.r * 4.5, 0, 6.283); g.fill();
        g.beginPath(); g.fillStyle = `rgba(${p.c},${Math.min(a, 1)})`; g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
      }
      requestAnimationFrame(f);
    })();
  },

  /* floresta e montanhas no rodapé, com efeito de profundidade ao rolar */
  floresta() {
    const NS = 'http://www.w3.org/2000/svg', W = 1600, B = 300, rnd = (a, b) => a + Math.random() * (b - a);
    const pinos = (min, max, p) => { let d = `M0 ${B}`; for (let x = 0; x < W; x += p) { const h = rnd(min, max); d += `L${x} ${B}L${x + p * .12} ${B - h * .38}L${x + p * .28} ${B - h * .38}L${x + p * .5} ${B - h}L${x + p * .72} ${B - h * .38}L${x + p * .88} ${B - h * .38}L${x + p} ${B}` } return d + `L${W} ${B}Z` };
    let m = '', neve = '';
    [[260, 190, 270], [770, 250, 310], [1270, 210, 280]].forEach(([x, h, w]) => { const t = B - h, k = .26; m += `M${x - w} ${B}L${x} ${t}L${x + w} ${B}Z`; neve += `M${x} ${t}L${x + w * k} ${t + h * k}L${x + w * k * .55} ${t + h * k * .8}L${x} ${t + h * k * 1.05}L${x - w * k * .5} ${t + h * k * .8}L${x - w * k} ${t + h * k}Z` });
    const svg = document.createElementNS(NS, 'svg'); svg.id = 'forest'; svg.setAttribute('viewBox', `0 0 ${W} ${B}`); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); svg.setAttribute('aria-hidden', 'true');
    const camada = (paths, v) => { const g = document.createElementNS(NS, 'g'); g.dataset.v = v; paths.forEach(([d, fill, op]) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', fill); if (op) p.setAttribute('opacity', op); g.append(p) }); svg.append(g); return g };
    const L = [camada([[m, '#123018', .95], [neve, '#f6ecd3', .5]], -.03), camada([[pinos(110, 220, 46), '#14391b']], .02), camada([[pinos(60, 140, 34), '#08170b']], .06)];
    document.body.append(svg);
    if (FX.calmo) return;
    let t = false;
    const f = () => { t = false; const s = Math.min(scrollY, 1500); L.forEach(g => g.style.transform = `translateY(${s * g.dataset.v}px)`) };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(f) } }, {passive: true});
  },

  /* botões magnéticos + ondinha ao clicar */
  botoes() {
    document.addEventListener('pointermove', e => {
      const b = e.target.closest?.('.btn:not(:disabled)');
      document.querySelectorAll('.btn[data-m]').forEach(x => { if (x !== b) { x.style.translate = ''; delete x.dataset.m } });
      if (!b || e.pointerType === 'touch' || FX.calmo) return;
      const r = b.getBoundingClientRect(); b.dataset.m = 1;
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`;
    });
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest?.('.btn'); if (!b || FX.calmo) return;
      const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2;
      s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.append(s); setTimeout(() => s.remove(), 650);
    });
  },

  /* cartões que inclinam seguindo o mouse: <div data-tilt> */
  inclinar() {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest?.('[data-tilt]');
      document.querySelectorAll('[data-tilt].t').forEach(x => { if (x !== el) { x.classList.remove('t'); x.style.transform = '' } });
      if (!el || e.pointerType === 'touch' || FX.calmo) return;
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.classList.add('t'); el.style.transform = `perspective(700px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateY(-4px)`;
    });
  },

  /* transição suave ao trocar de página */
  transicao() {
    addEventListener('pageshow', () => document.body.classList.remove('saindo'));
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || FX.calmo) return;
      const u = new URL(a.href, location);
      if (u.origin !== location.origin || !/^https?:|^file:/.test(u.protocol) || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); document.body.classList.add('saindo'); setTimeout(() => location.href = a.href, 260);
    });
  },

  /* chuva de confete verde */
  confete() {
    if (FX.calmo) return;
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99'; document.body.append(c);
    const D = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * D, H = c.height = innerHeight * D, g = c.getContext('2d');
    const cores = ['#6cb52a', '#8fd43d', '#f6ecd3', '#ffffff', '#3f8a1c'];
    const P = Array.from({length: 160}, () => ({x: W / 2 + (Math.random() - .5) * W * .25, y: H * .38, vx: (Math.random() - .5) * 22 * D, vy: (-Math.random() * 19 - 6) * D, w: (6 + Math.random() * 7) * D, h: (4 + Math.random() * 5) * D, a: Math.random() * 6.28, va: (Math.random() - .5) * .4, c: cores[Math.random() * 5 | 0]}));
    const t0 = performance.now();
    (function f(t) {
      const k = (t - t0) / 3200; g.clearRect(0, 0, W, H);
      P.forEach(p => { p.vy += .45 * D; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.globalAlpha = Math.max(0, 1 - k); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore() });
      k < 1 ? requestAnimationFrame(f) : c.remove();
    })(t0);
  }
};
FX.barra(); FX.luz(); FX.botoes(); FX.inclinar(); FX.transicao();
if (FX.on) FX.floresta();
if (FX.on && !FX.calmo) FX.vagalumes();
