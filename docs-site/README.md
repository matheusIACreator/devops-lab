# Portal de documentação

Next.js/React com shadcn, exportado estaticamente para GitHub Pages. O conteúdo vem de ../docs; referências Terraform são geradas pelo workflow Documentation antes do build.

## Desenvolvimento

Dentro desta pasta:

```powershell
npm ci
npm run dev -- --port 3002
```

## Build e navegação no prefixo do Pages

```powershell
$env:PAGES_BASE_PATH = "/devops-lab"
npm run build
npx playwright install chromium
npm run test:e2e
```

O build gera out. Sem PAGES_BASE_PATH, o portal usa a raiz do host. Os testes cobrem links Markdown, navegação, tabelas, busca, assets e telas desktop/celular.

Os componentes foram criados com o CLI oficial shadcn init/add. O build não recebe state, planos, credenciais Azure ou valores de terraform.tfvars.
