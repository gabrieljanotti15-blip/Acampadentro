/* ===== PÁGINA DE INSCRIÇÃO ===== */
let C = {...DEF};
const f = $('#f');
const K_MINHAS = 'acd_minhas', K_RASC = 'acd_rascunho';   // guardados no aparelho da pessoa

async function vagas() {
  try {
    const n = await db.count(), r = Math.max(C.vagas - n, 0), lotado = r === 0;
    $('#vTxt').textContent = lotado ? 'Vagas esgotadas' : `${r} ${r === 1 ? 'vaga restante' : 'vagas restantes'}`;
    $('#vVal').innerHTML = `<b id="vN">0</b> de ${C.vagas} inscritos`; FX.contar($('#vN'), n);
    setTimeout(() => $('#vBar').style.width = Math.min(n / C.vagas * 100, 100) + '%', 200);
    $('#go').disabled = lotado; if (lotado) $('#go').textContent = 'Vagas esgotadas';
  } catch { $('#vTxt').textContent = 'Não foi possível carregar as vagas.' }
}

/* ---- medidor de preenchimento ---- */
function medidor() {
  const req = [...f.querySelectorAll('[required]')];
  const ok = req.filter(i => i.type === 'checkbox' ? i.checked : i.value.trim() !== '' && i.validity.valid).length;
  const p = Math.round(ok / req.length * 100), falta = req.length - ok;
  $('#pf').style.width = p + '%'; $('#pfPct').textContent = p + '%';
  $('#pfTxt').textContent = falta === 0 ? 'Tudo pronto! Pode enviar.' : `Falta${falta === 1 ? '' : 'm'} ${falta} ${falta === 1 ? 'campo' : 'campos'}`;
  $('.meter').classList.toggle('ok', falta === 0);
}

/* ---- rascunho: o que a pessoa digita fica salvo no aparelho até enviar ---- */
function salvaRascunho() {
  const d = {}; [...f.elements].forEach(e => { if (e.name) d[e.name] = e.type === 'checkbox' ? e.checked : e.value });
  demo.set(K_RASC, d);
}
function restauraRascunho() {
  const d = demo.get(K_RASC); if (!d) return;
  let algo = false;
  [...f.elements].forEach(e => { if (e.name && d[e.name] !== undefined) { if (e.type === 'checkbox') e.checked = !!d[e.name]; else { e.value = d[e.name]; if (e.value) algo = true } } });
  if (algo) $('#rasc').classList.remove('hide');
}
$('#rascLimpa').onclick = () => { demo.set(K_RASC, null); f.reset(); Val.reset(); $('#rasc').classList.add('hide'); medidor() };
f.addEventListener('input', () => { salvaRascunho(); medidor() });
f.addEventListener('change', () => { salvaRascunho(); medidor() });
f.addEventListener('invalid', () => { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake') }, true);

/* ---- inscrições feitas neste aparelho ---- */
const waLink = t => { const n = String(C.whatsapp).replace(/\D/g, ''); return n ? `https://wa.me/${n.length <= 11 ? '55' + n : n}?text=${encodeURIComponent('Oi! Me inscrevi no Acampadentro. Nome: ' + t.nome + ' (código ' + t.cod + '). Segue o comprovante:')}` : '' };
function minhas(novo) {
  const l = demo.get(K_MINHAS) || [], s = $('#minhas');
  if (!l.length) { s.classList.add('hide'); $('#formArea').classList.remove('hide'); return }
  s.classList.remove('hide'); $('#formArea').classList.add('hide');
  s.innerHTML = `<div class="card okbox${novo ? ' pop' : ''}"><h2 class="lilita">${novo ? 'Inscrição feita!' : 'Você já está inscrito'}</h2>
    <p>${novo ? 'Sua vaga está reservada.' : 'Suas inscrições estão salvas neste aparelho.'} Para confirmar, faça o pagamento e envie o comprovante para a liderança.</p></div>
    ${l.map((t, i) => `<article class="ticket"><div class="tk-main"><small>Participante</small><b>${esc(t.nome)}</b>
      <span>${esc(t.cod)} · ${new Date(t.quando).toLocaleDateString('pt-BR')}</span><em>Aguardando confirmação do pagamento</em></div>
      <div class="tk-side">${C.pix ? `<div class="pixm"><small>Pix · ${brl(C.valor)}</small><br>${esc(C.pix)}</div><button class="btn sm" data-cp>Copiar chave Pix</button>` : ''}
      <button class="btn sm" data-dl="${i}">Baixar comprovante</button>
      ${waLink(t) ? `<a class="btn sm alt" href="${waLink(t)}" target="_blank" rel="noopener">Enviar no WhatsApp</a>` : ''}
      <button class="rm" data-rm="${i}">Remover deste aparelho</button></div></article>`).join('')}
    <p style="text-align:center;margin-top:22px"><button class="btn alt" id="outra">Inscrever mais uma pessoa</button></p>`;
}
$('#minhas').addEventListener('click', async e => {
  const l = demo.get(K_MINHAS) || [];
  const dl = e.target.closest('[data-dl]'); if (dl) { dl.textContent = 'Gerando…'; await Comprovante.baixar(l[+dl.dataset.dl], C); dl.textContent = 'Baixar comprovante'; return }
  const cp = e.target.closest('[data-cp]'); if (cp) { try { await navigator.clipboard.writeText(C.pix); cp.textContent = 'Chave copiada' } catch { cp.textContent = 'Copie a chave acima' } return }
  const rm = e.target.closest('[data-rm]');
  if (rm) { if (rm.dataset.a !== '1') { rm.dataset.a = '1'; rm.textContent = 'Clique de novo para confirmar'; setTimeout(() => { rm.dataset.a = ''; rm.textContent = 'Remover deste aparelho' }, 3000); return } l.splice(+rm.dataset.rm, 1); demo.set(K_MINHAS, l); minhas(); return }
  if (e.target.closest('#outra')) { $('#formArea').classList.remove('hide'); e.target.closest('#outra').classList.add('hide'); $('#formArea').scrollIntoView({behavior: 'smooth'}) }
});

/* ---- envio ---- */
f.addEventListener('submit', async e => {
  e.preventDefault();
  const b = $('#go'), er = $('#err'); er.classList.add('hide'); b.disabled = true; b.textContent = 'Enviando…';
  Val.finaliza();
  const fd = Object.fromEntries(new FormData(f)); delete fd.aut;
  for (const k in fd) fd[k] = String(fd[k]).trim();
  try {
    if (await db.count() >= C.vagas) { await vagas(); throw new Error('As vagas acabaram.') }
    await db.add(fd);
    const l = demo.get(K_MINHAS) || [];
    l.unshift({cod: 'ACD-' + Math.random().toString(36).slice(2, 6).toUpperCase(), nome: fd.nome, telefone: fd.telefone, camiseta: fd.camiseta, quando: new Date().toISOString()});
    demo.set(K_MINHAS, l); demo.set(K_RASC, null);
    f.reset(); Val.reset(); medidor(); $('#rasc').classList.add('hide'); b.disabled = false; b.textContent = 'Garantir minha vaga';
    minhas(true); window.scrollTo({top: 0, behavior: 'smooth'}); FX.confete();
  } catch (x) {
    er.textContent = 'Não deu certo: ' + (x.message || 'tente de novo') + '. Confira os dados e envie novamente.';
    er.classList.remove('hide'); b.disabled = false; b.textContent = 'Garantir minha vaga';
    f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  }
});

(async () => { C = await db.cfg(); $('#resumo').textContent = `${C.data_texto} · ${C.local} · ${brl(C.valor)}`; restauraRascunho(); Val.todos(); minhas(); vagas(); medidor() })();
