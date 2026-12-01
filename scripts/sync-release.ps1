param([string]$StorageAccount, [string]$Container = 'tfstate', [string]$ReleaseKey = 'release.json')
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Set-Location (Split-Path $PSScriptRoot -Parent)
if (!$StorageAccount) {
  if (!(Test-Path 'infra/state.backend.hcl')) { throw 'Configure state automation first; see docs/guides/automation-setup.md.' }
  $backend = Get-Content 'infra/state.backend.hcl' -Raw
  if ($backend -match 'storage_account_name\s*=\s*"([^"]+)"') { $StorageAccount = $matches[1] }
}
if (!$StorageAccount) { throw 'Storage account name required.' }
New-Item -ItemType Directory -Force work | Out-Null
$download = Join-Path (Get-Location) 'work/release.download.json'
az storage blob download --account-name $StorageAccount --container-name $Container --name $ReleaseKey --file $download --auth-mode login --overwrite --output none
if ($LASTEXITCODE -ne 0) { throw 'Release download failed. Existing configuration was preserved.' }
node scripts/release-config.mjs validate infra/release.auto.tfvars.json $download
if ($LASTEXITCODE -ne 0) { throw 'Release validation failed. Existing configuration was preserved.' }
Write-Host 'Approved release synchronized. Review terraform plan before apply.'
