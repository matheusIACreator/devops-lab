# Referência Terraform

Esta seção é gerada a partir dos arquivos HCL em infra. Não usa valores de state nem de terraform.tfvars.

Para atualizar: execute npm run docs:generate na raiz do repositório. O workflow regenera a referência antes de construir o portal. npm run docs:check confere os snapshots locais.

<!-- BEGIN_TF_DOCS -->
## Requirements

| Name | Version |
| ---- | ------- |
| terraform | >= 1.9, < 2.0 |
| azurerm | ~> 4.0 |

## Providers

| Name | Version |
| ---- | ------- |
| azurerm | 4.81.0 |

## Modules

No modules.

## Resources

| Name | Type |
| ---- | ---- |
| [azurerm_container_app.lab](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app) | resource |
| [azurerm_container_app_environment.lab](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app_environment) | resource |
| [azurerm_container_registry.lab](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_registry) | resource |
| [azurerm_federated_identity_credential.drift](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/federated_identity_credential) | resource |
| [azurerm_federated_identity_credential.github](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/federated_identity_credential) | resource |
| [azurerm_log_analytics_workspace.lab](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/log_analytics_workspace) | resource |
| [azurerm_resource_group.lab](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/resource_group) | resource |
| [azurerm_role_assignment.deploy_release](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.drift_app_read](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.drift_environment](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.drift_resources](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.drift_state](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.drift_state_metadata](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.github_app](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.github_environment](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.github_identity](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.github_push](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.github_registry_reader](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_assignment.pull](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_assignment) | resource |
| [azurerm_role_definition.drift_app_read](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/role_definition) | resource |
| [azurerm_user_assigned_identity.app](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/user_assigned_identity) | resource |
| [azurerm_user_assigned_identity.drift](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/user_assigned_identity) | resource |
| [azurerm_user_assigned_identity.github](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/user_assigned_identity) | resource |

## Inputs

| Name | Description | Type | Default | Required |
| ---- | ----------- | ---- | ------- | :------: |
| app\_port | 80 para a imagem inicial, 3000 para a aplicação do laboratório. | `number` | `80` | no |
| existing\_environment\_id | Opcional: ambiente Container Apps já existente, apenas referenciado e nunca alterado/destruído por este projeto. | `string` | `null` | no |
| expires\_on | n/a | `string` | `"2026-11-19"` | no |
| github\_oidc\_subject | Claim sub exato do GitHub; repositorios novos incluem owner\_id e repo\_id. | `string` | `null` | no |
| github\_repository | Repositorio owner/name autorizado a publicar pelo environment azure-lab. | `string` | `null` | no |
| image | Imagem inicial pública; depois use a imagem do ACR. | `string` | `"mcr.microsoft.com/k8se/quickstart:latest"` | no |
| location | n/a | `string` | `"francecentral"` | no |
| name | n/a | `string` | `"devops-lab"` | no |
| resource\_group\_location | Local dos metadados do grupo; independente da região dos recursos. | `string` | `"westeurope"` | no |
| revision | n/a | `string` | `"bootstrap"` | no |
| state\_container | Container privado de state e metadados da release. | `string` | `"tfstate"` | no |
| state\_storage\_account\_id | ID do storage privado criado separadamente em infra/bootstrap. | `string` | `null` | no |
| subscription\_id | ID da assinatura Azure que receberá o laboratório. | `string` | n/a | yes |
| workload\_profile\_name | Perfil de consumo do ambiente; use null para ambientes legados sem perfis. | `string` | `"Consumption"` | no |

## Outputs

| Name | Description |
| ---- | ----------- |
| app\_name | n/a |
| automation\_configuration | Environment inputs without credentials or release-specific image/revision. |
| drift\_client\_id | n/a |
| github\_client\_id | n/a |
| github\_oidc\_subject | n/a |
| github\_tenant\_id | n/a |
| registry\_name | n/a |
| registry\_server | n/a |
| resource\_group | n/a |
| url | n/a |
| workspace\_id | n/a |
<!-- END_TF_DOCS -->
