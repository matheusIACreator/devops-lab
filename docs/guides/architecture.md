# Arquitetura e acesso

O projeto separa aplicação, documentação, estado de infraestrutura e verificações operacionais.

## Aplicação Azure

O navegador acessa um Container App público por HTTPS. O container oferece interface Next.js e as rotas /api/health, /api/version e /api/work.

O Container App usa uma identidade de runtime com AcrPull no Azure Container Registry. Não há senha de registry no frontend. A configuração mantém zero a duas réplicas; após um período ocioso, o primeiro acesso pode aguardar a inicialização.

Quando a assinatura limita ambientes Container Apps, o laboratório referencia um ambiente existente. O Terraform não assume gestão nem destrói esse ambiente compartilhado. Os logs seguem a configuração dele.

## Identidade de deploy

GitHub Actions troca um token OIDC por acesso temporário à Azure. A confiança inclui repositório e environment azure-lab. O environment aceita a branch main.

A identidade pode atualizar o app, publicar imagens e acessar os recursos necessários à revisão. Novos repositórios GitHub usam IDs imutáveis no subject: o valor deve coincidir exatamente com o token emitido.

## Identidade de drift

Uma identidade diferente recebe Reader nos recursos de infraestrutura e Storage Blob Data Reader no container do state. A verificação usa o environment azure-drift.

O provider AzureRM também precisa consultar os secrets do Container App durante refresh, mesmo quando nenhum secret foi configurado. Uma permissão específica permite essa leitura apenas no app do lab. Isso não permite alterar ou apagar o app, mas significa que o job deve ser tratado como tendo acesso a dados sensíveis.

## State e release

O bootstrap prepara a migração do state para Azure Blob privado, com autenticação Entra, versionamento e retenção de exclusões de sete dias. Chaves compartilhadas e acesso anônimo ficam desabilitados. O endpoint de rede é público e exige autenticação; não se trata de um private endpoint. Até executar essa migração, o laboratório mantém seu state local.

Uma segunda chave de blob registra a imagem e a revisão aprovadas pelo workflow de deploy. O drift lê essa referência para não confundir uma publicação autorizada com uma alteração manual.

O storage de state tem bootstrap separado. Ele permanece após destruir a aplicação para permitir auditoria e recuperação; só deve ser removido depois de conferir o encerramento.

## Portal GitHub Pages

O portal é um export estático Next.js com componentes shadcn gerados pelo CLI oficial. Não consulta a Azure no navegador e não recebe state, credenciais, planos ou configurações privadas durante o build.
