# Vocare — Front-end

Este repositório reúne a homepage pública da Vocare, uma demonstração local da área autenticada e os templates preparados para integrar a aba **Quizzes** ao projeto Django.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Atalho local para a homepage pública em `paginas/publica/`. |
| `home.html` | Atalho local para a demonstração autenticada em `paginas/autenticada/`. |
| `paginas/publica/` | Homepage, tela visual de cadastro, estilos, modal de login e animação dos cartões da equipe. |
| `paginas/autenticada/` | Tela de quizzes de demonstração, estilos e lógica local das perguntas e do resultado. |
| `assets/` | Logotipos, imagens da homepage e fotografias usadas pelas páginas. |
| `integracao-django/` | Templates e arquivos estáticos para copiar para o repositório Django. Consulte o README dessa pasta antes da integração. |

Os atalhos `index.html` e `home.html` preservam os caminhos locais que a equipe já utiliza. A organização existente separa as páginas públicas, a demonstração autenticada e os arquivos de integração.

## Abrir a versão local

Abra `index.html` para ver a homepage pública ou `home.html` para ver a demonstração autenticada. Esses atalhos redirecionam para os arquivos dentro de `paginas/`.

Os caminhos de autenticação, como `/accounts/login/`, e as rotas Django de quizzes não funcionam como páginas `file://`. Para usá-los, é necessário abrir os templates no projeto Django com o servidor em execução.

O botão **“Comece a sua jornada”** da homepage abre `paginas/publica/cadastro.html`. Essa tela é somente Front-end: mostra o formulário e permite alternar a visibilidade da senha, mas não envia nem armazena os dados. O link **“Entrar”** retorna à homepage e abre o modal de login.

## Demonstração autenticada

`paginas/autenticada/home.html` usa `home.css` e `quizzes-demo.js`. O script cria um quiz fictício com perguntas, alternativas, dimensões e pontuações de exemplo. As respostas ficam em `sessionStorage` durante a sessão do navegador, e o resultado demonstrativo é calculado localmente.

Essa página serve para apresentar e ajustar a interface. Ela não consulta o banco de dados, não envia respostas ao Django e não substitui os templates de integração.

## Integração Django

Os arquivos de integração ficam em `integracao-django/templates/quizzes/` e `integracao-django/quizzes/static/`. Eles usam os dados e as rotas já existentes no Back-end, sem adicionar endpoints. Leia [integracao-django/README.md](integracao-django/README.md) para conhecer os destinos, campos do formulário e fluxo de envio.

Ao copiar os arquivos, mantenha os caminhos indicados nesse documento. As views, modelos, rotas e cálculos pertencem ao repositório Back-end e não são alterados por esta demonstração de Front-end.
