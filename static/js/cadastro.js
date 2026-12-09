const campoSenhaCadastro = document.querySelector("#senha-cadastro");
const botaoAlternarSenha = document.querySelector("#alternar-senha");

botaoAlternarSenha?.addEventListener("click", () => {
  const mostrarSenha = campoSenhaCadastro.type === "password";
  campoSenhaCadastro.type = mostrarSenha ? "text" : "password";
  botaoAlternarSenha.textContent = mostrarSenha ? "Ocultar" : "Mostrar";
  botaoAlternarSenha.setAttribute("aria-label", mostrarSenha ? "Ocultar senha" : "Mostrar senha");
  botaoAlternarSenha.setAttribute("aria-pressed", String(mostrarSenha));
});
