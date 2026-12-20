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
O painel pede apenas a senha. Por trás ele usa o e-mail fixo `ADMIN_EMAIL` do `js/config.js`
(padrão: admin@acampadentro.com). No Supabase, em Authentication > Users > Add user, crie esse
e-mail com a senha que você quiser (marque Auto Confirm User).

## Inscrição salva no aparelho
Ao se inscrever, a pessoa fica com a inscrição salva no celular/computador: a página mostra o
comprovante, o Pix e o botão "Baixar comprovante" (PNG) sempre que ela voltar. O que ela digita
no formulário também fica salvo como rascunho até enviar.

## Como ligar o Supabase
1. Crie o projeto em supabase.com e rode o `supabase.sql` no SQL Editor.
2. Em Authentication > Users, crie o e-mail e a senha do admin.
3. Em `js/config.js`, cole `SUPABASE_URL` e `SUPABASE_KEY` (Project Settings > API, chave "anon public").

## Como testar
Abra o `index.html` no navegador. Sem Supabase ele roda em modo demonstração
(dados salvos só no seu navegador; senha do painel: admin123).

## Como publicar
Suba a pasta inteira em Netlify, Vercel ou GitHub Pages. O painel fica em `/login.html`.
