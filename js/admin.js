/* ===== PAINEL ADMIN ===== */
let C = {...DEF}, rows = [], fPag = '', fSau = '', aberto = null, primeira = true;
const TAMS = ['PP', 'P', 'M', 'G', 'GG', 'XG'];

/* ---- utilidades ---- */
const atenc = r => [['med', 'Medicamento', r.medicamento], ['al', 'Alergia', r.alergia], ['re', 'Restrição', r.restricao]].filter(x => !nao(x[2]));
const wa = s => { const n = String(s || '').replace(/\D/g, ''); return n ? `https://wa.me/${n.length <= 11 ? '55' + n : n}` : '#' };
const ha = d => { const m = Math.floor((Date.now() - new Date(d)) / 6e4); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} dia(s)` };
const toast = (m, erro) => { const t = document.createElement('div'); t.className = 'toast' + (erro ? ' erro' : ''); t.textContent = m; $('#toasts').append(t); setTimeout(() => t.remove(), 3200) };
const num = (el, v) => { if (el.dataset.v === undefined && primeira) FX.contar(el, v); else { el._c = (el._c || 0) + 1; el.textContent = v } el.dataset.v = v };
const larg = (el, p) => setTimeout(() => el.style.width = Math.min(Math.max(p, 0), 100) + '%', 60);
const ini = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const cobrar = r => { const b = wa(r.telefone_pais || r.telefone); if (b === '#') return '#'; return b + '?text=' + encodeURIComponent(`Oi! Aqui é da liderança do Acampadentro. Falta confirmar o pagamento da inscrição de ${r.nome} (${brl(C.valor)}).${C.pix ? ' Pix: ' + C.pix + '.' : ''} Qualquer dúvida é só falar!`) };
const pagoBtn = r => `<button class="pay ${r.pago ? 'y' : 'n'}" data-id="${r.id}">${r.pago ? 'Pago' : 'Pendente'}</button>`;

/* ---- entrada: sem login volta para a tela de entrada ---- */
(async () => {
  if (!(await auth.logado())) return location.replace('login.html');
  document.body.hidden = false;
  C = await db.cfg(); montaSite(); await carregar();
  vai((location.hash || '#resumo').slice(1));
})();
$('#out').onclick = async () => { await auth.sair(); location.replace('login.html') };

/* ---- navegação entre as seções ---- */
function vai(v, filtro) {
  if (!$('#v-' + v)) v = 'resumo';
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  document.querySelectorAll('#side button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  history.replaceState(null, '', '#' + v); scrollTo(0, 0);
  if (filtro !== undefined) { fPag = filtro; tabela() }
}
$('#side').onclick = e => { const b = e.target.closest('button'); if (b) vai(b.dataset.v) };
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.go === 'saude') fSau = ''; vai(g.dataset.go, g.dataset.f); if (g.dataset.go === 'saude') saude() } });

/* ---- dados ---- */
async function carregar() {
  try { rows = await db.list(); tudo() }
  catch (x) { $('#tb').innerHTML = `<tr><td colspan="4" class="empty">Erro ao carregar: ${esc(x.message)}</td></tr>`; toast('Não foi possível carregar as inscrições', 1) }
}
function tudo() { resumo(); tabela(); saude(); if (aberto) ficha(aberto); primeira = false }

/* ---- RESUMO ---- */
function anel(el, p) {
  el.innerHTML = `<svg viewBox="0 0 120 120" class="ring"><circle class="rb" cx="60" cy="60" r="50"/><circle class="rf" cx="60" cy="60" r="50" pathLength="100"/><text x="60" y="69" text-anchor="middle">${Math.round(p)}%</text></svg>`;
  setTimeout(() => el.querySelector('.rf').style.strokeDasharray = `${Math.min(p, 100)} 100`, 80);
}
function resumo() {
  const n = rows.length, pg = rows.filter(r => r.pago).length, pend = n - pg, sa = rows.filter(r => atenc(r).length).length;
  $('#nIns').textContent = n; $('#nSau').textContent = sa;
  num($('#kIns'), n); num($('#kLiv'), Math.max(C.vagas - n, 0)); num($('#kPag'), pg);
  { const k = $('#kRec'); if (primeira) FX.contar(k, pend * C.valor, v => brl(Math.round(v))); else { k._c = (k._c || 0) + 1; k.textContent = brl(pend * C.valor) } }
  const pv = C.vagas ? n / C.vagas * 100 : 0, pp = n ? pg / n * 100 : 0;
  anel($('#ringV'), pv); anel($('#ringP'), pp);
  $('#rVT').innerHTML = `<b>${n}</b> de ${C.vagas} vagas<br>${Math.max(C.vagas - n, 0)} ainda livres`;
  $('#rPT').innerHTML = `<b>${pg}</b> de ${n} pagaram<br>Recebido: <b>${brl(pg * C.valor)}</b>`;
  const dias = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return [d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'}), rows.filter(r => new Date(r.created_at).toDateString() === d.toDateString()).length] });
  const mxd = Math.max(1, ...dias.map(d => d[1]));
  $('#rDias').innerHTML = dias.map(([l, c]) => `<div class="dcol"><b>${c}</b><div class="dbar"><i data-h="${c / mxd * 100}"></i></div><small>${l}</small></div>`).join('');
  document.querySelectorAll('#rDias i').forEach(i => setTimeout(() => i.style.height = Math.max(+i.dataset.h, 4) + '%', 80));
  const at = [];
  if (pend) at.push(`<div class="at"><span><b>${pend}</b> ${pend === 1 ? 'pessoa ainda não pagou' : 'pessoas ainda não pagaram'}</span><button class="lk" data-go="inscritos" data-f="0">Ver quem falta</button></div>`);
  if (sa) at.push(`<div class="at"><span><b>${sa}</b> ${sa === 1 ? 'pessoa com' : 'pessoas com'} medicamento, alergia ou restrição</span><button class="lk" data-go="saude">Ver cuidados</button></div>`);
  if (n >= C.vagas) at.push(`<div class="at"><span>As vagas esgotaram. Para abrir mais, aumente o total na aba Site.</span><button class="lk" data-go="site">Editar vagas</button></div>`);
  $('#rAt').innerHTML = at.join('') || `<p class="vazio">${n ? 'Tudo certo por aqui: nenhum pagamento pendente e nenhum cuidado especial.' : 'Nenhuma inscrição ainda. Assim que alguém se inscrever, aparece aqui.'}</p>`;
  const c = {}; rows.forEach(r => c[r.camiseta] = (c[r.camiseta] || 0) + 1);
  const mx = Math.max(1, ...Object.values(c));
  $('#rCam').innerHTML = n ? TAMS.map(t => `<div class="cam"><span>${t}</span><div class="bar"><i data-w="${(c[t] || 0) / mx * 100}"></i></div><span>${c[t] || 0}</span></div>`).join('') : '<p class="vazio">Sem inscrições.</p>';
  document.querySelectorAll('#rCam i').forEach(i => larg(i, +i.dataset.w));
  $('#rUlt').innerHTML = rows.slice(0, 5).map(r => `<div class="ult"><span class="who"><span class="av">${ini(r.nome)}</span><b>${esc(r.nome)}</b></span><small>${ha(r.created_at)}</small></div>`).join('') || '<p class="vazio">Sem inscrições.</p>';
}

/* ---- INSCRITOS ---- */
function tabela() {
  const n = rows.length, pg = rows.filter(r => r.pago).length;
  $('#fPag').innerHTML = [['', 'Todos', n], ['1', 'Pagos', pg], ['0', 'Não pagos', n - pg]].map(([v, l, c]) => `<button data-f="${v}" class="${fPag === v ? 'on' : ''}">${l} (${c})</button>`).join('');
  const q = $('#q').value.toLowerCase(), o = $('#ord').value;
  const l = rows.filter(r => (!fPag || +!!r.pago === +fPag) && [r.nome, r.telefone, r.email].join(' ').toLowerCase().includes(q));
  if (o === 'nome') l.sort((a, b) => String(a.nome).localeCompare(b.nome, 'pt-BR')); else if (o === 'pend') l.sort((a, b) => (+!!a.pago) - (+!!b.pago));
  $('#tb').innerHTML = l.length ? l.map(r => { const a = atenc(r).length; return `<tr class="row" data-id="${r.id}">
    <td><div class="who"><span class="av">${ini(r.nome)}</span><div><b>${esc(r.nome)}</b><small>${idade(r.nascimento)} anos${r.igreja ? ' · ' + esc(r.igreja) : ''}</small></div></div></td>
    <td>${esc(r.telefone)}</td>
    <td><div class="pc">${pagoBtn(r)}${r.pago ? '' : `<a class="cob" href="${cobrar(r)}" target="_blank" rel="noopener">Cobrar</a>`}</div></td>
    <td>${a ? `<span class="flag">${a} ${a === 1 ? 'item' : 'itens'}</span>` : '<small>Nada</small>'}</td></tr>` }).join('')
    : `<tr><td colspan="4" class="empty">${n ? 'Ninguém encontrado com esse filtro.' : 'Nenhuma inscrição ainda.'}</td></tr>`;
}
$('#fPag').onclick = e => { const b = e.target.closest('button'); if (b) { fPag = b.dataset.f; tabela() } };
$('#q').oninput = $('#ord').onchange = tabela;
$('#tb').onclick = async e => {
  if (e.target.closest('a')) return;
  const p = e.target.closest('.pay');
  if (p) { e.stopPropagation(); return alternar(p.dataset.id) }
  const t = e.target.closest('tr.row'); if (t) ficha(t.dataset.id);
};
async function alternar(id) {
  const r = rows.find(x => x.id == id); if (!r) return;
  try { await db.pay(id, !r.pago); rows = await db.list(); tudo(); toast(r.pago ? `Pagamento de ${r.nome} desfeito` : `${r.nome} marcou como pago`) }
  catch (x) { toast('Erro: ' + x.message, 1) }
}

/* ---- ficha da pessoa ---- */
const kv = (k, v, o = {}) => `<div class="kv"><span>${k}</span><b class="${o.hl && !nao(v) ? 'hl' : ''}${!v ? 'nd' : ''}">${o.html && v ? v : (esc(v) || 'Não informado')}</b></div>`;
function ficha(id) {
  const r = rows.find(x => x.id == id); if (!r) { fechar(); return }
  aberto = id;
  $('#drBody').innerHTML = `<button class="dx" data-close>Fechar</button>
    <h2 class="lilita">${esc(r.nome)}</h2><p class="sub">${idade(r.nascimento)} anos · inscrito ${ha(r.created_at)}</p>
    <div class="dsec"><h4>Pagamento</h4><div class="prow">${pagoBtn(r)}<button class="btn sm" data-pay="${r.id}">${r.pago ? 'Desfazer pagamento' : 'Marcar como pago'}</button>${r.pago ? '' : `<a class="btn sm alt" href="${cobrar(r)}" target="_blank" rel="noopener">Cobrar no WhatsApp</a>`}</div><small>Valor da inscrição: ${brl(C.valor)}</small></div>
    <div class="dsec"><h4>Participante</h4>
      ${kv('Nascimento', r.nascimento ? new Date(r.nascimento + 'T12:00').toLocaleDateString('pt-BR') : '')}${kv('Camiseta', r.camiseta)}${kv('Igreja / célula', r.igreja)}
      ${kv('WhatsApp', r.telefone && `<a href="${wa(r.telefone)}" target="_blank" rel="noopener">${esc(r.telefone)}</a>`, {html: 1})}${kv('E-mail', r.email)}</div>
    <div class="dsec"><h4>Pais ou responsável</h4>${kv('Nome', r.nome_pais)}${kv('Telefone', r.telefone_pais && `<a href="${wa(r.telefone_pais)}" target="_blank" rel="noopener">${esc(r.telefone_pais)}</a>`, {html: 1})}</div>
    <div class="dsec"><h4>Saúde e cuidados</h4>${kv('Medicamento', r.medicamento, {hl: 1})}${kv('Alergia', r.alergia, {hl: 1})}${kv('Restrição', r.restricao, {hl: 1})}${kv('Observações', r.obs)}</div>
    <div class="danger"><button class="x" data-del="${r.id}">Excluir esta inscrição</button></div>`;
  $('#dr').classList.remove('hide');
}
function fechar() { aberto = null; $('#dr').classList.add('hide') }
addEventListener('keydown', e => { if (e.key === 'Escape') fechar() });
$('#dr').onclick = async e => {
  if (e.target.closest('[data-close]')) return fechar();
  const p = e.target.closest('[data-pay],.pay'); if (p) return alternar(p.dataset.pay || p.dataset.id);
  const d = e.target.closest('[data-del]');
  if (d) {
    if (d.dataset.armed !== '1') { d.dataset.armed = '1'; d.textContent = 'Clique de novo para confirmar a exclusão'; setTimeout(() => { d.dataset.armed = ''; d.textContent = 'Excluir esta inscrição' }, 3500); return }
    try { await db.del(d.dataset.del); fechar(); rows = await db.list(); tudo(); toast('Inscrição excluída') } catch (x) { toast('Erro: ' + x.message, 1) }
  }
};

/* ---- SAÚDE ---- */
function saude() {
  const com = rows.filter(r => atenc(r).length);
  const cnt = k => com.filter(r => atenc(r).some(a => a[0] === k)).length;
  $('#fSau').innerHTML = [['', 'Todos', com.length], ['med', 'Medicamento', cnt('med')], ['al', 'Alergia', cnt('al')], ['re', 'Restrição', cnt('re')]].map(([v, l, c]) => `<button data-f="${v}" class="${fSau === v ? 'on' : ''}">${l} (${c})</button>`).join('');
  const l = com.filter(r => !fSau || atenc(r).some(a => a[0] === fSau));
  $('#sCards').innerHTML = l.map(r => `<article class="scard"><header><b>${esc(r.nome)}</b><small>${idade(r.nascimento)} anos · responsável: ${esc(r.nome_pais)} ${esc(r.telefone_pais)}</small></header>
    ${atenc(r).filter(a => !fSau || a[0] === fSau).map(a => `<p class="pill ${a[0]}"><span>${a[1]}</span>${esc(a[2])}</p>`).join('')}${!nao(r.obs) ? `<p class="pill ob"><span>Observações</span>${esc(r.obs)}</p>` : ''}</article>`).join('')
    || `<p class="vazio">${rows.length ? 'Ninguém com esse tipo de cuidado.' : 'Nenhuma inscrição ainda.'}</p>`;
}
$('#fSau').onclick = e => { const b = e.target.closest('button'); if (b) { fSau = b.dataset.f; saude() } };

/* ---- EXCEL ---- */
$('#xl').onclick = () => {
  if (!rows.length) return toast('Ainda não há inscrições para baixar', 1);
  const data = rows.map(r => ({Nome: r.nome, Idade: idade(r.nascimento), Nascimento: r.nascimento, Telefone: r.telefone, Email: r.email, Responsável: r.nome_pais, 'Telefone responsável': r.telefone_pais, Medicamento: r.medicamento, Alergia: r.alergia, Restrição: r.restricao, Camiseta: r.camiseta, Igreja: r.igreja, Observações: r.obs, Pagou: r.pago ? 'Sim' : 'Não', 'Inscrito em': new Date(r.created_at).toLocaleString('pt-BR')}));
  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = Object.keys(data[0]).map(k => ({wch: /^(Med|Alerg|Rest|Obs)/.test(k) ? 32 : Math.max(k.length + 2, 18)}));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Inscritos'); XLSX.writeFile(wb, 'inscritos-acampadentro.xlsx');
  toast('Planilha baixada');
};

/* ---- SITE: editor organizado por grupos ---- */
const GRUPOS = [
  ['Evento', 'Aparece no topo do site, na contagem regressiva e nos cartões de informação.', [
    ['data_texto', 'Data exibida', 'Ex.: 08 e 09 de fevereiro'],
    ['inicio', 'Início do evento', 'A contagem regressiva termina nesse dia e horário.', 'datetime-local'],
    ['local', 'Local', 'Ex.: nome do sítio e cidade']]],
  ['Valor e vagas', 'Usados no contador de vagas do site e nas contas deste painel.', [
    ['valor', 'Valor da inscrição (R$)', '', 'number'],
    ['vagas', 'Total de vagas', 'Quando chegar nesse número, as inscrições fecham sozinhas.', 'number']]],
  ['Pagamento e contato', 'Aparecem na tela de sucesso, logo depois que a pessoa se inscreve.', [
    ['pix', 'Chave Pix', 'CPF, telefone, e-mail ou chave aleatória'],
    ['whatsapp', 'WhatsApp da liderança', 'Só números, com DDD. É para onde vai o comprovante.']]],
  ['Topo do site', 'O que a pessoa lê logo abaixo da logo.', [
    ['chamada', 'Frase de destaque', '', 'a', 2],
    ['versiculo', 'Versículo', 'As palavras “enraizados e edificados nele” ganham destaque verde.', 'a', 3],
    ['versiculo_ref', 'Referência do versículo']]],
  ['Sobre o evento', 'Texto da seção que explica o acampamento.', [
    ['sobre_titulo', 'Título da seção'],
    ['sobre', 'Texto', 'Deixe uma linha em branco para separar os parágrafos.', 'a', 9]]],
  ['Programação', 'Uma atividade por linha, no formato Dia|Horário|Atividade. As atividades do mesmo dia ficam juntas.', [
    ['programacao', 'Atividades', 'Exemplo: Sábado|08:00|Chegada e credenciamento', 'a', 12]]],
  ['O que levar', 'Um item por linha.', [['levar', 'Lista de itens', '', 'a', 9]]]
];
function montaSite() {
  $('#grupos').innerHTML = GRUPOS.map(([t, h, cs]) => `<section class="grp"><h3>${t}</h3><p class="help">${h}</p><div class="cfgf">${cs.map(([k, l, d, tp, r]) =>
    `<label class="${tp === 'a' || k === 'pix' ? 'full' : ''}">${l}${d ? `<small>${d}</small>` : ''}${tp === 'a' ? `<textarea name="${k}" rows="${r}">${esc(C[k])}</textarea>` : `<input name="${k}" type="${tp || 'text'}" value="${esc(C[k])}">`}</label>`).join('')}</div></section>`).join('');
}
$('#tCont').addEventListener('submit', async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)); d.valor = +d.valor || 0; d.vagas = +d.vagas || 0;
  try { await db.saveCfg(d); C = {...DEF, ...d}; tudo(); toast('Salvo! O site já mostra o novo conteúdo.') }
  catch (x) { toast('Erro ao salvar: ' + x.message, 1) }
});

/* ---- trocar a senha do painel ---- */
$('#fSenha').addEventListener('submit', async e => {
  e.preventDefault();
  const v = $('#nSenha').value;
  if (!sb) return toast('No modo demonstração a senha fica no js/config.js', 1);
  const {error} = await sb.auth.updateUser({password: v});
  if (error) return toast('Não deu certo: ' + error.message, 1);
  $('#nSenha').value = ''; toast('Senha trocada! Use a nova no próximo login.');
});
