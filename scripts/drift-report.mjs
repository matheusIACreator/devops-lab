import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
function changedPaths(before, after, prefix = '', depth = 0) {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];
  if (depth > 8 || before === null || after === null || typeof before !== 'object' || typeof after !== 'object') return [prefix || '(resource)'];
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap(key =>
    changedPaths(before[key], after[key], prefix ? prefix + '.' + key : key, depth + 1)
  );
}
export function summarizePlan(plan, exitCode) {
  if (![0, 1, 2].includes(exitCode)) return summarizePlan(null, 1);
  if (exitCode === 1 || !plan || !Array.isArray(plan.resource_changes)) {
    return { status: 'inconclusive', exitCode: 1, resources: [], outputs: [], message: 'A verificacao falhou. Nenhuma conclusao sobre drift pode ser feita.' };
  }
  const resources = plan.resource_changes.filter(item => item.mode !== 'data' && item.change.actions.some(action => !['no-op', 'read'].includes(action))).map(item => ({
    address: item.address, actions: item.change.actions,
    attributes: changedPaths(item.change.before, item.change.after).slice(0, 60),
  }));
  const outputs = Object.entries(plan.output_changes || {}).filter(([, value]) => value.actions.some(action => !['no-op', 'read'].includes(action))).map(([name]) => name);
  if (exitCode === 0 && (resources.length || outputs.length)) return summarizePlan(null, 1);
  return { status: exitCode === 2 ? 'drift' : 'clean', exitCode, resources, outputs,
    message: exitCode === 2 ? 'Ha diferencas entre a configuracao e os recursos. Nenhuma correcao foi executada.' : 'Nenhuma alteracao planejada.' };
}
export function markdownReport(report) {
  const escape = value => String(value).replace(/[\r\n]/g, ' ').replaceAll('|', '\\|').replaceAll('<', '&lt;').replaceAll(String.fromCharCode(96), "'");
  const lines = ['# Terraform drift', '', report.message, '', '**Estado:** ' + report.status, '', '| Recurso | Acoes | Atributos (sem valores) |', '| --- | --- | --- |'];
  for (const resource of report.resources) lines.push('| ' + escape(resource.address) + ' | ' + resource.actions.join(', ') + ' | ' + resource.attributes.map(escape).join(', ') + ' |');
  if (!report.resources.length) lines.push('| Nenhum recurso listado | — | — |');
  if (report.outputs.length) lines.push('', '**Outputs alterados (somente nomes):** ' + report.outputs.map(escape).join(', '));
  lines.push('', 'O state, o plano bruto e os valores dos atributos nao fazem parte deste relatorio.');
  return lines.join('\n') + '\n';
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const option = name => process.argv[process.argv.indexOf(name) + 1];
  const code = Number(option('--exit-code'));
  let plan = null;
  if (code !== 1) { try { plan = JSON.parse(readFileSync(option('--plan'), 'utf8')); } catch { /* never echo raw JSON */ } }
  const report = summarizePlan(plan, code);
  const summary = markdownReport(report);
  const output = option('--output');
  if (output && output !== process.argv[0]) writeFileSync(output, JSON.stringify(report, null, 2));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  console.log(summary);
  process.exitCode = report.exitCode;
}
