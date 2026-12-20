/* ===== COMPROVANTE EM IMAGEM (PNG) =====
   Gerado no próprio aparelho, para a pessoa guardar ou mandar à liderança. */
const Comprovante = {
  async baixar(t, C) {
    try { await document.fonts.load('52px "Lilita One"'); await document.fonts.load('700 26px Nunito') } catch {}
    const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'assets/logo.webp' });
    const W = 1000, H = 620, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const caixa = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h) };
    g.fillStyle = '#0e2412'; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, 0, 40, W / 2, 0, 620); gr.addColorStop(0, '#2f7a36'); gr.addColorStop(1, 'rgba(14,36,18,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#f6ecd3'; g.lineWidth = 8; caixa(16, 16, W - 32, H - 32, 30); g.stroke();
    if (img) { const w = 400, h = w * img.height / img.width; g.drawImage(img, (W - w) / 2, 38, w, h) }
    g.textAlign = 'center';
    g.fillStyle = '#8fd43d'; g.font = '800 22px Nunito, sans-serif'; g.fillText('C O M P R O V A N T E   D E   I N S C R I Ç Ã O', W / 2, 282);
    let fs = 60; g.fillStyle = '#f6ecd3'; do { g.font = `${fs}px "Lilita One", Impact, sans-serif`; fs -= 2 } while (g.measureText(t.nome).width > 880 && fs > 24);
    g.fillText(t.nome, W / 2, 352);
    g.fillStyle = '#f6ecd3'; g.font = '700 28px Nunito, sans-serif'; g.fillText([C.data_texto, C.local].filter(Boolean).join('  ·  '), W / 2, 402);
    g.fillStyle = '#b9c9ad'; g.font = '700 24px Nunito, sans-serif';
    g.fillText(`Código ${t.cod}  ·  Inscrito em ${new Date(t.quando).toLocaleDateString('pt-BR')}`, W / 2, 442);
    const st = 'AGUARDANDO CONFIRMAÇÃO DO PAGAMENTO'; g.font = '800 22px Nunito, sans-serif'; const sw = g.measureText(st).width + 50;
    g.fillStyle = '#6cb52a'; caixa((W - sw) / 2, 466, sw, 46, 23); g.fill(); g.fillStyle = '#0e2412'; g.fillText(st, W / 2, 497);
    g.fillStyle = '#f6ecd3'; g.font = '700 24px Nunito, sans-serif';
    if (C.pix) g.fillText(`Pix: ${C.pix}  ·  ${brl(C.valor)}`, W / 2, 553);
    g.fillStyle = '#b9c9ad'; g.font = '600 20px Nunito, sans-serif'; g.fillText('Guarde este comprovante e envie para a liderança junto com o pagamento.', W / 2, 590);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `comprovante-${t.cod}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000) });
  }
};
