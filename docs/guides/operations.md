# Operar e encerrar

Use os request IDs para relacionar uma resposta do navegador a uma linha de log no container.

## Logs e revisões

```powershell
az containerapp logs show -g rg-devops-lab -n ca-devops-lab --follow --tail 50
az containerapp revision list -g rg-devops-lab -n ca-devops-lab -o table
```

Na aplicação, latência e sucesso refletem apenas as amostras daquela sessão do navegador. Não são métricas globais do Azure Monitor.

## Inicialização após ociosidade

Com min_replicas igual a zero, um primeiro acesso pode demorar mais ou atingir um timeout durante a retomada. Compare esse resultado com uma carga aquecida. Manter réplicas mínimas maiores reduz a espera e pode aumentar custo.

## Custos

O registry possui cobrança recorrente. Armazenamento de state, operações de blob e logs também podem cobrar. Escala a zero não encerra todos os custos.

O crédito original tinha validade até 20 de novembro de 2026. Essa data já passou: confirme o tipo atual de assinatura e o consumo no portal Azure. A tag expires_on é somente informativa.

## Encerrar a aplicação

Desative o agendamento definindo DRIFT_ENABLED como false no repositório. Exporte as evidências que deseja guardar. Use sync-release somente se a migração de state/release já estiver ativa; na versão local, preserve os inputs aprovados em terraform.tfvars.

```powershell
./scripts/sync-release.ps1
terraform -chdir=infra plan -destroy -out=destroy.tfplan
terraform -chdir=infra apply destroy.tfplan
```

Confira o plano: o ambiente compartilhado não é gerenciado por este projeto. A identidade de drift e suas atribuições entram na remoção do laboratório.

## Encerrar o state

O bootstrap do storage é separado. Guarde um backup privado e verifique se a aplicação e as identidades foram realmente removidas antes de destruir o storage. Não publique o state no Git, em Pages, em issues ou em artifacts.

O portal de documentação pode continuar no GitHub Pages mesmo depois de encerrar a Azure.
