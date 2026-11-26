# API de Inscrição em Oficinas (DSW – AV1)

API REST em **Node.js + Express** (arquitetura MVC), **Prisma ORM 7.10.0** e **MySQL**, com autenticação **JWT** e senhas com hash (bcrypt).

## Tecnologias e versões

| Tecnologia | Versão |
|---|---|
| Node.js | 20+ |
| Express | ^4.21 |
| prisma / @prisma/client | **7.10.0** (fixada, sem `^`/`~`) |
| @prisma/adapter-mariadb (MySQL) | 7.10.0 |
| MySQL | 8+ |
| jsonwebtoken / bcryptjs / zod | JWT, hash e validação |

## Estrutura (MVC)

```
prisma/            schema.prisma, migrations/, seed.js
src/
  routes/          definição das rotas
  controllers/     recebem a requisição e devolvem a resposta
  services/        regras de negócio e acesso aos dados (Prisma)
  middlewares/     autenticação/autorização, validação, erros
  validators/      schemas Zod
  config/          cliente Prisma
```

## Como executar

```bash
npm install
cp .env.example .env        # edite DATABASE_URL, JWT_SECRET, ADMIN_*
npm run generate            # gera o Prisma Client
npm run migrate             # cria as tabelas (migration inicial: nome "init")
npm run seed                # cria o usuário ADMIN
npm run dev                 # http://localhost:3000
```

Para produção: `npm run migrate:deploy && npm start`.

## Variáveis de ambiente

Ver `.env.example`: `DATABASE_URL` (formato `mysql://usuario:senha@host:3306/banco`), `DB_SSL` (`true` se o banco em nuvem exigir TLS), `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, `CORS_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

## Perfis e autorização

- **USER** (cadastro público): vê oficinas, inscreve-se, cancela e lista **apenas as próprias** inscrições.
- **ADMIN** (criado via seed): cria, altera e exclui oficinas; vê os inscritos de cada oficina.

## Regras de negócio

1. **Capacidade**: inscrição bloqueada (409) quando a oficina atingiu o limite de vagas. Executada em transação `Serializable` para evitar corrida na última vaga (em caso de deadlock no MySQL, a transação é repetida até 3 vezes).
2. Inscrição duplicada bloqueada (409).
3. Inscrição em oficina já realizada bloqueada (409).
4. Ao editar, a capacidade não pode ficar menor que o número de inscritos (409).

## Rotas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | /auth/register | público | Cadastro (perfil USER) |
| POST | /auth/login | público | Login; retorna `token` JWT |
| GET | /auth/me | autenticado | Dados do usuário logado |
| GET | /workshops | autenticado | Lista oficinas com vagas restantes |
| GET | /workshops/:id | autenticado | Detalhe |
| POST | /workshops | ADMIN | Cria oficina |
| PUT | /workshops/:id | ADMIN | Atualiza oficina |
| DELETE | /workshops/:id | ADMIN | Exclui oficina |
| POST | /workshops/:id/enrollments | autenticado | Inscreve o usuário logado |
| DELETE | /workshops/:id/enrollments | autenticado | Cancela a própria inscrição |
| GET | /enrollments/me | autenticado | Minhas inscrições |
| GET | /workshops/:id/enrollments | ADMIN | Inscritos da oficina |

Header das rotas protegidas: `Authorization: Bearer <token>`.

### Exemplos

```json
POST /auth/register
{ "nome": "Maria", "email": "maria@exemplo.com", "senha": "123456" }

POST /workshops   (ADMIN)
{ "titulo": "Introdução ao React", "descricao": "Básico", "data": "2026-12-10T14:00:00Z", "local": "Lab 2", "capacidade": 2 }
```

## Códigos HTTP

400 dados inválidos · 401 sem token/token inválido · 403 perfil sem permissão · 404 não encontrado · 409 regra de negócio violada · 500 erro interno.
