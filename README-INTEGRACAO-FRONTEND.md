# Vocare — guia de integração do Front-end

Este guia mostra onde estão as páginas servidas pelo Django, quais dados elas esperam receber e como preparar uma cópia do projeto para os colaboradores de Back-end e Banco de Dados. O README deste arquivo é a referência principal para a integração.

## 1. Estrutura do projeto

| Pasta/arquivo | Função |
| --- | --- |
| `accounts/` | Cadastro, login, logout e visão geral autenticada. |
| `quizzes/` | Catálogo, formulário, tentativas, resultados e cálculo de perfil. |
| `carreiras/` | Catálogo de carreiras, detalhes e modelos de perfil por dimensão. |
| `core/` | App legado com migrações e views antigas. `core.urls` não está incluído em `vocare/urls.py`; confira a seção de compatibilidade antes de reativá-lo. |
| `templates/accounts/paginas/` | Páginas públicas e template da Visão Geral autenticada. |
| `templates/quizzes/` | Templates atualmente usados pela área de quizzes. |
| `templates/carreiras/` | Catálogo, detalhe e componentes dos cards de carreira. |
| `static/css/`, `static/js/`, `static/assets/` | Arquivos estáticos servidos pelo Django. Estes são os caminhos canônicos para CSS, JavaScript e imagens. |
| `db.sqlite3` | Banco SQLite local, com os dados existentes neste diretório. |
| `requirements.txt` | Dependências Python para recriar o ambiente virtual. |

As páginas `templates/accounts/index.html` e `templates/accounts/home.html` eram atalhos locais que apenas redirecionavam para outras páginas. Elas não eram usadas por nenhuma view e foram removidas. A logo e as imagens duplicadas em `templates/accounts/assets/` também foram removidas: as cópias canônicas estão em `static/assets/`.

## 2. Rotas e templates ativos

As rotas abaixo vêm de `vocare/urls.py` e dos `urls.py` de cada app:

| URL | View | Template/resultado |
| --- | --- | --- |
| `/` e `/accounts/` | `accounts.views.lading_page` | `accounts/paginas/publica/index.html` |
| `/accounts/sobre-nos/` | `accounts.views.sobre_nos` | `accounts/paginas/publica/sobre_nos.html` |
| `/accounts/cadastro/` | `accounts.views.cadastro_view` | `accounts/paginas/publica/cadastro.html` |
| `/accounts/login/` | `accounts.views.login_view` | Recebe o formulário de login por POST e retorna ao index. |
| `/accounts/logout/` | `accounts.views.logout_view` | Recebe POST com CSRF, encerra a sessão e redireciona ao index. |
| `/accounts/home/` | `accounts.views.home` | `accounts/paginas/autenticada/home.html`; requer login. |
| `/accounts/preview/autenticada/` | `accounts.views.home_preview` | Prévia visual com dados de perfil fictícios; não usar como página privada real. |
| `/quizzes/` | `quizzes.views.lista_quizzes` | `quizzes/lista_quizzes.html`. |
| `/quizzes/<id>/` | `quizzes.views.detalhe_quiz` | `quizzes/detalhe_quiz.html`; GET exibe o quiz e POST salva tentativa/respostas. |
| `/quizzes/tentativas/<id>/resultado/` | `quizzes.views.resultado_tentativa` | `quizzes/resultado.html`; limita a tentativa ao usuário autenticado. |
| `/carreiras/` | `carreiras.views.lista_carreiras` | `carreiras/lista_carreiras.html`, com a lista `carreiras`. |
| `/carreiras/<id>/` | `carreiras.views.detalhe_carreira` | `carreiras/detalhe_carreira.html`, com `carreira`. |

O botão **Sair** usa POST com `{% csrf_token %}`. Não o transforme em link GET: a view de logout só encerra a sessão em POST.

## 3. Dados que os templates esperam

### Contas e Visão Geral

Na rota real `/accounts/home/`, a view envia `dashboard_nome` e `dashboard_email` a partir de `request.user`. A prévia usa dados inventados. As métricas de quizzes e dimensões, o ranking de pontos e a edição de perfil ainda são demonstrativos no template/JavaScript; não representam dados persistidos do usuário.

Para integrar o Dashboard, a view autenticada deve fornecer valores calculados para cada usuário, por exemplo `total_quizzes`, `total_dimensoes` e uma lista `dimensoes_ranking` ordenada por pontos. O contrato sugerido e os cuidados para alteração de senha estão em [README-integracao-dashboard.md](templates/accounts/paginas/autenticada/README-integracao-dashboard.md). O formulário de edição visual atual não salva alterações; a persistência precisa de uma view/rota POST acordada com a equipe.

### Quizzes

O catálogo percorre `quizzes`, com `quiz.titulo` e `quiz.descricao`. O detalhe percorre `quiz.perguntas.all` e `pergunta.alternativas.all`. O nome dos campos enviados é `pergunta_<id da pergunta>` e o valor é o ID da alternativa. O template inclui CSRF; `quizzes-integracao.js` cuida da paginação e preserva respostas temporariamente na sessão do navegador até o envio.

O resultado usa `tentativa` e `perfil`, fornecidos pela view. O serviço `quizzes.services.calcular_perfil` calcula o perfil; `ranking_carreiras` calcula afinidade usando o perfil e os pesos cadastrados. A tela atual de resultado não precisa de um endpoint novo para usar o cálculo existente.

### Carreiras e recomendações

O catálogo usa `carreiras`; cada `Carreira` possui `nome`, `descricao` e dimensões associadas por `PerfilCarreira`/`DimensaoVocacional`. Os cards usam `carreira.nome`, `carreira.descricao` e `carreira.perfil.all`; a descrição de fallback “Descrição ainda não cadastrada.” é texto de interface, não um valor do banco.

A seção Biblioteca mostra todas as carreiras enviadas pela view. O template de recomendação separado está preparado para receber até três pares `(carreira, afinidade)` por meio da variável `ranking` ou `recomendacoes`. **A view atual de `/carreiras/` envia somente `carreiras`**, então ainda não há recomendação personalizada nessa rota. Embora exista o cálculo `ranking_carreiras(perfil)`, a view do catálogo não o chama. Os colaboradores devem definir qual perfil do usuário será usado e passar o ranking ao contexto da página; não é preciso criar um endpoint separado se a view existente puder fornecer esse contexto.

Enquanto o ranking não chega à página, o template usa o primeiro registro do catálogo apenas como demonstração visual. Remova esse fallback quando a integração personalizada estiver pronta para evitar que uma carreira genérica pareça uma recomendação real.

## 4. Integração dos arquivos estáticos

As configurações em `vocare/settings.py` definem `STATIC_URL = 'static/'` e `STATICFILES_DIRS = [BASE_DIR / 'static']`. Os templates ativos já carregam os estilos e scripts com `{% static '...' %}`. Mantenha os arquivos em `static/css/`, `static/js/` e `static/assets/` e evite manter outra cópia editável dentro de `templates/`.

| Página | Template | Arquivos principais |
| --- | --- | --- |
| Homepage e Sobre Nós | `templates/accounts/paginas/publica/` | `static/css/styles.css`, `static/css/sobre-nos.css`, `static/css/modal.css`, `static/css/termos-modal.css`, `static/js/modal.js`, `static/js/team.js`, `static/js/termos-modal.js` e `static/assets/`. |
| Cadastro | `templates/accounts/paginas/publica/cadastro.html` | `static/css/cadastro.css`, `static/css/termos-modal.css`, `static/js/cadastro.js`, `static/js/termos-modal.js`. |
| Visão Geral | `templates/accounts/paginas/autenticada/home.html` | `static/css/dashboard.css`, `static/js/dashboard-demo.js` (interação demonstrativa). |
| Quizzes | `templates/quizzes/` | `static/css/home.css`, `static/js/quizzes-integracao.js`. |
| Carreiras | `templates/carreiras/` | `static/css/dashboard.css`, `static/css/carreiras.css`, `static/js/carreiras.js`. |

## 5. Pasta de compatibilidade antiga

`templates/accounts/integracao-django/` contém outra cópia de templates de Quizzes e Carreiras. Ela é referenciada pela constante `QUIZ_TEMPLATES` em `core/views.py`, mas `core.urls` não está incluído no roteamento principal e os caminhos ativos usam `quizzes.views` com `templates/quizzes/` e `carreiras.views` com `templates/carreiras/`.

Não apague essa cópia sem antes decidir com a equipe se as views legadas de `core` serão removidas ou migradas. Para as páginas atualmente servidas, edite os templates fora dessa pasta. O README dessa pasta documenta o fluxo legado e não substitui este guia.

## 6. Preparar o projeto e gerar o ZIP

O ambiente virtual não faz parte do código e não deve ser enviado. O Windows bloqueou a remoção de um executável residual em `.venv/`; exclua essa pasta da seleção ao criar o ZIP. Cada colaborador pode recriar o ambiente a partir de `requirements.txt` no PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Para gerar o ZIP, inclua o código-fonte, templates, estáticos, migrações, `manage.py`, `requirements.txt` e os README. Exclua `.git/`, `.venv/`, `venv/`, `__pycache__/`, arquivos `*.pyc`, `.idea/`, `node_modules/`, `dist/` e `.DS_Store`. O diretório `.git/` foi mantido localmente para preservar o histórico do projeto.

`db.sqlite3` foi mantido no diretório. Inclua-o no ZIP somente se os colaboradores precisarem trabalhar sobre estes mesmos dados locais; se quiserem apenas o esquema, use as migrações e `python manage.py migrate` em uma cópia de banco vazia. Não apague nem substitua o banco compartilhado sem combinar com a equipe.

Antes de enviar, confira se o ZIP contém uma única pasta raiz do projeto, sem a pasta do ambiente virtual e sem arquivos de cache.
