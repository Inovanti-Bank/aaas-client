## AaaS Client

Este projeto fornece uma interface Laravel para testar chamadas de IAaas e IBaas.

Com ele, é possível:

- escolher o serviço (`IAaas` ou `IBaas`) no header da interface;
- testar endpoints dos dois serviços sem misturar as listas (com autocomplete agrupado por categoria);
- preencher automaticamente método HTTP, query params e payload JSON de exemplo ao selecionar um endpoint (com botão **Restaurar modelo**);
- preencher parâmetros de path (`{account_id}`, `{uuid}`...) em campos próprios;
- usar JWT assinado apenas no fluxo do `IAaas` (com decodificador de payload embutido);
- usar login/refresh/logout do `IBaas` com sessão de token e indicador de sessão sempre visível;
- executar a suíte automatizada na aba **Teste de Cobertura** (modos Completo, Focado em Transferências e Apenas Leitura), com relatório executivo, exportação JSON e impressão em PDF (A4);
- reaproveitar chamadas anteriores pelo histórico de requisições;
- copiar a requisição enviada como comando cURL;
- alternar entre tema claro/escuro e entre layout com a resposta ao lado ou abaixo do formulário.

## Requisitos

- PHP 8.2 ou superior
- Composer
- Node.js 20+ e npm
- Banco de dados configurado conforme o arquivo `.env`
- OpenSSL disponível no ambiente para geração das chaves


## Configuração

### 1. Clonar o projeto

```bash
$ git clone https://github.com/Inovanti-Bank/aaas-client.git
$ cd aaas-client
```

### 2. Instalar as dependências

```bash
$ composer install
$ npm install
```

### 3. Compilar os assets do frontend

```bash
$ npm run build
```

Durante o desenvolvimento, é possível usar o hot reload com:

```bash
$ npm run dev
```

### 4. Configurar o ambiente e executar os comandos do Artisan

Copie o arquivo de exemplo e ajuste as variáveis do ambiente:

```bash
$ cp .env.example .env
```

Em seguida, execute os comandos básicos do Laravel:

```bash
$ php artisan key:generate
$ php artisan migrate
```

### 5. Gerar o par de chaves

Para autenticar as chamadas à API do IBaaS, gere um par de chaves ECDSA.

Esse comando é responsável pela geração da chave privada:

```bash
$ ssh-keygen -t ecdsa -b 521 -m PEM -f jwtECDSASHA512.key
```

A partir da chave privada, gere a chave pública:

```bash
$ openssl ec -in jwtECDSASHA512.key -pubout -outform PEM -out jwtECDSASHA512.key.pub
```

### 6. Configurar as credenciais do IAaas pela interface

As credenciais do IAaas **não ficam mais no `.env`**. Ao clicar no serviço **IAaas** na interface, um modal solicita a **API Key** e a **chave privada** geradas no passo anterior. Elas ficam salvas na sessão e em cookie (criptografado pelo Laravel) por 7 dias, e podem ser trocadas a qualquer momento pelo botão **Configurar chaves**.

### 7. Configurar a URL base do ambiente

Altere a variável `BASE_URL` no arquivo `.env` para apontar para o ambiente correto do IBaaS:

```dotenv
BASE_URL=https://seu-ambiente-ibaas
```

### 8. Chave e API Key para IAaas



### Envio da chave pública no painel (IAaas)

A chave pública deve ser enviada pelo painel de controle para uso no fluxo IAaas.

### Pré-requisito: ativar dupla autenticação com TOTP

Para manter o nível de segurança exigido, o envio da chave pública só pode ser realizado quando a autenticação em dois fatores com TOTP estiver ativa.

Para ativar:

1. Acesse o painel com as credenciais recebidas.
2. Clique no ícone do canto superior direito e acesse **Suas informações**.
3. No submenu **Dupla autenticação**, clique em **Ativar**.
4. Escaneie o QR Code com um aplicativo de TOTP, como Google Authenticator ou Microsoft Authenticator.
5. Informe o código gerado e confirme a ativação.
6. Salve as chaves de recuperação em local seguro.

![alt text](public/auth-dupla.png)

### Importar a chave pública na tenant

Após ativar o TOTP:

1. Acesse o menu lateral **Tenants**.
2. Clique em **Ver tenant** na tenant desejada.

![alt text](public/tenant.png)

3. Clique em **Adicionar Chave Pública**.
4. Cole o conteúdo da sua chave pública.
5. Confirme em **Adicionar**.

![alt text](public/api-key.png)

6. Após o cadastro, a chave será salva e a `API_KEY` será disponibilizada.

## Execução do projeto

Para subir o ambiente local:

```bash
$ php artisan serve
```

Depois disso, acesse o endereço exibido no terminal, normalmente `http://127.0.0.1:8000`. A API Key e a chave privada do IAaas são configuradas pela própria interface (modal do serviço IAaas).

## Variáveis de ambiente importantes

As principais variáveis utilizadas neste projeto são:

```dotenv
BASE_URL=https://seu-ambiente-ibaas
# Opcional: base separada para o IBaas (por padrão usa BASE_URL)
IBAAS_BASE_URL=
# Opcional: Host header usado em requisições para localhost/127.0.0.1
LOCAL_TENANT_DOMAIN=
```

## Templates de Payload no Console Manual

Ao selecionar um endpoint no **Console Manual**, a interface preenche automaticamente o método HTTP, os parâmetros de query e o corpo JSON de exemplo (com o botão **↺ Restaurar modelo** para resetar o payload editado).

### Onde manter os templates

- **`config/aaas_endpoints.php`**: catálogo de rotas disponíveis no autocomplete de `IAaas` e `IBaas`.
- **`config/endpoint_templates.php`**: agregador que carrega todos os arquivos modulares de template.
- **`config/endpoint_templates/iaaas/*.php`** e **`config/endpoint_templates/ibaas/*.php`**: definições de `method`, `query` e `body` separadas por domínio (`auth`, `accounts`, `pix`, `transfers`, `extras`, etc.).
- **`app/Services/EndpointTemplateService.php`**: consolida os templates (também herdando exemplos do catálogo de cobertura quando aplicável) e injeta no frontend.
- **`resources/js/console/endpointTemplates.js`**: aplica o template selecionado no formulário e substitui placeholders dinâmicos (ex.: `{{two_factor_id}}`, `{{today}}`, `{{thirty_days_ago}}`).

### Como adicionar ou atualizar um template

1. Garanta que o endpoint exista em `config/aaas_endpoints.php`.
2. Adicione ou edite a entrada correspondente em `config/endpoint_templates/{iaaas|ibaas}/<modulo>.php`, usando a chave no formato `'METHOD /caminho/do/endpoint'`:

```php
'POST /v1/exemplo/recurso' => [
    'method' => 'POST',
    'query' => '',
    'body' => [
        'account_id' => '{{account_id}}',
        'amount' => 10,
    ],
],
```

> Use placeholders em inglês no padrão `snake_case` (ex.: `{{username}}`, `{{password}}`, `{{two_factor_id}}`, `{{refresh_token}}`).

---

## Automação de Testes de Cobertura

A aba **Teste de Cobertura** permite validar endpoints de `IAaas` e `IBaas` em sequência, encadeando IDs extraídos de passos anteriores (como códigos de QR Code, IDs de transação e UUIDs de conta) e gerando relatórios prontos para auditoria.

### Modos de execução

- **Completo**: executa leitura, escrita, webhooks, onboarding sintético (opcional no IBaaS) e movimentações financeiras.
- **Focado em Transferências**: executa apenas o fluxo financeiro (consultas de contexto, Cash-In, Cash-Out, estorno e validação de extrato/comprovante).
- **Apenas Leitura**: executa somente rotas `GET` sem movimentar saldo.

### Recursos principais

- **Pré-requisitos dinâmicos e saldo mínimo**: ajusta os campos visíveis/obrigatórios conforme o modo escolhido e calcula automaticamente o saldo mínimo necessário considerando a regra antifraude de valores progressivos (`valor inicial + R$ 1,00` a cada nova movimentação).
- **Autenticação IBaaS integrada**: reutiliza a sessão ativa ou realiza login automático abrindo o modal de código TOTP (2FA) sem interromper a execução.
- **Dados sintéticos e retry**: gera documentos brasileiros válidos (CPF, RG, CNPJ), e-mails e IDs de referência únicos automaticamente, com até 2 retentativas configuráveis (`retry_on_failure`) em passos sensíveis como onboarding e transferências.
- **Classificação dos resultados**: separa os testes em **Falhas da API**, **Falhas da Automação** (pré-requisitos ausentes ou erro local) e **Sucessos** (com compactação automática de payloads extensos no relatório).
- **Exportação**: permite baixar o relatório completo em **JSON** (`Relatorio-Cobertura-API-DD-MM-AAAA_HHhMM.json`), em **HTML interativo offline** (`Relatorio-Cobertura-API-DD-MM-AAAA_HHhMM.html`) com busca, tema claro/escuro e cards expansíveis, ou imprimir/salvar em **PDF (A4)**.

### Arquitetura e estrutura de arquivos

#### Backend (PHP / Laravel)
```text
app/Http/Controllers/CoverageController.php      # Endpoint POST /coverage/run-step
app/Services/Coverage/
├── CoverageRunnerService.php                    # Orquestra retries, interpolação, execução e classificação
├── CoverageCatalogService.php                   # Carrega e indexa os arquivos de config/coverage/
├── CoverageSanitizer.php                        # Mascara credenciais/tokens e compacta respostas grandes
└── SyntheticDataGenerator.php                   # Gera CPF, RG, CNPJ, UUIDs, referências e payloads sintéticos

config/coverage_catalog.php                      # Agregador do catálogo de cobertura
config/coverage/
├── iaaas/*.php                                  # Módulos IAaaS (account, cash_in, cash_out, pix, etc.)
└── ibaas/*.php                                  # Módulos IBaaS (auth, onboarding, account, pix, med, etc.)
```

#### Frontend (Blade + ES Modules)
```text
resources/views/console/partials/
├── coverage-tab.blade.php                       # Layout principal da aba e container de impressão A4
└── coverage-modals.blade.php                    # Modais de 2FA (TOTP) e inspeção de endpoints por modo

resources/js/console/coverage/
├── index.js                                     # Inicialização da aba, persistência e loop de execução
├── plan.js                                      # Filtro por modo, plano de execução e cálculo de débitos
├── prerequisites.js                             # Campos por modo, validação e painel de pré-requisitos
├── report.js                                    # Métricas, cards de resultado, relatório A4 e export JSON
├── htmlExport.js                                # Exportação de relatório HTML interativo standalone (offline)
├── modesModal.js                                # Modal "Ver endpoints por modo" com busca
├── twoFactorModal.js                            # Fluxo de login IBaaS e validação TOTP (2FA)
└── formatters.js                                # Utilitários de formatação (HTML, JSON, BRL, data)
```

### Como adicionar um novo teste de cobertura

1. Escolha o módulo correspondente em `config/coverage/{iaaas|ibaas}/<modulo>.php` (ou crie um novo arquivo e registre-o em `config/coverage_catalog.php`).
2. Defina o item seguindo o padrão de nomenclatura em inglês (`snake_case` em chaves PHP/JSON e `camelCase` em JS):

```php
[
    'id' => 'ibaas.exemplo.consultar',
    'service' => 'ibaas',
    'group' => 'exemplo',              // snake_case em inglês
    'group_label' => 'Exemplo',        // Rótulo exibido na interface
    'name' => 'Consultar recurso',
    'method' => 'GET',
    'endpoint' => '/v1/baas/exemplo/{account_id}',
    'mode' => 'read',                  // 'read' ou 'write'
    'in_transfers_mode' => false,      // true se entra no modo "Focado em Transferências"
    'uses_progressive_amount' => false,// true se consome o incremento antifraude (+R$ 1,00)
    'is_debit' => false,               // true se debita saldo da conta (usado no cálculo de saldo mínimo)
    'requires_kyc' => true,            // true se exige conta aprovada em KYC
    'required_vars' => ['account_id'],
    'expected_statuses' => [200],
],
```

> **Fonte única de verdade**: o frontend lê `in_transfers_mode`, `uses_progressive_amount` e `is_debit` diretamente do catálogo PHP — não é necessário duplicar regras de inclusão ou cálculo de saldo no JavaScript.

## Testes e Qualidade

Execute a suíte de testes automatizados:

```bash
$ php artisan test
```

Para formatar os arquivos PHP no padrão Laravel Pint:

```bash
$ ./vendor/bin/pint
```

## Documentação da API IBaaS

A documentação completa da API, incluindo detalhes sobre autenticação e onboarding, está disponível em:

https://share.apidog.com/116b1949-0d4f-4c99-a001-5516d99f904d/doc-830018
