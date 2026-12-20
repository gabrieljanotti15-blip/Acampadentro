/* ===== BANCO DE DADOS (Supabase, ou modo demonstração no navegador) ===== */
const T = CFG.TABELA;
const demo = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
};
const db = {
  async list() { if (sb) { const {data, error} = await sb.from(T).select('*').order('created_at', {ascending: false}); if (error) throw error; return data } return demo.get('acd') || [] },
  async add(r) { if (sb) { const {error} = await sb.from(T).insert(r); if (error) throw error; return } const l = demo.get('acd') || []; l.unshift({...r, id: Date.now(), created_at: new Date().toISOString(), pago: false}); demo.set('acd', l) },
  async pay(id, v) { if (sb) { const {error} = await sb.from(T).update({pago: v}).eq('id', id); if (error) throw error; return } demo.set('acd', (demo.get('acd') || []).map(r => r.id == id ? {...r, pago: v} : r)) },
  async del(id) { if (sb) { const {error} = await sb.from(T).delete().eq('id', id); if (error) throw error; return } demo.set('acd', (demo.get('acd') || []).filter(r => r.id != id)) },
  async count() { if (sb) { const {data, error} = await sb.rpc('total_inscritos'); if (error) throw error; return data } return (demo.get('acd') || []).length },
  async cfg() { try { if (sb) { const {data} = await sb.from('config').select('dados').eq('id', 1).maybeSingle(); return {...DEF, ...(data?.dados || {})} } return {...DEF, ...(demo.get('acd_cfg') || {})} } catch { return {...DEF} } },
  async saveCfg(d) { if (sb) { const {error} = await sb.from('config').upsert({id: 1, dados: d}); if (error) throw error; return } demo.set('acd_cfg', d) }
};
/* login do admin */
const auth = {
  async entrar(email, senha) {
    if (sb) { const {error} = await sb.auth.signInWithPassword({email, password: senha}); if (error) throw new Error('E-mail ou senha incorretos.'); return }
    if (senha !== CFG.SENHA_DEMO) throw new Error('Senha incorreta.');
    sessionStorage.setItem('acd_adm', '1');
  },
  async logado() { if (sb) { const {data} = await sb.auth.getSession(); return !!data.session } return sessionStorage.getItem('acd_adm') === '1' },
  async sair() { if (sb) await sb.auth.signOut(); sessionStorage.removeItem('acd_adm') }
};
