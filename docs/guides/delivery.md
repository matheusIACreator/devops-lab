# Entrega e rollback

Uma imagem usa o SHA completo do commit como tag. A revisão servida pela API identifica o código efetivamente em execução.

## Validação

O workflow Validate roda em pushes para main e pull requests. Ele verifica tipos, lint, build, interface desktop/celular, imagem Docker e smoke test. Também valida Terraform e os testes de espera pela revisão.

O workflow Documentation gera a referência de infraestrutura e constrói o portal sem credenciais Azure. Pull requests validam o site; a publicação no Pages ocorre na main.

## Publicar na Azure

Execute Deploy Azure na aba Actions, na branch main. Deixe image_tag vazio para construir o commit selecionado.

O workflow autentica por OIDC, constrói e testa a imagem, publica no ACR e atualiza o Container App. Depois aguarda a revisão correta em /api/health e /api/version por até 120 segundos.

Os testes de navegador são executados na URL publicada. Somente após o sucesso, o workflow atualiza o blob privado com a release aprovada.

## Rollback

Execute o mesmo workflow informando em image_tag o SHA completo de uma imagem anterior que ainda exista no registry. A revisão esperada e o blob de release passam a apontar para essa imagem se todos os testes aprovarem.

Rollback é manual. Uma falha no workflow não garante que o app permaneceu na imagem anterior: consulte a API e o histórico de revisões para verificar o que efetivamente aconteceu.

## Antes de aplicar Terraform localmente

Depois de ativar o state compartilhado e o blob de release, sincronize a release aprovada para manter o plano alinhado com uma publicação ou rollback realizado pelo pipeline:

```powershell
./scripts/sync-release.ps1
terraform -chdir=infra plan
```

Revise qualquer alteração proposta. Nunca execute apply ao mesmo tempo que um deploy. Os workflows que usam release/state compartilham um grupo de concorrência.

Sem essa ativação, o projeto mantém a configuração local de imagem/revisão; o novo passo de registro de release é ignorado. Consulte o [guia de ativação futura](automation-setup.md).
