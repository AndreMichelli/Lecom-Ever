(() => {
  const LOG = "[VALIDA_GRID_EPIS]";
  const GRID_ID = "EPIS_FALTANTES";
  const ERRO_GRID_VAZIA = "Adicione pelo menos um item antes de avançar.";

  console.log(LOG, "Init");

  Form.subscribe("SUBMIT", (formId, actionId, reject) => {
    try {
      // 1) Valor do campo TODOS_EPIS_DEVOLVIDOS
      const todosDevolvidos = (
        Form.fields("TODOS_EPIS_DEVOLVIDOS").value() || ""
      ).toUpperCase();
      console.log(LOG, "Valor de TODOS_EPIS_DEVOLVIDOS:", todosDevolvidos);

      // ❗ Agora só valida quando for "NÃO"
      if (todosDevolvidos !== "NÃO") {
        console.log(LOG, "Campo não é 'NÃO' → não validar grid.");
        return; // libera transição
      }

      // Se for "NÃO", validar grid normalmente:
      const gridAPI = Form.grids(GRID_ID);

      if (!gridAPI) {
        console.warn(LOG, "Grid não encontrada na etapa:", GRID_ID);
        return;
      }

      const linhas = gridAPI.dataRows() || [];
      console.log(
        LOG,
        `Ação=${actionId} | Linhas na grid ${GRID_ID}:`,
        linhas.length
      );

      // Se grid vazia → bloquear
      if (linhas.length === 0) {
        console.warn(
          LOG,
          "Grid vazia e TODOS_EPIS_DEVOLVIDOS = NÃO — bloqueando transição."
        );

        gridAPI.errors(ERRO_GRID_VAZIA);
        Form.apply();
        reject();
      }
    } catch (e) {
      console.error(LOG, "Erro na validação:", e);
      // Não bloquear em caso de exceção inesperada
    }
  });
})();
