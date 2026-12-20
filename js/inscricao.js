/* ===== PÁGINA DE INSCRIÇÃO ===== */
let C = {...DEF};
const f = $('#f');

async function vagas() {
  try {
    const n = await db.count(), r = Math.max(C.vagas - n, 0), lotado = r === 0;
    $('#vTxt').textContent = lotado ? 'Vagas esgotadas' : `${r} ${r === 1 ? 'vaga restante' : 'vagas restantes'}`;
    $('#vVal').innerHTML = `<b id="vN">0</b> de ${C.vagas} inscritos`; FX.contar($('#vN'), n);
    setTimeout(() => $('#vBar').style.width = Math.min(n / C.vagas * 100, 100) + '%', 200);
    $('#go').disabled = lotado; if (lotado) $('#go').textContent = 'Vagas esgotadas';
  } catch { $('#vTxt').textContent = 'Não foi possível carregar as vagas.' }
}

/* medidor: mostra quanto do formulário já foi preenchido */
function medidor() {
  const req = [...f.querySelectorAll('[required]')];
  const ok = req.filter(i => i.type === 'checkbox' ? i.checked : i.value.trim() !== '').length;
  const p = Math.round(ok / req.length * 100), falta = req.length - ok;
  $('#pf').style.width = p + '%'; $('#pfPct').textContent = p + '%';
  $('#pfTxt').textContent = falta === 0 ? 'Tudo pronto! Pode enviar.' : `Falta${falta === 1 ? '' : 'm'} ${falta} ${falta === 1 ? 'campo' : 'campos'}`;
  $('.meter').classList.toggle('ok', falta === 0);
}
f.addEventListener('input', medidor); f.addEventListener('change', medidor);
/* campo errado: o formulário treme */
f.addEventListener('invalid', () => { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake') }, true);

f.addEventListener('submit', async e => {
  e.preventDefault();
  const b = $('#go'), er = $('#err'); er.classList.add('hide'); b.disabled = true; b.textContent = 'Enviando…';
  const fd = Object.fromEntries(new FormData(f)); delete fd.aut;
  for (const k in fd) fd[k] = String(fd[k]).trim();
  try {
    if (await db.count() >= C.vagas) { await vagas(); throw new Error('As vagas acabaram.') }
    await db.add(fd);
    f.classList.add('hide'); $('.meter').classList.add('hide'); $('#done').classList.remove('hide'); $('#done').classList.add('pop');
    if (C.pix) { $('#pixBox').classList.remove('hide'); $('#pixKey').textContent = C.pix; $('#pixVal').textContent = brl(C.valor) }
    const n = String(C.whatsapp).replace(/\D/g, '');
    if (n) { const a = $('#wa'); a.classList.remove('hide'); a.href = `https://wa.me/${n.length <= 11 ? '55' + n : n}?text=${encodeURIComponent('Oi! Me inscrevi no Acampadentro. Nome: ' + fd.nome + '. Segue o comprovante:')}` }
    window.scrollTo({top: 0, behavior: 'smooth'}); FX.confete();
  } catch (x) {
    er.textContent = 'Não deu certo: ' + (x.message || 'tente de novo') + '. Confira os dados e envie novamente.';
    er.classList.remove('hide'); b.disabled = false; b.textContent = 'Garantir minha vaga';
    f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  }
});

$('#pixCp').onclick = async e => { try { await navigator.clipboard.writeText(C.pix); e.target.textContent = 'Chave copiada' } catch { e.target.textContent = 'Selecione e copie a chave acima' } };

(async () => { C = await db.cfg(); $('#resumo').textContent = `${C.data_texto} · ${C.local} · ${brl(C.valor)}`; vagas(); medidor() })();
