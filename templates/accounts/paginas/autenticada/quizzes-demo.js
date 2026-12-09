const alternativasDemonstracao = [
  { texto: "Lorem ipsum dolor sit amet.", pontos: 4 },
  { texto: "Consectetur adipiscing elit.", pontos: 3 },
  { texto: "Sed do eiusmod tempor incididunt.", pontos: 2 },
  { texto: "Ut enim ad minim veniam.", pontos: 1 },
];

const dimensoesDemonstracao = ["Criatividade", "Investigação", "Comunicação", "Organização"];
const perguntasDemonstracao = Array.from({ length: 20 }, (_, indice) => ({
  id: `pergunta-${indice + 1}`,
  texto: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${String(indice + 1).padStart(2, "0")}`,
  dimensao: dimensoesDemonstracao[Math.floor(indice / 5)],
  alternativas: alternativasDemonstracao.map((texto, indiceAlternativa) => ({
    id: `alternativa-${indice + 1}-${indiceAlternativa + 1}`,
    texto: texto.texto,
    pontos: texto.pontos,
  })),
}));

const quizzesDemonstracao = [{
  id: "quiz-exemplo",
  titulo: "Quiz de demonstração",
  descricao: "Conteúdo fictício para visualizar como os quizzes aparecerão no Vocare.",
  perguntas: perguntasDemonstracao,
}];

const chaveProgressoDemonstracao = "vocare-progresso-quiz-demonstracao";
const listaQuizzes = document.querySelector("#lista-quizzes");
const estadoVazioQuizzes = document.querySelector("#estado-vazio-quizzes");
const telaCatalogo = document.querySelector("#quizzes");
const telaPerguntas = document.querySelector("#tela-perguntas");
const telaResultado = document.querySelector("#tela-resultado");
const tituloQuizAtual = document.querySelector("#titulo-quiz-atual");
const conteudoPergunta = document.querySelector("#conteudo-pergunta");
const textoProgresso = document.querySelector("#progresso-texto");
const percentualProgresso = document.querySelector("#progresso-percentual");
const barraProgresso = document.querySelector("#barra-progresso");
const preenchimentoProgresso = document.querySelector("#barra-progresso-preenchida");
const avisoRespostas = document.querySelector("#aviso-respostas");
const botaoAnterior = document.querySelector("#pergunta-anterior");
const botaoProxima = document.querySelector("#proxima-pergunta");
const tituloQuizResultado = document.querySelector("#resultado-quiz-titulo");
const listaPontuacoes = document.querySelector("#lista-pontuacoes");
const botaoVoltarCatalogo = document.querySelector("#voltar-quizzes-resultado");

let quizAtual = null;
let indicePerguntaAtual = 0;
let respostasSelecionadas = [];
let telaAtualQuiz = "perguntas";

function criarElemento(nomeTag, nomeClasse, texto) {
  const elemento = document.createElement(nomeTag);
  if (nomeClasse) elemento.className = nomeClasse;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function salvarProgressoQuiz() {
  if (!quizAtual) return;

  const progresso = {
    idQuiz: quizAtual.id,
    indicePergunta: indicePerguntaAtual,
    respostas: respostasSelecionadas,
    tela: telaAtualQuiz,
  };

  try {
    sessionStorage.setItem(chaveProgressoDemonstracao, JSON.stringify(progresso));
  } catch {
    // A demonstração continua utilizável se o navegador bloquear o armazenamento da sessão.
  }
}

function restaurarProgressoQuiz() {
  let progressoSalvo;

  try {
    const textoSalvo = sessionStorage.getItem(chaveProgressoDemonstracao);
    if (!textoSalvo) return;
    progressoSalvo = JSON.parse(textoSalvo);
  } catch {
    return;
  }

  const quizSalvo = quizzesDemonstracao.find((quiz) => quiz.id === progressoSalvo?.idQuiz);
  if (!quizSalvo || !Array.isArray(progressoSalvo.respostas)) return;
  if (progressoSalvo.respostas.length !== quizSalvo.perguntas.length) return;

  quizAtual = quizSalvo;
  indicePerguntaAtual = Number.isInteger(progressoSalvo.indicePergunta)
    ? Math.min(Math.max(progressoSalvo.indicePergunta, 0), quizSalvo.perguntas.length - 1)
    : 0;
  respostasSelecionadas = quizSalvo.perguntas.map((pergunta, indice) => {
    const resposta = progressoSalvo.respostas[indice];
    return pergunta.alternativas.some((alternativa) => alternativa.id === resposta) ? resposta : null;
  });

  if (progressoSalvo.tela === "resultado" && respostasSelecionadas.every(Boolean)) {
    renderizarResultadoDemonstrativo();
    return;
  }

  abrirTelaDePerguntas();
  renderizarPergunta();
}

function renderizarQuizzes() {
  listaQuizzes.replaceChildren();
  estadoVazioQuizzes.hidden = quizzesDemonstracao.length > 0;

  quizzesDemonstracao.forEach((quiz) => {
    const cartao = criarElemento("article", "quiz-card card-artistic");
    const conteudoCartao = criarElemento("div", "card-copy");
    const identificadorDemo = criarElemento("span", "card-tag", "DEMONSTRAÇÃO - TEMPLATE CARD");
    const tituloCartao = criarElemento("h2", "", quiz.titulo);
    const descricaoCartao = criarElemento("p", "", quiz.descricao);
    const botaoComecar = criarElemento("button", "start-quiz", "Iniciar Quizz");

    botaoComecar.type = "button";
    botaoComecar.addEventListener("click", () => iniciarQuiz(quiz));
    conteudoCartao.append(identificadorDemo, tituloCartao, descricaoCartao);
    cartao.append(conteudoCartao, botaoComecar);
    listaQuizzes.append(cartao);
  });
}

function abrirTelaDePerguntas() {
  document.querySelector(".authenticated-shell").classList.add("quiz-fullscreen");
  tituloQuizAtual.textContent = quizAtual.titulo;
  telaCatalogo.hidden = true;
  telaResultado.hidden = true;
  telaPerguntas.hidden = false;
}

function iniciarQuiz(quiz) {
  quizAtual = quiz;
  indicePerguntaAtual = 0;
  respostasSelecionadas = Array(quiz.perguntas.length).fill(null);
  telaAtualQuiz = "perguntas";
  abrirTelaDePerguntas();
  salvarProgressoQuiz();
  renderizarPergunta();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderizarPergunta() {
  const pergunta = quizAtual.perguntas[indicePerguntaAtual];
  const numeroPergunta = indicePerguntaAtual + 1;
  const totalPerguntas = quizAtual.perguntas.length;
  const percentual = Math.round((numeroPergunta / totalPerguntas) * 100);
  const tituloPergunta = criarElemento("h2", "", pergunta.texto);
  tituloPergunta.id = "titulo-pergunta";
  conteudoPergunta.setAttribute("aria-labelledby", "titulo-pergunta");

  textoProgresso.textContent = `Pergunta ${numeroPergunta} de ${totalPerguntas}`;
  percentualProgresso.textContent = `${percentual}%`;
  preenchimentoProgresso.style.width = `${percentual}%`;
  barraProgresso.setAttribute("aria-valuenow", String(percentual));
  const quizEstaNaEtapaFinal = indicePerguntaAtual === totalPerguntas - 1;
  avisoRespostas.hidden = !quizEstaNaEtapaFinal;
  if (quizEstaNaEtapaFinal) {
    avisoRespostas.textContent = "Prévia visual: ao concluir, você verá as pontuações fictícias por dimensão.";
  }
  botaoAnterior.hidden = indicePerguntaAtual === 0;
  botaoProxima.disabled = !respostasSelecionadas[indicePerguntaAtual];
  botaoProxima.textContent = numeroPergunta === totalPerguntas ? "Concluir quiz" : "Próxima pergunta";

  const numero = criarElemento("p", "question-number", `QUESTÃO ${String(numeroPergunta).padStart(2, "0")}`);
  const alternativas = criarElemento("fieldset", "answer-list");
  alternativas.append(criarElemento("legend", "sr-only", "Escolha uma alternativa"));

  pergunta.alternativas.forEach((alternativa) => {
    const opcao = criarElemento("label", "answer-option");
    const campoAlternativa = document.createElement("input");
    const textoAlternativa = criarElemento("span", "", alternativa.texto);

    campoAlternativa.type = "radio";
    campoAlternativa.name = "alternativa-selecionada";
    campoAlternativa.value = alternativa.id;
    campoAlternativa.checked = respostasSelecionadas[indicePerguntaAtual] === alternativa.id;
    opcao.classList.toggle("is-selected", campoAlternativa.checked);
    campoAlternativa.addEventListener("change", () => {
      respostasSelecionadas[indicePerguntaAtual] = alternativa.id;
      alternativas.querySelectorAll(".answer-option").forEach((outraOpcao) => {
        outraOpcao.classList.toggle("is-selected", outraOpcao.querySelector("input").checked);
      });
      botaoProxima.disabled = false;
      salvarProgressoQuiz();
    });

    opcao.append(campoAlternativa, textoAlternativa);
    alternativas.append(opcao);
  });

  conteudoPergunta.replaceChildren(numero, tituloPergunta, alternativas);
  salvarProgressoQuiz();
}

function calcularPontuacoesDemonstrativas() {
  return dimensoesDemonstracao.map((dimensao) => {
    let pontosObtidos = 0;
    let pontosMaximos = 0;

    quizAtual.perguntas.forEach((pergunta, indicePergunta) => {
      if (pergunta.dimensao !== dimensao) return;

      const maiorPontuacao = Math.max(...pergunta.alternativas.map((alternativa) => alternativa.pontos));
      pontosMaximos += maiorPontuacao;

      const alternativaEscolhida = pergunta.alternativas.find(
        (alternativa) => alternativa.id === respostasSelecionadas[indicePergunta],
      );
      if (alternativaEscolhida) pontosObtidos += alternativaEscolhida.pontos;
    });

    return {
      nome: dimensao,
      valor: pontosMaximos ? pontosObtidos / pontosMaximos : 0,
    };
  });
}

function renderizarResultadoDemonstrativo() {
  document.querySelector(".authenticated-shell").classList.add("quiz-fullscreen");

  const pontuacoes = calcularPontuacoesDemonstrativas();
  listaPontuacoes.replaceChildren();
  tituloQuizResultado.textContent = quizAtual.titulo;

  pontuacoes.forEach((pontuacao) => {
    const item = criarElemento("div", "dimension-result");
    const nome = criarElemento("dt", "", pontuacao.nome);
    const valor = criarElemento("dd", "", pontuacao.valor.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }));
    item.append(nome, valor);
    listaPontuacoes.append(item);
  });

  telaAtualQuiz = "resultado";
  telaPerguntas.hidden = true;
  telaCatalogo.hidden = true;
  telaResultado.hidden = false;
  salvarProgressoQuiz();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function voltarAoCatalogo() {
  try {
    sessionStorage.removeItem(chaveProgressoDemonstracao);
  } catch {
    // A demonstração continua navegável se o navegador bloquear o armazenamento da sessão.
  }

  quizAtual = null;
  indicePerguntaAtual = 0;
  respostasSelecionadas = [];
  telaAtualQuiz = "perguntas";
  document.querySelector(".authenticated-shell").classList.remove("quiz-fullscreen");
  telaResultado.hidden = true;
  telaPerguntas.hidden = true;
  telaCatalogo.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

botaoAnterior.addEventListener("click", () => {
  if (indicePerguntaAtual === 0) return;
  indicePerguntaAtual -= 1;
  renderizarPergunta();
});

botaoProxima.addEventListener("click", () => {
  if (!respostasSelecionadas[indicePerguntaAtual]) return;

  if (indicePerguntaAtual < quizAtual.perguntas.length - 1) {
    indicePerguntaAtual += 1;
    renderizarPergunta();
    return;
  }

  if (respostasSelecionadas.every(Boolean)) renderizarResultadoDemonstrativo();
});

botaoVoltarCatalogo.addEventListener("click", voltarAoCatalogo);

renderizarQuizzes();
restaurarProgressoQuiz();
