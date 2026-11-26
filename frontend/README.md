# Frontend – Inscrição em Oficinas (DSW – AV2)

Interface em **React** com **Tailwind CSS 4.3.0**, integrada à API da AV1 (Node/Express + Prisma + PostgreSQL).

**Aplicação publicada:** _preencher com a URL da Vercel_
**API publicada:** _preencher com a URL do Render_

## Tecnologias e versões

| Tecnologia | Versão |
|---|---|
| React / React DOM | ^19.1 |
| React Router | ^7.6 |
| tailwindcss | **4.3.0** (fixada, sem `^`/`~`) |
| @tailwindcss/vite (integração oficial) | **4.3.0** (mesma versão) |
| Vite | ^7 |

## Executar localmente

Backend rodando (ver README da API) e então:

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm run dev              # http://localhost:5173
```

No `.env` da API, `CORS_ORIGIN` deve conter a URL do frontend (ex.: `http://localhost:5173`).

Build de produção: `npm run build`.

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL base da API (sem barra no final). Não é segredo: nunca coloque chaves ou senhas em variáveis `VITE_*`. |

## Funcionalidades

- Cadastro, login (JWT salvo no navegador) e logout.
- Páginas protegidas (`ProtectedRoute`) e ações exibidas conforme o perfil. A API continua sendo a barreira real de segurança.
- **USER:** lista oficinas, inscreve-se, cancela e vê "Minhas inscrições".
- **ADMIN:** CRUD completo de oficinas (criar, editar, excluir) e lista de inscritos.
- Regra de negócio refletida na interface: capacidade esgotada, inscrição duplicada e oficina encerrada exibem a mensagem retornada pela API.
- Tratamento de sessão expirada (volta ao login com aviso), erros de validação, acesso negado e falha de rede.
- Mensagens de sucesso/erro (toasts), estados de carregamento e listas vazias.

## Estrutura

```
src/
  services/api.js        chamadas à API, token e tratamento de 401
  context/               AuthContext (sessão) e ToastContext (mensagens)
  components/            Navbar, ProtectedRoute, Modal, formulários, cards
  pages/                 Login, Register, Workshops, MyEnrollments
```

## Componentes e fontes

Os componentes (cartões, modais, formulários, menu) foram escritos com classes utilitárias do Tailwind.
_Se você adaptar componentes prontos de algum site, liste aqui o nome, a URL e a licença de cada um._

## Publicação

**Backend (Render – Web Service)**
- Build: `npm install && npm run generate && npm run migrate:deploy`
- Start: `npm start`
- Banco: MySQL em nuvem acessível pelo Render (o Render não oferece MySQL gerenciado)
- Variáveis: `DATABASE_URL` (`mysql://usuario:senha@host:porta/banco`), `DB_SSL=true` se o provedor exigir TLS, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN` (URL da Vercel)
- Admin inicial: rode `npm run seed` localmente com `DATABASE_URL` apontando para a URL **externa** do banco publicado e `ADMIN_EMAIL`/`ADMIN_PASSWORD` definidos.

**Frontend (Vercel)**
- Framework: Vite; build `npm run build`; saída `dist`
- Variável: `VITE_API_URL` = URL do Render
- `vercel.json` já redireciona todas as rotas para `index.html` (SPA).
