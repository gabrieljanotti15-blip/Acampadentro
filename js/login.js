/* ===== LOGIN DO ADMIN ===== */
$('#lEm').classList.toggle('hide', !sb);
$('#aEm').required = !!sb;
auth.logado().then(ok => { if (ok) location.replace('admin.html') });

$('#login').addEventListener('submit', async e => {
  e.preventDefault();
  const er = $('#lErr'); er.classList.add('hide');
  try { await auth.entrar($('#aEm').value, $('#aPw').value); location.replace('admin.html') }
  catch (x) { er.textContent = x.message; er.classList.remove('hide') }
});
