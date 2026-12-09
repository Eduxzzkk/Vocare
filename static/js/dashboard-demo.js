(() => {
  const dialog = document.querySelector("#profile-editor");
  const openButton = document.querySelector("#open-profile-editor");
  const form = document.querySelector("#profile-edit-form");
  const nameDisplay = document.querySelector("#profile-title");
  const emailDisplay = document.querySelector("#profile-email");
  const nameInput = document.querySelector("#edit-name");
  const emailInput = document.querySelector("#edit-email");
  const newPassword = document.querySelector("#new-password");
  const confirmPassword = document.querySelector("#confirm-password");

  if (!dialog || !openButton || !form) return;

  function closeDialog() {
    dialog.close();
    newPassword.value = "";
    confirmPassword.value = "";
    newPassword.setCustomValidity("");
    confirmPassword.setCustomValidity("");
  }

  openButton.addEventListener("click", () => {
    nameInput.value = nameDisplay.textContent.trim();
    emailInput.value = emailDisplay.textContent.trim();
    dialog.showModal();
  });

  dialog.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", closeDialog);
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (newPassword.value || confirmPassword.value) {
      if (newPassword.value.length < 8) {
        newPassword.setCustomValidity("A nova senha precisa ter pelo menos 8 caracteres.");
        newPassword.reportValidity();
        newPassword.focus();
        return;
      }
      if (newPassword.value !== confirmPassword.value) {
        confirmPassword.setCustomValidity("As senhas digitadas não coincidem.");
        confirmPassword.reportValidity();
        confirmPassword.focus();
        return;
      }
    }

    nameDisplay.textContent = nameInput.value.trim();
    emailDisplay.textContent = emailInput.value.trim();
    newPassword.value = "";
    confirmPassword.value = "";
    dialog.close();
  });

  [newPassword, confirmPassword].forEach((input) => {
    input.addEventListener("input", () => input.setCustomValidity(""));
  });
})();
