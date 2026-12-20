/* ===== CONFIGURAÇÃO — é o único arquivo que você precisa editar ===== */
const CFG = {
  SUPABASE_URL: 'https://faddlfjuseoimzetdrog.supabase.co',
  SUPABASE_KEY: 'sb_publishable_R9z3BgzatYIkw4UgJB4d5w_d3J9htYy',   // chave pública (pode ficar no site)
  TABELA: 'inscricoes',
  ADMIN_EMAIL: 'admin@acampadentro.com',   // e-mail fixo do admin (o login pede só a senha). Crie esse usuário no Supabase.
  SENHA_DEMO: 'admin12'     // só vale no modo demonstração (sem Supabase)
};

/* Conteúdo padrão do site. Depois de publicar, você edita tudo isso
   no painel (aba "Conteúdo do site"), sem mexer no código. */
const DEF = {
  data_texto: '08 e 09 de fevereiro',
  inicio: '2027-02-08T08:00',
  local: 'Local a confirmar',
  valor: 120,
  vagas: 60,
  pix: '',
  whatsapp: '',
  chamada: 'Dois dias para criar raízes, fortalecer a fé e viver tudo o que Deus preparou para a gente.',
  versiculo: '“Portanto, continuem a viver em união com Cristo Jesus, o Senhor. Estejam firmes nele, enraizados e edificados nele, fortaleçam a fé de vocês, como foi ensinado, e sejam cheios de gratidão.”',
  versiculo_ref: 'Colossenses 2:6-7',
  sobre_titulo: 'O que é o Acampadentro?',
  sobre: 'O Acampadentro é um acampamento de dois dias para a nossa juventude parar o ritmo, estar junto e ouvir Deus de perto: louvor, Palavra, dinâmicas, gincanas e muita amizade.\n\nNeste ano o tema é Enraizados. Uma árvore só fica de pé quando suas raízes são fundas, e é isso que vamos buscar: firmar a vida em Cristo, ser edificados nele e crescer com gratidão.\n\nVenha com os amigos, traga quem você ama e prepare o coração.',
  programacao: 'Sábado|08:00|Chegada e credenciamento\nSábado|09:00|Abertura e louvor\nSábado|10:30|Palavra: firmes nele\nSábado|12:30|Almoço\nSábado|14:00|Gincana e dinâmicas\nSábado|19:30|Jantar e fogueira\nSábado|21:00|Noite de louvor\nDomingo|08:00|Café da manhã\nDomingo|09:30|Palavra: edificados nele\nDomingo|11:30|Momento de gratidão\nDomingo|12:30|Almoço e encerramento',
  levar: 'Bíblia e caderno\nRoupa de frio e agasalho\nRoupa de cama ou saco de dormir\nLanterna\nToalha e itens de higiene\nGarrafa de água\nMedicamentos de uso contínuo\nDocumento com foto'
};
