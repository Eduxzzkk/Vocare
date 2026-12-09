(() => {
  const input = document.querySelector("#career-search");
  const cards = [...document.querySelectorAll("[data-career-card]")];
  const noResults = document.querySelector("#career-no-results");

  if (!input || !cards.length) return;

  const updateCatalog = () => {
    const query = input.value.trim().toLocaleLowerCase("pt-BR");
    let visibleCount = 0;

    cards.forEach((card) => {
      const matches = card.dataset.search.toLocaleLowerCase("pt-BR").includes(query);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    noResults.hidden = visibleCount > 0;
  };

  input.addEventListener("input", updateCatalog);
})();
