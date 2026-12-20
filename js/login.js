/* ===== LOGIN DO ADMIN (só senha) ===== */
auth.logado().then(ok => { if (ok) location.replace('admin.html') });

$('#login').addEventListener('submit', async e => {
  e.preventDefault();
  const er = $('#lErr'), b = e.target.querySelector('button'); er.classList.add('hide'); b.disabled = true;
  try { await auth.entrar($('#aPw').value); location.replace('admin.html') }
  catch (x) { er.textContent = x.message; er.classList.remove('hide'); b.disabled = false; $('#login').classList.remove('shake'); void $('#login').offsetWidth; $('#login').classList.add('shake') }
});
