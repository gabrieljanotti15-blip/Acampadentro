# Acampadentro Enraizados — site de inscrição

## Páginas
- `index.html`     página inicial do evento (contagem, sobre, programação, o que levar)
- `inscricao.html` formulário de inscrição
- `login.html`     entrada da liderança
- `admin.html`     painel com 4 seções: Resumo, Inscritos, Saúde e Site (edição dos textos)

## Pastas
- `css/`    style.css (base), fx.css (animações), home.css, form.css, admin.css
- `js/`     config.js (**o único que você edita**), common.js, db.js, fx.js (animações), e um arquivo por página
- `assets/` logo.webp

## Login do painel (só senha)
O painel pede apenas a senha. Rodando o `supabase.sql`, o usuário do painel é criado sozinho,
com a senha padrão **admin12**. Troque depois em: painel > Site > Segurança.

## Inscrição salva no aparelho
Ao se inscrever, a pessoa fica com a inscrição salva no celular/computador: a página mostra o
comprovante, o Pix e o botão "Baixar comprovante" (PNG) sempre que ela voltar. O que ela digita
no formulário também fica salvo como rascunho até enviar.

## Validação do formulário
`js/validacao.js` cuida dos campos: telefones só com números e máscara (21) 99999-9999,
nomes só com letras e primeira letra maiúscula, e-mail em minúsculas, textos organizados.

## Como ligar o Supabase
1. Crie o projeto em supabase.com e rode o `supabase.sql` no SQL Editor.
2. Pronto: o usuário do painel já é criado pelo próprio SQL (senha admin12).
3. Em `js/config.js`, cole `SUPABASE_URL` e `SUPABASE_KEY` (Project Settings > API, chave "anon public").

## Como testar
Abra o `index.html` no navegador. Sem Supabase ele roda em modo demonstração
(dados salvos só no seu navegador; senha do painel: admin123).

## Como publicar
Suba a pasta inteira em Netlify, Vercel ou GitHub Pages. O painel fica em `/login.html`.
