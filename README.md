# ARP Medical - Front-End

Interface web do sistema de controle de estoque da ARP Medical.

## Descrição

Este componente é responsável pela interface do usuário, permitindo o gerenciamento de produtos, insumos e vendas. A interface consome uma API principal REST e apresenta os dados de forma visual, incluindo tabelas e gráficos.

## Tecnologias

- HTML
- CSS
- JavaScript (Vanilla)

## Funcionalidades

- Cadastro e listagem de produtos
- Cadastro e controle de insumos
- Registro de vendas
- Dashboard com visualização de estoque
- Integração com API principal

## Como executar com Docker

```bash
docker build -t arp-frontend .
docker run -d -p 8080:80 arp-frontend