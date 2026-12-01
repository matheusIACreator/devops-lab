# Verificar drift

Drift é uma diferença entre a configuração declarada e os recursos reais. Por exemplo: alguém altera o limite de réplicas no portal, remove uma atribuição de acesso ou exclui um recurso.

## Rotina

Depois de configurado e habilitado, o workflow Terraform drift roda diariamente às 07:17 UTC e também pode ser iniciado manualmente. Agendamentos do Actions podem atrasar; o horário não é uma garantia de execução exata.

A rotina autentica com uma identidade de leitura, carrega o state privado e a release aprovada e executa terraform plan com detailed-exitcode, sem lock e sem apply.

| Resultado | Significado |
| --- | --- |
| 0 | Não há alterações planejadas. |
| 2 | Existem diferenças; revise o plano e o relatório. |
| 1 | A verificação falhou; isso não comprova drift nem ausência de drift. |

O resumo do Actions lista apenas endereços de recursos, tipos de ação e nomes de atributos. Valores, state, planos binários e logs brutos não são publicados como artifacts.

## O que investigar

1. Abra a execução e consulte o resumo sanitizado.
2. Confira se houve publicação, rollback ou alteração de configuração autorizada.
3. Sincronize a release e gere um plano local com uma identidade adequada.
4. Decida se deve restaurar a configuração ou incorporar a alteração ao código.
5. Execute novamente o workflow para confirmar a resolução.

Não há autocorreção. O job de drift não recebe permissão de escrita no state nem nos recursos do laboratório.

## Falhas de acesso

Uma assinatura desabilitada, credencial OIDC incompatível, blob ausente ou permissão insuficiente torna a execução inconclusiva e faz o job falhar. O workflow não substitui state ausente por um state vazio.

## Ativação

O environment azure-drift guarda os IDs Azure, a localização do state e os inputs de ambiente. A variável de repositório DRIFT_ENABLED só é ativada após uma execução manual validada.

Configuração e migração estão descritas no repositório. O bootstrap cria um storage Standard LRS que possui cobrança por armazenamento e operações; não depende do crédito original de avaliação.
