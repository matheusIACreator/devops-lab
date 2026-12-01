# Preparar a automação de drift

Este procedimento é opcional e exige uma assinatura Azure com escrita habilitada. O agendamento permanece desativado enquanto o bootstrap e a verificação manual não forem concluídos.

## Criar o state store

Instale Terraform 1.14 ou superior e autentique a Azure CLI. Na raiz do projeto:

```powershell
$subscriptionId = az account show --query id -o tsv
terraform -chdir=infra/bootstrap init
terraform -chdir=infra/bootstrap plan "-var=subscription_id=$subscriptionId" -out=state-store.tfplan
# Revise os quatro recursos e a cobrança de armazenamento antes de aplicar.
terraform -chdir=infra/bootstrap apply state-store.tfplan
$storageAccount = terraform -chdir=infra/bootstrap output -raw storage_account_name
$storageId = terraform -chdir=infra/bootstrap output -raw storage_account_id
```

O grupo rg-devops-lab-state contém somente o storage do state. A permissão de dados do operador fica nesse grupo, antes da criação da conta, para permitir autenticação por Entra sem chaves compartilhadas.

Guarde backup privado do state do bootstrap. Ele é separado do state da aplicação e não deve ser enviado ao Git.

## Migrar com backup

Pare deploys e alterações de infraestrutura durante a migração. Não copie o state de um diretório de trabalho antigo sem conferir que ele representa o ambiente correto.

```powershell
New-Item -ItemType Directory -Force work | Out-Null
Copy-Item infra/terraform.tfstate work/state-before-migration.tfstate
Copy-Item infra/backend.tf.example infra/backend.tf
@"
storage_account_name = "$storageAccount"
container_name = "tfstate"
key = "devops-lab.tfstate"
use_azuread_auth = true
"@ | Set-Content infra/state.backend.hcl
terraform -chdir=infra init -migrate-state -backend-config=state.backend.hcl
```

Confira a confirmação de migração do Terraform. Backend, auto tfvars, state e backups estão no gitignore. Não remova o backup até validar o acesso e a consistência do state remoto.

## Criar a identidade de leitura

Adicione state_storage_account_id com o valor de storageId ao seu terraform.tfvars existente. Preserve os outros inputs, inclusive o subject OIDC exato do GitHub.

```powershell
terraform -chdir=infra plan -out=automation.tfplan
# Revise a identidade, a confiança OIDC e as permissões limitadas.
terraform -chdir=infra apply automation.tfplan
./scripts/configure-github.ps1 -Repository matheusIACreator/devops-lab -SubscriptionId $subscriptionId
```

Quando o output drift_client_id estiver presente, o script prepara o environment azure-drift, as variáveis de state/release e os inputs de ambiente. Ele mantém DRIFT_ENABLED igual a false.

## Registrar uma release aprovada

Escolha o SHA completo de uma imagem que passou pelos testes do projeto. Substitua os dois placeholders pelo mesmo SHA; o script rejeita tags incompatíveis.

```powershell
node scripts/release-config.mjs write work/release.json REGISTRY.azurecr.io/devops-lab:SHA_COMPLETO SHA_COMPLETO
az storage blob upload --account-name $storageAccount --container-name tfstate --name release.json --file work/release.json --auth-mode login --overwrite --output none
./scripts/sync-release.ps1
```

A referência inicial é uma decisão do operador. Não aceite automaticamente uma versão encontrada na API como baseline sem confirmar sua origem. Após a ativação, o workflow Deploy Azure atualiza essa referência somente depois dos testes aprovados.

## Validar e ativar

Execute Terraform drift manualmente no GitHub Actions. Verifique a identidade utilizada, a existência do state e da release e o resumo sanitizado.

Se a verificação concluir sem diferenças, configure a variável de repositório DRIFT_ENABLED como true em Settings, Secrets and variables, Actions, Variables.

Para suspender o agendamento, volte a variável para false. O workflow nunca executa apply.
