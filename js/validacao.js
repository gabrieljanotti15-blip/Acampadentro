/* ===== VALIDAÇÃO E FORMATAÇÃO DOS CAMPOS DA INSCRIÇÃO =====
   Cada campo do formulário tem data-tipo: nome | tel | email | igreja | texto | data */
const Val = (() => {
  const f = document.getElementById('f');
  let tocados = new WeakSet();                               // campos que a pessoa já visitou
  const PART = new Set(['da', 'de', 'do', 'das', 'dos', 'e', 'di', 'du', 'del', 'van', 'von']);
  const NAO = /^(nao|não|nada|nenhum|nenhuma|n\/a|-|sem|nao tenho|não tenho)\.?$/i;
  const TYPO = {'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmil.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.com.br': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'yaho.com': 'yahoo.com'};

  /* ---- formatadores: rodam enquanto a pessoa digita ---- */
  const cap = (v, minusculo) => v.split(' ').map((w, i) => {
    if (!w) return w; const l = w.toLowerCase();
    if (i && PART.has(l)) return l;                          // "da", "de", "e" ficam minúsculos
    return (minusculo ? l : w).replace(/^\p{L}/u, c => c.toUpperCase());
  }).join(' ');
  const fNome = v => cap(v.replace(/[^\p{L}\s'’-]/gu, '').replace(/\s{2,}/g, ' ').replace(/^[\s'’-]+/, ''), true).replace(/(['’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  const fIgreja = v => cap(v.replace(/[^\p{L}\p{N}\s'’.,&\/-]/gu, '').replace(/\s{2,}/g, ' ').replace(/^\s+/, ''), false);
  const fEmail = v => v.replace(/\s/g, '').toLowerCase();
  const fTexto = v => v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s{2,}/g, ' ').replace(/^\s+/, '').replace(/(^|[.!?]\s)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
  const fTel = v => {
    let d = v.replace(/\D/g, ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); d = d.slice(0, 11);
    if (d.length <= 2) return d ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return d.length > 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  };

  /* ---- regras: devolvem a mensagem de erro, ou '' se estiver certo ---- */
  const regra = {
    nome: v => v.split(/\s+/).filter(Boolean).length >= 2 && v.length >= 5 ? '' : 'Digite nome e sobrenome (só letras).',
    tel: v => {
      const d = v.replace(/\D/g, ''); if (!d) return 'Digite o telefone com DDD.';
      if (d.length < 10) return 'Faltam números. Use DDD + número, ex.: (21) 99999-9999.';
      if (+d.slice(0, 2) < 11 || d[1] === '0') return 'DDD inválido.';
      if (d.length === 11 && d[2] !== '9') return 'Celular começa com 9 depois do DDD.';
      return /^(\d)\1+$/.test(d) ? 'Número inválido.' : '';
    },
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'E-mail inválido. Ex.: nome@gmail.com',
    data: v => { if (!v) return 'Informe a data de nascimento.'; const d = new Date(v), h = new Date(), m = new Date(); m.setFullYear(h.getFullYear() - 100); return d > h || d < m ? 'Confira a data de nascimento.' : '' },
    texto: v => v.length < 2 ? 'Preencha, ou escreva Não.' : '',
    igreja: () => ''
  };
  const TIPOS = {nome: fNome, tel: fTel, email: fEmail, igreja: fIgreja, texto: fTexto, data: v => v};
  const campos = [...f.querySelectorAll('[data-tipo]')];

  /* ---- mensagem e cor do campo ---- */
  function mostra(el) {
    const lb = el.closest('label'); let m = lb.querySelector('.msg');
    if (!m) { m = document.createElement('span'); m.className = 'msg'; m.setAttribute('role', 'alert'); lb.append(m) }
    const erro = el.validationMessage, vis = tocados.has(el);
    lb.classList.toggle('bad', !!erro && vis); lb.classList.toggle('good', !erro && el.value.trim() !== '');
    m.textContent = erro && vis ? erro : '';
    const c = lb.querySelector('.cnt'); if (c) c.textContent = `${el.value.length}/${el.maxLength}`;
  }
  function valida(el) {
    const v = el.value.trim();
    el.setCustomValidity(!v && !el.required ? '' : regra[el.dataset.tipo](v));
    mostra(el);
  }
  /* ao sair do campo: limpa espaços, corrige e-mail digitado errado, padroniza "Não" */
  function final(el) {
    let v = el.value.trim(); const t = el.dataset.tipo;
    if (t === 'email') { const [u, d] = v.split('@'); if (d && TYPO[d]) v = u + '@' + TYPO[d] }
    if (t === 'texto' && NAO.test(v)) v = 'Não';
    el.value = v;
  }
  /* mantém o cursor no lugar quando o texto é reformatado */
  function aplica(el, e) {
    const t = el.dataset.tipo, fmt = TIPOS[t], pos = el.selectionStart ?? el.value.length;
    if (t === 'tel') {
      if (/^delete/.test(e?.inputType || '') && fTel(el.value) === el._prev) {          // apagou só a máscara: apaga o número antes
        const n = el.value.slice(0, pos).replace(/\D/g, '').length, d = el.value.replace(/\D/g, '');
        el.value = d.slice(0, Math.max(n - 1, 0)) + d.slice(n);
      }
      const n = el.value.slice(0, el.selectionStart ?? el.value.length).replace(/\D/g, '').length, v = fTel(el.value);
      if (v !== el.value) { el.value = v; let c = 0, p = 0; for (; p < v.length && c < n; p++) if (/\d/.test(v[p])) c++; try { el.setSelectionRange(p, p) } catch {} }
      el._prev = el.value; return;
    }
    const ant = el.value.length, v = fmt(el.value);
    if (v !== el.value) { el.value = v; const p = Math.max(0, pos + v.length - ant); try { el.setSelectionRange(p, p) } catch {} }
  }

  /* ---- liga tudo ---- */
  const hoje = new Date(), min = new Date(); min.setFullYear(hoje.getFullYear() - 100);
  campos.forEach(el => {
    if (el.dataset.tipo === 'data') { el.max = hoje.toISOString().slice(0, 10); el.min = min.toISOString().slice(0, 10) }
    if (el.dataset.tipo === 'texto') { const c = document.createElement('span'); c.className = 'cnt'; el.closest('label').append(c) }
    el.addEventListener('input', e => { aplica(el, e); valida(el) });
    el.addEventListener('blur', () => { tocados.add(el); final(el); valida(el) });
  });
  f.addEventListener('invalid', e => { if (e.target.dataset?.tipo) { tocados.add(e.target); mostra(e.target) } }, true);

  return {
    /* reformata e valida tudo (depois de restaurar um rascunho) */
    todos() { campos.forEach(el => { el.value = TIPOS[el.dataset.tipo](el.value); el._prev = el.value; valida(el) }) },
    /* antes de enviar */
    finaliza() { campos.forEach(el => { final(el); valida(el) }) },
    /* depois de limpar o formulário */
    reset() { tocados = new WeakSet(); campos.forEach(el => valida(el)) }
  };
})();
