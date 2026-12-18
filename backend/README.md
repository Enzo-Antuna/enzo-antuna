# API de hábitos (independente)

Node.js 24, AWS SAM, API Gateway HTTP API, Lambda ARM64 e DynamoDB. Não altera nem sincroniza o aplicativo offline da aula 08. Nenhuma conta, região, chave ou recurso AWS é configurado automaticamente.

## Contrato HTTP

| Método | Rota | Autorização | Resultado |
| --- | --- | --- | --- |
| GET | `/health` | Pública | `200 {"status":"ok"}`; não consulta banco nem divulga configuração |
| GET | `/habits` | AWS_IAM / SigV4 | `200 [{id,title,done}]` da identidade atual |
| POST | `/habits` | AWS_IAM / SigV4 | `201 {id,title,done}`; UUID v4 gerado no servidor |
| GET | `/habits/{id}` | AWS_IAM / SigV4 | `200 {id,title,done}` ou `404` |
| PUT | `/habits/{id}` | AWS_IAM / SigV4 | Substitui título e estado; `200` ou `404`, sem upsert |
| DELETE | `/habits/{id}` | AWS_IAM / SigV4 | `204` sem corpo ou `404` |

POST aceita `{"title":"Ler","done":false}`; `done` pode ser omitido somente na criação. PUT exige os dois campos. Título é aparado e deve ter 1–120 unidades UTF-16. `done` é booleano, campos adicionais (inclusive `id` e `owner`) são rejeitados. Corpo JSON até 8 KiB e `Content-Type: application/json`; erros de validação retornam 400, corpo grande 413, tipo de mídia incorreto 415. Erro de armazenamento retorna 500 genérico. Rotas não cadastradas e chamadas sem assinatura são rejeitadas também pelo API Gateway antes da Lambda.

Não há PATCH, login, CORS ou integração com o app offline. Clientes nativos ou CLI precisam assinar as chamadas com credenciais temporárias AWS; nunca distribua chaves IAM no aplicativo. Um frontend web exigirá configuração explícita de CORS e um fluxo de identidade antes da integração.

## Isolamento e limites

A partição DynamoDB é SHA-256 da conta e identidade verificadas em `requestContext.authorizer.iam`, nunca de headers, parâmetros ou corpo. Havendo `cognitoIdentity.identityId`, ela identifica o usuário; caso contrário usa `userId` IAM. A chave de ordenação é o UUID. Toda leitura, substituição e exclusão inclui a partição; um ID de outro proprietário aparece como inexistente. Só `{id,title,done}` é retornado.

**IAM não é um cadastro de usuários.** Para usuários IAM, a identidade acompanha o ID do principal. Em sessões STS, `userId` contém o ID da role e o nome da sessão: mudar o nome cria outra partição e reutilizar a mesma role/nome compartilha a identidade. Um emissor confiável deve controlar nomes de sessão exclusivos por usuário, ou fornecer identidades Cognito individuais. Compartilhar credenciais/sessões compartilha dados por definição. Este projeto não cria um emissor, user pool ou identity pool.

A Lambda tem somente Query/GetItem/PutItem/DeleteItem na tabela e CreateLogStream/PutLogEvents no próprio grupo de logs. Sem Scan, acesso a outras tabelas ou permissões administrativas. A função é compartilhada: o isolamento por usuário é aplicado no código, não por uma policy DynamoDB diferente a cada chamada. Não conceda acesso direto à Lambda ou à tabela aos clientes.

Listagem percorre as páginas DynamoDB e retorna um array completo. O escopo é uma lista pessoal pequena: listas muito grandes exigirão paginação pública antes de aumentar o volume (limites de tempo/resposta Lambda/API Gateway). Não há ordenação por criação. Escritas concorrentes usam último PUT vencedor; condições evitam recriar registros apagados. A lista usa leitura consistente por página, sem snapshot transacional entre páginas.

A tabela usa cobrança por requisição e criptografia em repouso; a função limita concorrência a 2, HTTP API a 5 req/s com burst de 10 e logs expiram após 14 dias. Estes limites não são um teto financeiro. Não há backup/PITR configurado. A tabela é retida em remoção/substituição da stack para evitar perda acidental, e continuará cobrando armazenamento até exclusão manual autorizada. Uma conta com quota de concorrência Lambda insuficiente pode precisar elevar a quota antes de reservar duas execuções.

## Dependências e validação local

Pré-requisitos: Node 24/npm, AWS SAM CLI recente com suporte a `nodejs24.x`; AWS CLI v2 apenas para deploy e consulta de outputs. A única dependência de produção é o cliente oficial AWS SDK v3 para DynamoDB, empacotado e fixado por lockfile, sem depender da versão do SDK incluída na Lambda.

```sh
cd backend
npm ci --ignore-scripts
npm run check
npm test
sam validate --lint --region us-east-1
sam build
```

Os testes `node:test` não precisam de credenciais, banco local ou recursos pagos: exercitam regras, rotas, CRUD, isolamento entre contas/principais/Cognito, respostas de erro e health sem acesso ao storage. Não comprovam a integração real com DynamoDB, assinatura SigV4 ou provisionamento SAM. O responsável pela integração deve executar os comandos acima; não são apresentados como já executados.

Antes de considerar uma implantação pronta para uso: verificar health anônimo 200, `/habits` anônimo 403, CRUD assinado com dois principais distintos (o segundo não pode listar/ler/alterar/apagar os dados do primeiro), ausência de `owner` nas respostas e limpeza dos registros de teste. Esse teste autorizado usa AWS e pode gerar custos. `sam local start-api` não reproduz a autenticação IAM do API Gateway.

## Variáveis

Runtime: `TABLE_NAME` é injetada pelo SAM; região e credenciais da Lambda vêm da role de execução. Não há `.env` nem segredos versionados.

Para CI, nenhuma variável AWS é necessária e nenhuma credencial é obtida. Para habilitar deploy, configure **Repository Variables** no GitHub (não apenas variáveis do environment, pois a condição do job é avaliada antes):

| Variável | Valor |
| --- | --- |
| `BACKEND_DEPLOY_ENABLED` | Exatamente `true`; ausente mantém deploy desligado |
| `AWS_REGION` | Região com suporte a Lambda Node 24 |
| `AWS_ACCOUNT_ID` | Conta de destino, obrigatória para validar o resultado do OIDC |
| `AWS_DEPLOY_ROLE_ARN` | Role assumida por GitHub OIDC, sem chaves estáticas |
| `AWS_CLOUDFORMATION_ROLE_ARN` | Role de serviço usada por CloudFormation |
| `SAM_STACK_NAME` | Nome da stack dedicado a esta API, até 57 caracteres (sufixo `-habits` na Lambda) |
| `SAM_ARTIFACT_BUCKET` | Bucket privado já existente na mesma região, com acesso limitado ao prefixo da stack |

Crie previamente o environment GitHub **backend**, com regra de branch somente `main` e revisão obrigatória quando disponível. O workflow roda CI em push/PR que alterem backend ou seu workflow. Deploy só ocorre via `workflow_dispatch`, com opção `deploy` marcada, referência exata `main`, configuração completa e CI aprovado. Push e PR nunca fazem deploy. Sem configuração, o job de deploy é ignorado e não cria recursos, buckets auxiliares ou credenciais AWS. Configurar OIDC, roles, bucket ou environment é uma operação administrativa separada e não executada por este repositório.

## Permissões de deploy por OIDC

Registre o provedor `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`. A trust policy da role GitHub deve permitir somente `sts:AssumeRoleWithWebIdentity` desse provedor e estas condições, substituindo os marcadores (não são segredos):

```json
{
  "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:OWNER/REPOSITORY:environment:backend"
  }
}
```

Como o subject contém o environment, **a restrição de branch deve existir também no environment**. Não use wildcard para outros repositórios/environments e não conceda AdministratorAccess.

A role GitHub precisa somente:

- `cloudformation:CreateChangeSet`, `DescribeChangeSet`, `ExecuteChangeSet`, `DeleteChangeSet`, `DescribeStacks`, `DescribeStackEvents` e `GetTemplateSummary`, com recursos limitados à stack de destino e seus change sets onde a ação suporta esse escopo. Ações sem escopo de recurso exigem `Resource: "*"` apenas para a ação específica.
- `iam:PassRole` somente para `AWS_CLOUDFORMATION_ROLE_ARN`, condicionado a `iam:PassedToService = cloudformation.amazonaws.com`.
- `s3:GetBucketLocation` no bucket de artefatos; `s3:GetObject` e `s3:PutObject` somente em `BUCKET/STACK_NAME/*`. Se o bucket usa uma chave KMS própria, também as operações de dados KMS estritamente nessa chave.

A role de serviço CloudFormation deve confiar somente em `cloudformation.amazonaws.com`. Ela precisa gerenciar **apenas os recursos desta stack**: tabela DynamoDB (criar/descrever/atualizar/excluir e tags), função Lambda (criar/obter/atualizar/excluir, concorrência e permissões API Gateway), HTTP API e suas integrações/rotas/stage (API Gateway v2 usa ações IAM `apigateway:GET/POST/PATCH/PUT/DELETE`), grupo CloudWatch Logs e retenção, e a role de execução inline (criar/obter/apagar role e inline policy). Permita `iam:PassRole` somente na role de execução, com `iam:PassedToService = lambda.amazonaws.com`, e leitura dos objetos SAM nesse prefixo S3. Restrinja região, conta, nomes/prefixos da stack e tags onde a API suporta; criações API Gateway e roles com IDs gerados precisam do escopo suportado pelo serviço, não de ARNs inventados. A role de serviço é uma fronteira sensível: restrinja também quem pode atualizar a stack/passar essa role e revise o template antes de aprovar deploy.

Os nomes físicos de tabela, API e role são gerados pelo CloudFormation. A política administrativa exata depende da conta, região, bucket, chaves e boundaries locais; o repositório não instala políticas amplas como atalho. O deploy requer `CAPABILITY_IAM` pela role de execução, não `CAPABILITY_NAMED_IAM`.

## Uso e deploy manual autorizado

O workflow usa bucket existente (`--s3-bucket`), sem `--resolve-s3`. Para um deploy manual deliberado, autentique com SSO/role temporária e exporte os nomes/ARNs não secretos indicados abaixo:

```sh
sam build
sam deploy --stack-name "$SAM_STACK_NAME" --region "$AWS_REGION" \
  --s3-bucket "$SAM_ARTIFACT_BUCKET" --s3-prefix "$SAM_STACK_NAME" \
  --role-arn "$AWS_CLOUDFORMATION_ROLE_ARN" --capabilities CAPABILITY_IAM \
  --no-confirm-changeset --no-fail-on-empty-changeset
aws cloudformation describe-stacks --stack-name "$SAM_STACK_NAME" --region "$AWS_REGION" \
  --query 'Stacks[0].Outputs'
```

`ApiUrl` é a base HTTPS. O workflow faz smoke **somente** `GET /health`, sem criar dados; não substitui o smoke autenticado de isolamento.

A policy do cliente precisa de `execute-api:Invoke` nas rotas de hábitos desta API. O output `HabitsInvokeArn` limita API, stage e caminho; refine por método quando um cliente não precisar de CRUD completo. Exemplo, substituindo o ARN:

```json
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"execute-api:Invoke","Resource":"arn:aws:execute-api:REGION:ACCOUNT:API_ID/$default/*/habits*"}]}
```

Para testar com curl que suporte SigV4, use credenciais **temporárias** previamente obtidas por um fluxo autorizado. Os nomes de variáveis abaixo são referências, não valores para preencher no repositório. Argumentos de processos podem ser visíveis localmente; use somente uma máquina confiável, sem shell tracing, e não cole comandos expandidos em logs/tickets.

```sh
curl --fail "$API_URL/health"
curl --fail --aws-sigv4 "aws:amz:$AWS_REGION:execute-api" \
  --user "$AWS_ACCESS_KEY_ID:$AWS_SECRET_ACCESS_KEY" \
  -H "x-amz-security-token: $AWS_SESSION_TOKEN" "$API_URL/habits"
curl --fail --aws-sigv4 "aws:amz:$AWS_REGION:execute-api" \
  --user "$AWS_ACCESS_KEY_ID:$AWS_SECRET_ACCESS_KEY" \
  -H "x-amz-security-token: $AWS_SESSION_TOKEN" -H 'Content-Type: application/json' \
  --data '{"title":"Ler","done":false}' "$API_URL/habits"
```

Não habilite deploy para experimentar sem autorização de custo. Remover a stack é uma operação destrutiva separada; a tabela retida e os artefatos S3 exigem gestão e limpeza explícitas pelo administrador.
