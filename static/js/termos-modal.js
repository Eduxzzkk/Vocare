const modalTermos = document.querySelector("#termos-modal");
const botoesFecharTermos = modalTermos?.querySelectorAll("[data-fechar-termos]");
const linksAbrirTermos = document.querySelectorAll("[data-abrir-termos]");
let elementoAnteriorTermos = null;
let overflowAnteriorTermos = "";

function fecharModalTermos() {
  if (!modalTermos || modalTermos.dataset.open !== "true") return;
  modalTermos.dataset.open = "false";
  modalTermos.setAttribute("aria-hidden", "true");
  modalTermos.setAttribute("inert", "");
  document.body.classList.remove("terms-modal-open");
  document.body.style.overflow = overflowAnteriorTermos;
  elementoAnteriorTermos?.focus();
}

function abrirModalTermos(event) {
  event.preventDefault();
  if (!modalTermos) return;
  elementoAnteriorTermos = document.activeElement;
  overflowAnteriorTermos = document.body.style.overflow;
  modalTermos.removeAttribute("inert");
  modalTermos.setAttribute("aria-hidden", "false");
  modalTermos.dataset.open = "true";
  modalTermos.querySelector(".terms-scroll").scrollTop = 0;
  document.body.classList.add("terms-modal-open");
  document.body.style.overflow = "hidden";
  modalTermos.querySelector(".terms-close-button")?.focus();
}

linksAbrirTermos.forEach((link) => link.addEventListener("click", abrirModalTermos));
botoesFecharTermos?.forEach((botao) => botao.addEventListener("click", fecharModalTermos));

document.addEventListener("keydown", (event) => {
  if (!modalTermos || modalTermos.dataset.open !== "true") return;
  if (event.key === "Escape") {
    fecharModalTermos();
    return;
  }
  if (event.key !== "Tab") return;
  const foco = [...modalTermos.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')]
    .filter((elemento) => !elemento.closest("[inert]"));
  const primeiro = foco[0];
  const ultimo = foco[foco.length - 1];
  if (event.shiftKey && document.activeElement === primeiro) {
    event.preventDefault();
    ultimo?.focus();
  } else if (!event.shiftKey && document.activeElement === ultimo) {
    event.preventDefault();
    primeiro?.focus();
  }
});