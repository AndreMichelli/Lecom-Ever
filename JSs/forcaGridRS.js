(() => {
  const LOG             = "[VALIDA_GRID_CANDIDATO]";
  const GRID_ID         = "CANDIDATO"; 
  const ERRO_GRID_VAZIA = "Adicione pelo menos um candidato antes de avançar.";

  console.log(LOG, "Init");

  Form.subscribe("SUBMIT", (formId, actionId, reject) => {
    try {
      const gridAPI = Form.grids(GRID_ID);

      // Se a grid não existir na etapa, não trava o submit
      if (!gridAPI) {
        console.warn(LOG, "Grid não encontrada na etapa:", GRID_ID);
        return;
      }

      const linhas = gridAPI.dataRows() || [];
      console.log(LOG, `Ação=${actionId} | Linhas na grid ${GRID_ID}:`, linhas.length);

      // ⚠ Se a grid está vazia, bloquear submit
      if (linhas.length === 0) {
        console.warn(LOG, "Grid vazia — bloqueando a transição.");

        gridAPI.errors(ERRO_GRID_VAZIA); // marca o erro na grid
        Form.apply(); // aplica erro visual na tela

        reject(); // 🔒 bloqueia avanço da etapa
      }

    } catch (e) {
      console.error(LOG, "Erro na validação:", e);
      // Não bloqueia, por segurança
    }
  });
})();
