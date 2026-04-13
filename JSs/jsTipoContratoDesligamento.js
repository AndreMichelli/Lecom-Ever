(() => {
  $(document).ready(() => {
    const FIELD_CONTRATO = "NOME_CONTRATO";     // lista (origem do gatilho)
    const FIELD_LOOKUP   = "AUX_TIPO_CONTRATO"; // campo cuja lupa/lookup será consultada
    const LOOKUP_URL     = "https://app-hom-ever.lecom.com.br/form-app/datastore-service/legacy/lookup";
 
    // estado para debounce e controle de corrida
    let debounceTimer = null;
    let lastRunId = 0;
    let activeRunId = 0;
 
    // util: “achatar” as células de uma linha de lookup
    const flattenRowCells = (row) => {
      const cells = [];
      Object.keys(row || {}).forEach(k => {
        const c = row[k];
        if (c && typeof c === "object" && "value" in c) {
          cells.push({ databaseColumn: String(c.databaseColumn || ""), value: c.value });
        }
      });
      return cells;
    };
 
    // escolhe o melhor texto do lookup para preencher no AUX_TIPO_CONTRATO
    const pickDisplayFromRow = (row) => {
      const cells = flattenRowCells(row);
 
      // 1) prioriza colunas relacionadas a "tipo"
      const tipoCell = cells.find(c =>
        /TIPO/i.test(c.databaseColumn) && typeof c.value === "string" && c.value.trim().length > 0
      );
      if (tipoCell) return String(tipoCell.value).trim();
 
      // 2) qualquer coluna textual não vazia
      const anyText = cells.find(c => typeof c.value === "string" && c.value.trim().length > 0);
      if (anyText) return String(anyText.value).trim();
 
      // 3) por fim, tenta primeira célula “value” simples
      const any = cells.find(c => c.value != null);
      return any ? String(any.value).trim() : "";
    };
 
    const clearTarget = () => {
      const aux = Form.fields(FIELD_LOOKUP);
      if (!aux) {
        console.error(`Campo ${FIELD_LOOKUP} não encontrado para limpar.`);
        return;
      }
      aux.value("").apply();
      console.log(`[${FIELD_LOOKUP}] limpo`);
    };
 
    const fillTarget = (text) => {
      const aux = Form.fields(FIELD_LOOKUP);
      if (!aux) {
        console.error(`Campo ${FIELD_LOOKUP} não encontrado para preencher.`);
        return;
      }
      aux.value(text).apply();
      console.log(`[${FIELD_LOOKUP}] preenchido ←`, text);
    };
 
    const runLookupAndFill = (contratoValor, runId) => {
      clearTarget();
 
      if (!contratoValor) {
        console.warn("NOME_CONTRATO vazio — lookup ignorado.");
        return;
      }
 
      try {
        const { ticket } = Lecom.api.ProcessAPI.currentProcess().get();
        activeRunId = runId;
 
        $.ajax({
          url: LOOKUP_URL,
          type: "POST",
          async: true,
          headers: {
            "Content-Type": "application/json;charset=UTF-8",
            "ticket-sso": ticket,
            language: "pt_BR",
          },
          data: JSON.stringify({
            processInstanceId: ProcessData.processInstanceId,
            activityInstanceId: ProcessData.activityInstanceId,
            cycle: ProcessData.cycle,
            fieldName: FIELD_LOOKUP, // forçamos o lookup do AUX_TIPO_CONTRATO
            // normalmente o filtro vem do próprio NOME_CONTRATO
            data: { values: [{ id: FIELD_CONTRATO, value: contratoValor }] },
            page: 0,
            size: 100
          }),
          success: ({ content }) => {
            // descarta respostas antigas
            if (runId !== activeRunId) {
              console.log(`[DROP] resposta descartada (runId ${runId} < active ${activeRunId})`);
              return;
            }
 
            const rows =
              (content &&
                content.lookup &&
                content.lookup._embedded &&
                content.lookup._embedded.lookupValueRows) || [];
 
            console.log(`[${FIELD_LOOKUP}] resultados:`, rows.length);
            if (!rows.length) return;
 
            const display = pickDisplayFromRow(rows[0]);
            if (display) fillTarget(display);
          },
          error: (jqXHR, textStatus, errorThrown) => {
            if (runId !== activeRunId) return;
            console.error("Erro no lookup do tipo de contrato:", errorThrown || textStatus, jqXHR);
          }
        });
      } catch (e) {
        console.error("Falha ao executar lookup:", e);
      }
    };
 
    // agenda um único lookup (debounce) a partir do valor atual do NOME_CONTRATO
    const scheduleLookup = () => {
      const fld = Form.fields(FIELD_CONTRATO);
      const valor = String(fld?.value() || "").trim();
 
      if (debounceTimer) clearTimeout(debounceTimer);
      const runId = ++lastRunId;
 
      debounceTimer = setTimeout(() => {
        console.log(`[${FIELD_CONTRATO}] debounce → lookup (runId ${runId})`, valor);
        runLookupAndFill(valor, runId);
      }, 150);
    };
 
    // gatilhos no NOME_CONTRATO
    const contrato = Form.fields(FIELD_CONTRATO);
    if (!contrato) {
      console.error(`Campo ${FIELD_CONTRATO} não encontrado.`);
      return;
    }
 
    // usuário selecionando na lista
    contrato.subscribe("CHANGE", () => {
      console.log(`[${FIELD_CONTRATO}] CHANGE`);
      scheduleLookup();
    });
 
    // valor setado por API/JS
    contrato.subscribe("SET_FIELD_VALUE", () => {
      console.log(`[${FIELD_CONTRATO}] SET_FIELD_VALUE`);
      scheduleLookup();
    });
 
    // se já vier com valor ao carregar
    setTimeout(() => {
      const inicial = String(contrato.value() || "").trim();
      if (inicial) {
        console.log(`[${FIELD_CONTRATO}] valor inicial detectado → lookup`);
        scheduleLookup();
      } else {
        clearTarget();
      }
    }, 250);
  });
})();