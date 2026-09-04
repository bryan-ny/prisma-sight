# Banco de Dados MySQL — PRISMA ONE

Esta pasta contém os scripts e definições de banco de dados **MySQL** para o projeto **PRISMA ONE**.

---

## 📁 Estrutura de Arquivos

- **`schema.sql`**: Script completo DDL para criação do banco de dados `prisma_sight` e de todas as tabelas com relacionamentos e índices.
- **`migrations/`**: Histórico de migrações e evolução do banco.

---

## 🚀 Como Executar o Script no seu MySQL

### 1. Via Terminal / CLI do MySQL:
```bash
mysql -u root -p < mysql/schema.sql
```

### 2. Via phpMyAdmin / DBeaver / MySQL Workbench:
1. Abra sua ferramenta de gerenciamento do MySQL.
2. Abra o arquivo `mysql/schema.sql` ou cole o conteúdo na aba SQL.
3. Execute o script.

### 3. Via Docker (Opcional):
```bash
docker run --name prisma-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=prisma_sight -p 3306:3306 -d mysql:8.0
```

---

## ⚙️ Variáveis de Ambiente (.env)

Certifique-se de configurar o arquivo `.env` na raiz do projeto com as credenciais do seu servidor MySQL:

```env
MYSQL_HOST="localhost"
MYSQL_PORT="3306"
MYSQL_USER="root"
MYSQL_PASSWORD=""
MYSQL_DATABASE="prisma_sight"
JWT_SECRET="prisma_sight_jwt_secret_key_2026_super_secure"
```

> **Nota:** A aplicação possui auto-criação de tabelas caso o banco de dados `prisma_sight` já exista no seu servidor MySQL.
