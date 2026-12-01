terraform {
  required_version = ">= 1.9, < 2.0"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 4.0" }
  }
}
variable "subscription_id" { type = string }
variable "location" {
  type    = string
  default = "francecentral"
}
provider "azurerm" {
  features {}
  subscription_id                 = var.subscription_id
  resource_provider_registrations = "none"
  storage_use_azuread             = true
}
data "azurerm_client_config" "current" {}
resource "azurerm_resource_group" "state" {
  name     = "rg-devops-lab-state"
  location = var.location
  tags     = { project = "devops-lab", purpose = "terraform-state" }
}
resource "azurerm_storage_account" "state" {
  name                            = "stdevopslab${substr(sha256(var.subscription_id), 0, 10)}"
  resource_group_name             = azurerm_resource_group.state.name
  location                        = var.location
  account_tier                    = "Standard"
  account_replication_type        = "LRS"
  min_tls_version                 = "TLS1_2"
  allow_nested_items_to_be_public = false
  shared_access_key_enabled       = false
  default_to_oauth_authentication = true
  blob_properties {
    versioning_enabled = true
    delete_retention_policy { days = 7 }
    container_delete_retention_policy { days = 7 }
  }
  tags       = azurerm_resource_group.state.tags
  depends_on = [azurerm_role_assignment.operator]
}
resource "azurerm_storage_container" "state" {
  name                  = "tfstate"
  storage_account_id    = azurerm_storage_account.state.id
  container_access_type = "private"
}
resource "azurerm_role_assignment" "operator" {
  scope                = azurerm_resource_group.state.id
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = data.azurerm_client_config.current.object_id
}
output "storage_account_name" { value = azurerm_storage_account.state.name }
output "storage_account_id" { value = azurerm_storage_account.state.id }
output "resource_group_name" { value = azurerm_resource_group.state.name }
output "container_name" { value = azurerm_storage_container.state.name }
