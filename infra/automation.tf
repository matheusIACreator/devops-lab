variable "state_storage_account_id" {
  type        = string
  default     = null
  description = "ID do storage privado criado separadamente em infra/bootstrap."
}
variable "state_container" {
  type        = string
  default     = "tfstate"
  description = "Container privado de state e metadados da release."
}
locals {
  automation_enabled = var.github_repository != null && var.state_storage_account_id != null
  state_scope        = var.state_storage_account_id == null ? "" : "${var.state_storage_account_id}/blobServices/default/containers/${var.state_container}"
}
resource "azurerm_user_assigned_identity" "drift" {
  count               = local.automation_enabled ? 1 : 0
  name                = "id-${var.name}-drift"
  resource_group_name = azurerm_resource_group.lab.name
  location            = var.location
  tags                = local.tags
}
resource "azurerm_federated_identity_credential" "drift" {
  count                     = local.automation_enabled ? 1 : 0
  name                      = "github-azure-drift"
  user_assigned_identity_id = azurerm_user_assigned_identity.drift[0].id
  audience                  = ["api://AzureADTokenExchange"]
  issuer                    = "https://token.actions.githubusercontent.com"
  subject                   = replace(var.github_oidc_subject, ":environment:azure-lab", ":environment:azure-drift")
}
resource "azurerm_role_assignment" "drift_resources" {
  count                = local.automation_enabled ? 1 : 0
  scope                = azurerm_resource_group.lab.id
  role_definition_name = "Reader"
  principal_id         = azurerm_user_assigned_identity.drift[0].principal_id
}
resource "azurerm_role_assignment" "drift_environment" {
  count                = local.automation_enabled ? 1 : 0
  scope                = azurerm_container_app.lab.container_app_environment_id
  role_definition_name = "Reader"
  principal_id         = azurerm_user_assigned_identity.drift[0].principal_id
}
resource "azurerm_role_assignment" "drift_state_metadata" {
  count                = local.automation_enabled ? 1 : 0
  scope                = var.state_storage_account_id
  role_definition_name = "Reader"
  principal_id         = azurerm_user_assigned_identity.drift[0].principal_id
}
resource "azurerm_role_assignment" "drift_state" {
  count                = local.automation_enabled ? 1 : 0
  scope                = local.state_scope
  role_definition_name = "Storage Blob Data Reader"
  principal_id         = azurerm_user_assigned_identity.drift[0].principal_id
}
# The provider reads Container App secrets even when the configuration has none.
# This action permits reading secrets of this app; it cannot change the app.
resource "azurerm_role_definition" "drift_app_read" {
  count       = local.automation_enabled ? 1 : 0
  name        = "${var.name}-drift-app-read"
  scope       = azurerm_resource_group.lab.id
  description = "Read Container App secrets for Terraform refresh; no resource writes."
  permissions { actions = ["Microsoft.App/containerApps/listSecrets/action"] }
  assignable_scopes = [azurerm_resource_group.lab.id]
}
resource "azurerm_role_assignment" "drift_app_read" {
  count              = local.automation_enabled ? 1 : 0
  scope              = azurerm_container_app.lab.id
  role_definition_id = azurerm_role_definition.drift_app_read[0].role_definition_resource_id
  principal_id       = azurerm_user_assigned_identity.drift[0].principal_id
}
resource "azurerm_role_assignment" "deploy_release" {
  count                = local.automation_enabled ? 1 : 0
  scope                = local.state_scope
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = azurerm_user_assigned_identity.github[0].principal_id
}
output "drift_client_id" {
  value = local.automation_enabled ? azurerm_user_assigned_identity.drift[0].client_id : null
}
output "automation_configuration" {
  description = "Environment inputs without credentials or release-specific image/revision."
  value = {
    subscription_id          = var.subscription_id
    name                     = var.name
    location                 = var.location
    resource_group_location  = var.resource_group_location
    existing_environment_id  = var.existing_environment_id
    workload_profile_name    = var.workload_profile_name
    expires_on               = var.expires_on
    github_repository        = var.github_repository
    github_oidc_subject      = var.github_oidc_subject
    state_storage_account_id = var.state_storage_account_id
    state_container          = var.state_container
  }
}
