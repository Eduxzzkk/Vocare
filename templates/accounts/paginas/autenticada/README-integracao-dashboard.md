# Visão Geral autenticada — integração com Django

## Estado atual

`home.html` é usado pela rota autenticada `/accounts/home/`, que exige login e já exibe o nome e o e-mail da conta atual. A rota pública `home_preview` fornece um perfil fictício para a prévia. Os indicadores e a lista de pontuações ainda usam valores fictícios escritos no template. `dashboard-demo.js` atualiza nome/e-mail somente no DOM e não persiste alterações; a senha digitada é descartada e nunca é exibida.

O template usa `static/css/dashboard.css` e `static/js/dashboard-demo.js`. A rota pública `home_preview` deve permanecer somente para apresentação visual, sem dados privados. A barra lateral já aponta “Visão geral” para a rota `home`.

## Contexto que a view deverá fornecer

A view autenticada já renderiza o template com nome e e-mail. Para concluir a integração, deverá também fornecer:

| Chave de contexto | Formato | Descrição |
|---|---|---|
| `total_quizzes` | inteiro | Número de tentativas concluídas pelo usuário |
| `total_dimensoes` | inteiro | Quantidade de dimensões distintas com pontuação nas tentativas |
| `dimensoes_ranking` | lista | Itens ordenados por pontos totais decrescentes, cada um com `nome`, `pontos` e, opcionalmente, `percentual` para a barra visual |

## Cálculos sugeridos

- Conte as tentativas relacionadas ao usuário autenticado (`Tentativa.usuario`). Cada tentativa concluída conta, inclusive quando o mesmo quiz foi feito mais de uma vez.
- Para dimensões exploradas, conte as dimensões distintas relacionadas às pontuações (`AlternativaDimensao`) das respostas dessas tentativas.
- Para o ranking, percorra as respostas das tentativas do usuário, some `AlternativaDimensao.pontos` por dimensão e ordene do maior para o menor.
- Decida com a equipe se respostas incompletas devem ser consideradas. A view ativa de envio atualmente aceita tentativas sem todas as respostas; se o indicador deve contar apenas quizzes concluídos, esse critério precisa ser definido e aplicado.
- Calcule a largura das barras no servidor ou no template com base no maior total, sem alterar os pontos acumulados exibidos.

## Integração de perfil e senha

- A rota real da visão geral deve exigir autenticação (`login_required`) e usar somente `request.user` para carregar perfil e métricas. Nunca aceite um identificador de usuário vindo do formulário para escolher de quem ler os dados.
- Substitua os valores fictícios de `home.html` por variáveis do contexto.
- Crie uma rota POST protegida por CSRF para atualizar nome e e-mail, validando unicidade do e-mail e limites do modelo `CustomUser`.
- Trate a troca de senha com o formulário e os validadores de senha do Django. Nunca exiba, recupere ou preencha a senha atual no HTML; após uma troca válida, atualize a sessão conforme o fluxo recomendado pelo Django.
- O JavaScript atual só serve à demonstração. Na integração, remova `dashboard-demo.js` ou substitua o envio local por um formulário real submetido ao endpoint Django; não use `sessionStorage` ou JavaScript como armazenamento de credenciais.
- O link “Visão geral” já aponta para `home`; a view `accounts.home` exige autenticação e renderiza este template.

## Arquivos do protótipo

- Template: `templates/accounts/paginas/autenticada/home.html`
- Estilos: `static/css/dashboard.css`
- Interação demonstrativa do diálogo: `static/js/dashboard-demo.js`
