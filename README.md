# Repassa Especialistas

Plataforma interna de indicação de leads para os times Digital e Key Account.

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse: http://localhost:5173

## Como fazer deploy no Vercel (recomendado)

### Opção 1 — Via GitHub (mais fácil)

1. Crie um repositório no GitHub e faça upload desta pasta
2. Acesse [vercel.com](https://vercel.com) e clique em **Add New Project**
3. Conecte seu GitHub e selecione o repositório
4. Clique em **Deploy** — pronto!

### Opção 2 — Via CLI

```bash
npm install -g vercel
vercel
```

Siga as instruções no terminal. O Vercel detecta automaticamente que é um projeto Vite/React.

## Senha de acesso

As áreas **Funil** (edição) e **Base** são protegidas por senha.

Senha padrão: `stone2025`

Para alterar, edite a linha no arquivo `src/App.jsx`:
```js
const ADMIN_PASS = "stone2025";
```

## Observação sobre os dados

Os dados são salvos no **localStorage do navegador** de cada usuário.
Para uma base compartilhada entre todos do time, seria necessário integrar um backend (ex: Firebase, Supabase).
