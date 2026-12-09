# Compatibilidade de templates legados de Quizzes com Django

> **Atenção:** este pacote pertence ao fluxo antigo de `core.views`. As rotas atualmente incluídas em `vocare/urls.py` renderizam `templates/quizzes/` e `templates/carreiras/`. Use o [guia principal](../../../README-INTEGRACAO-FRONTEND.md) para integrar as páginas ativas. Não copie estes arquivos por cima dos templates ativos sem alinhar primeiro as views e os modelos com a equipe.

Esta pasta contém a versão de Front-end preparada para usar as rotas e os dados existentes no projeto `Vocare-quizzes`. Os arquivos não adicionam nem alteram views, modelos, serviços ou URLs do Back-end.

## Para onde copiar

Copie os três templates para a pasta global de templates do Django:

| Arquivo deste pacote | Destino no projeto Django |
| --- | --- |
| `templates/quizzes/lista_quizzes.html` | `templates/quizzes/lista_quizzes.html` |
| `templates/quizzes/detalhe_quiz.html` | `templates/quizzes/detalhe_quiz.html` |
| `templates/quizzes/resultado.html` | `templates/quizzes/resultado.html` |

Copie os arquivos estáticos para a aplicação `quizzes`:

| Arquivo deste pacote | Destino no projeto Django |
| --- | --- |
| `quizzes/static/css/home.css` | `quizzes/static/css/home.css` |
| `quizzes/static/js/quizzes-integracao.js` | `quizzes/static/js/quizzes-integracao.js` |
| `quizzes/static/assets/vocare-logo.png` | `quizzes/static/assets/vocare-logo.png` |

O projeto Django do ZIP já configura `APP_DIRS=True` e `django.contrib.staticfiles`. Os templates ficam em `templates/quizzes/`; CSS, JavaScript e logo ficam nos caminhos `quizzes/static/` mostrados acima.

## Fluxo do quiz

1. `GET /quizzes/` chama a view `lista_quizzes`, que envia `quizzes` para `lista_quizzes.html`. O template gera um card para cada quiz cadastrado e mostra o estado vazio se não houver quizzes.
2. O link do card abre `GET /quizzes/<id>/`, pela rota `detalhe_quiz`. O template percorre `quiz.perguntas.all` e, dentro de cada pergunta, `pergunta.alternativas.all`.
3. A paginação acontece no navegador. As respostas são mantidas em `sessionStorage` enquanto a aba estiver aberta; o formulário só é enviado ao concluir.
4. O formulário envia `POST` para a mesma rota `/quizzes/<id>/`, inclui o token CSRF e usa campos com o nome `pergunta_<id da pergunta>` e o ID da alternativa como valor.
5. A view cria a tentativa e as respostas e redireciona para `/quizzes/tentativas/<id da tentativa>/resultado/`, rota `resultado_tentativa`.
6. A tela de resultado lê `tentativa` e `perfil`, enviados pela view. O perfil contém pares de dimensão e pontuação normalizada; o template formata as pontuações com duas casas decimais e permite voltar ao catálogo.

## Compatibilidade com os dados

- Títulos, descrições, perguntas e alternativas vêm dos objetos enviados pelo Django. Os templates não fixam um número de perguntas, alternativas ou dimensões.
- Cada alternativa usa os pontos por dimensão configurados no Back-end. O JavaScript apenas pagina, restaura respostas temporárias e valida a conclusão; não calcula o perfil final.
- A view também envia `ranking`, mas esta versão do template não o exibe. A seção de carreiras sugeridas será tratada em outra página, conforme definido para o Front-end.
- O catálogo e os botões usam os nomes de rotas do projeto: `home`, `lista_quizzes`, `detalhe_quiz`, `lista_carreiras` e `logout`.
- O menu mantém Biblioteca e Fórum como itens visuais sem link, pois não há rotas correspondentes neste Back-end.

## Arquivos

- `templates/quizzes/lista_quizzes.html`: catálogo dinâmico.
- `templates/quizzes/detalhe_quiz.html`: formulário dinâmico de perguntas e alternativas.
- `templates/quizzes/resultado.html`: pontuações reais por dimensão, sem barras e sem lista de carreiras.
- `quizzes/static/js/quizzes-integracao.js`: paginação e preservação temporária das respostas.
- `quizzes/static/css/home.css`: estilos das três telas.
- `quizzes/static/assets/vocare-logo.png`: logo usada pelo menu.

## Limite deste pacote

Este pacote contém somente o adaptador de Front-end. A publicação de quizzes pelo administrador, o banco de dados, o cálculo das pontuações e o redirecionamento após o envio continuam sob responsabilidade do projeto Django. Se as rotas, os nomes de campos ou o contexto das views forem alterados, atualize estes templates para acompanhar o Back-end.
