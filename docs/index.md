# Conheça o laboratório

Um repositório para praticar infraestrutura como código, entrega contínua e operação de uma aplicação real na Azure.

O laboratório combina uma aplicação Next.js/React com shadcn/ui, Terraform, containers e GitHub Actions. Este portal é estático e continua disponível no GitHub Pages independentemente da aplicação Azure.

## Por onde começar

- [Rodar o projeto no seu computador](guides/quickstart.md).
- [Entender a arquitetura e as identidades](guides/architecture.md).
- [Publicar uma revisão e fazer rollback](guides/delivery.md).
- [Investigar drift sem corrigir recursos automaticamente](guides/drift.md).
- [Consultar variáveis, recursos e outputs do Terraform](reference/terraform.md).

## Três automações

**Referência gerada:** terraform-docs lê os arquivos HCL e produz tabelas de inputs, recursos e outputs. O workflow regenera as tabelas antes de publicar; uma verificação local também detecta snapshots desatualizados.

**Portal publicado:** GitHub Actions constrói este site em Next.js e publica o export estático no GitHub Pages. O conteúdo vem da pasta docs do repositório.

**Verificação de drift:** após o bootstrap e a ativação, um workflow diário compara o código com os recursos reais, usando state privado e uma identidade de leitura. O resultado aparece no resumo do Actions. Não executa apply. Sem configuração, o agendamento permanece desativado.

## O que este site não mede

As páginas explicam o projeto; não exibem disponibilidade, custos ou estado atual da Azure. Consulte o painel da aplicação e as execuções recentes no GitHub Actions para essas informações.
