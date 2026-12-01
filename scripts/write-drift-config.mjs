import { writeFileSync } from 'node:fs';
const allowed = new Set(['subscription_id', 'name', 'location', 'resource_group_location', 'existing_environment_id', 'workload_profile_name', 'expires_on', 'github_repository', 'github_oidc_subject', 'state_storage_account_id', 'state_container']);
try {
  const config = JSON.parse(process.env.TERRAFORM_CONFIG_JSON || '');
  if (!config || Array.isArray(config) || typeof config !== 'object' || Object.keys(config).some(key => !allowed.has(key))) throw new Error();
  for (const required of ['subscription_id', 'name', 'location', 'github_repository', 'github_oidc_subject', 'state_storage_account_id', 'state_container']) {
    if (typeof config[required] !== 'string' || !config[required]) throw new Error();
  }
  writeFileSync('infra/environment.auto.tfvars.json', JSON.stringify(config), { mode: 0o600 });
  console.log('Environment configuration validated.');
} catch {
  console.error('Environment configuration missing or invalid. No values were printed.');
  process.exitCode = 1;
}
