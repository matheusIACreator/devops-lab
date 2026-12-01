# Começar localmente

Requisitos: Git, Node.js 22 ou superior, npm e Docker Desktop com Linux containers para testar a imagem.

## Aplicação

```powershell
git clone https://github.com/matheusIACreator/devops-lab.git
cd devops-lab/web
npm ci
npm run dev
```

Abra http://localhost:3000. O painel verifica a própria API a cada 15 segundos. O botão de teste envia 20 requisições com concorrência quatro.

## Testes de API

Com a aplicação rodando, execute na raiz:

```powershell
node scripts/smoke.mjs http://localhost:3000
node --test scripts/smoke.test.mjs
node scripts/load.mjs http://localhost:3000 100 5
```

O smoke testa saúde, versão, trabalho, validação de entrada e request IDs. O script de carga grava um relatório local. Execute carga somente em serviços que você administra.

## Container

Pare o servidor npm antes de usar a mesma porta com Docker:

```powershell
docker compose up --build -d
docker compose ps
docker compose logs -f
docker compose down
```

A imagem usa build em etapas, saída standalone do Next.js no Linux e usuário sem privilégios.

## Portal de documentação

```powershell
cd docs-site
npm ci
npm run dev -- --port 3002
```

Abra http://localhost:3002. O portal lê apenas a pasta docs. Alterações na referência Terraform são geradas pelo terraform-docs.

Para validar o mesmo prefixo usado no GitHub Pages:

```powershell
# Na raiz do projeto:
$env:PAGES_BASE_PATH = "/devops-lab"
npm --prefix docs-site run build
npm --prefix docs-site exec playwright install chromium
npm --prefix docs-site run test:e2e
```
