(() => {
  $(document).ready(() => {
    const FIELD_CLIENTE = "NOME_CLIENTE"; // lupa do cliente (gatilho)
    const FIELD_LOOKUP = "AUX_CONTRATOS"; // lookup que retorna texto com ';'
    const FIELD_LISTA_OUT = "NOME_CONTRATO"; // lista a ser preenchida
    const LOOKUP_URL =
      "https://app-hom-ever.lecom.com.br/form-app/datastore-service/legacy/lookup";

    // --- estado para debounce e validação de corrida ---
    let debounceTimer = null;
    let lastRunId = 0; // incrementa a cada lookup agendado
    let activeRunId = 0; // id do lookup efetivamente disparado

    // ---------- utils ----------
    const splitSemicolon = (txt) =>
      String(txt || "")
        .split(";")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

    const flattenRowCells = (row) => {
      const cells = [];
      Object.keys(row || {}).forEach((k) => {
        const c = row[k];
        if (c && typeof c === "object" && "value" in c) {
          cells.push({
            databaseColumn: String(c.databaseColumn || ""),
            value: c.value,
          });
        }
      });
      return cells;
    };

    const pickContractsCell = (rows) => {
      const all = rows.flatMap(flattenRowCells);
      const pri = all.find(
        (c) =>
          /CONTRAT/i.test(c.databaseColumn) &&
          typeof c.value === "string" &&
          c.value.includes(";")
      );
      if (pri) return pri.value;
      const any = all.find(
        (c) => typeof c.value === "string" && c.value.includes(";")
      );
      if (any) return any.value;
      const text = all
        .filter((c) => typeof c.value === "string" && c.value.trim())
        .map((c) => String(c.value).trim());
      return text.join("; ");
    };

    const getLista = () => Form.fields(FIELD_LISTA_OUT);

    const clearList = () => {
      const lista = getLista();
      if (!lista) {
        console.error(`Campo ${FIELD_LISTA_OUT} não encontrado para limpar.`);
        return;
      }
      lista.clear().apply();
      console.log(`[${FIELD_LISTA_OUT}] lista limpa`);
    };

    const fillList = (items) => {
      const lista = getLista();
      if (!lista) {
        console.error(`Campo ${FIELD_LISTA_OUT} não encontrado.`);
        return;
      }
      const options = items.map((v) => ({ name: v, value: v }));
      // limpar imediatamente antes de preencher (defensive clear)
      lista.clear().apply();
      if (options.length) {
        lista.addOptions(options).apply();
        lista.value(options[0].value).apply();
      } else {
        lista.apply();
      }
      console.log(
        `[${FIELD_LISTA_OUT}] opções carregadas (${options.length})`,
        options
      );
    };

    // ---------- execução do lookup ----------
    const runLookupAndFill = (clienteValor, runId) => {
      // sempre começar limpando para não acumular opções de clientes anteriores
      clearList();

      if (!clienteValor) {
        console.warn("Cliente vazio — lookup ignorado após limpar a lista.");
        const aux = Form.fields(FIELD_LOOKUP);
        if (aux) aux.value("").apply();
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
            fieldName: FIELD_LOOKUP,
            data: { values: [{ id: FIELD_CLIENTE, value: clienteValor }] },
            page: 0,
            size: 100,
          }),
          success: ({ content }) => {
            // se outra consulta mais nova foi disparada, descartar esta resposta
            if (runId !== activeRunId) {
              console.log(
                `[DROP] resposta descartada (runId ${runId} < active ${activeRunId})`
              );
              return;
            }

            const rows =
              (content &&
                content.lookup &&
                content.lookup._embedded &&
                content.lookup._embedded.lookupValueRows) ||
              [];

            console.log(`[${FIELD_LOOKUP}] resultados:`, rows.length);

            // limpar novamente aqui, antes de preencher (defensive clear contra respostas cruzadas)
            clearList();

            if (!rows.length) return;

            const semicolonText = pickContractsCell(rows);
            const itens = splitSemicolon(semicolonText);
            fillList(itens);

            const aux = Form.fields(FIELD_LOOKUP);
            if (aux && itens.length) aux.value(itens[0]).apply();
          },
          error: (jqXHR, textStatus, errorThrown) => {
            if (runId !== activeRunId) return;
            console.error(
              "Erro no lookup de contratos:",
              errorThrown || textStatus,
              jqXHR
            );
          },
        });
      } catch (e) {
        console.error("Falha ao executar lookup:", e);
      }
    };

    // agenda um lookup único (debounce) para o valor atual do cliente
    const scheduleLookupFromCliente = () => {
      const cliente = Form.fields(FIELD_CLIENTE);
      const valor = String(cliente?.value() || "").trim();

      // cancela anteriores e agenda um novo
      if (debounceTimer) clearTimeout(debounceTimer);
      const runId = ++lastRunId;

      debounceTimer = setTimeout(() => {
        console.log(
          `[${FIELD_CLIENTE}] debounce → lookup (runId ${runId})`,
          valor
        );
        runLookupAndFill(valor, runId);
      }, 150);
    };

    // ---------- gatilhos no campo de cliente (lupa) ----------
    const cliente = Form.fields(FIELD_CLIENTE);
    if (!cliente) {
      console.error(`Campo ${FIELD_CLIENTE} não encontrado.`);
      return;
    }

    // condensar ambos eventos num único fluxo com debounce
    cliente.subscribe("SEARCHER_SELECT", () => {
      console.log(`[${FIELD_CLIENTE}] SEARCHER_SELECT`);
      scheduleLookupFromCliente();
    });

    cliente.subscribe("SET_FIELD_VALUE", () => {
      console.log(`[${FIELD_CLIENTE}] SET_FIELD_VALUE`);
      scheduleLookupFromCliente();
    });

    // valor inicial ao carregar
    setTimeout(() => {
      const inicial = String(cliente.value() || "").trim();
      if (inicial) {
        console.log(
          `[${FIELD_CLIENTE}] valor inicial detectado → debounce lookup`
        );
        scheduleLookupFromCliente();
      } else {
        clearList();
      }
    }, 250);
  });
})();

(() => {
  $(document).ready(() => {
    const LOG = '[RUN_LOOKUP_TIPO_CONTRATO_FIX2]';
    const FIELD_TRIGGER = "NOME_CONTRATO";
    const FIELD_LOOKUP  = "AUX_TIPO_CONTRATO"; // auxiliar (lupa)
    const FIELD_TARGET  = "TIPO_CONTRATO";     // destino real a preencher também
    const LOOKUP_URL    = "https://app-hom-ever.lecom.com.br/form-app/datastore-service/legacy/lookup";
    const AUTOPICK_FIRST = true;

    let debounceTimer = null;
    let lastRunId = 0;
    let activeRunId = 0;

    const fld = (id) => Form.fields(id);
    const safeVal = (id, fallback=null) => { try { return fld(id)?.value?.() ?? fallback; } catch { return fallback; } };
    const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

    const isListLike = (field) => !!(field && typeof field.addOptions === 'function' && typeof field.clear === 'function');
    const canSetValue = (field) => !!(field && typeof field.value === 'function');

    const flattenRowCells = (row) => {
      const cells = [];
      Object.keys(row || {}).forEach(k => {
        const c = row[k];
        if (c && typeof c === "object" && "value" in c) {
          cells.push({ col: String(c.databaseColumn || ""), val: c.value });
        }
      });
      return cells;
    };

    const pickLabel = (cells) => {
      const pri = cells.find(c => /TIPO|DESCR|DESC|NOME|NOM|TIT/i.test(c.col) && String(c.val || '').trim());
      if (pri) return String(pri.val).trim();
      const txts = cells.map(c => String(c.val ?? '').trim()).filter(Boolean);
      return txts.join(' - ') || null;
    };

    const pickId = (cells) => {
      const idCell = cells.find(c => /ID|COD|CODE|KEY/i.test(c.col) && (c.val !== null && c.val !== undefined && String(c.val).trim() !== ''));
      return idCell ? String(idCell.val).trim() : null;
    };

    const rowsToOptions = (rows) => {
      const opts = rows.map((row, idx) => {
        const cells = flattenRowCells(row);
        const name = pickLabel(cells) || `Item ${idx+1}`;
        const value = pickId(cells) || name;
        return { name, value };
      });
      const seen = new Set();
      return opts.filter(o => (seen.has(o.value) ? false : (seen.add(o.value), true)));
    };

    // aplica uma opção (id/label) em um campo, seja lista ou lookup/texto
    const applyOptionToField = (fieldId, options) => {
      const field = fld(fieldId);
      if (!field) { console.error(`${LOG} Campo ${fieldId} não encontrado.`); return; }
      if (!Array.isArray(options) || !options.length) { console.warn(`${LOG} Sem opções para ${fieldId}.`); return; }

      const first = options[0];

      if (isListLike(field)) {
        field.clear().apply();
        field.addOptions(options).apply();
        if (AUTOPICK_FIRST) field.value(first.value).apply();
        console.log(`${LOG} [${fieldId}] (lista) carregadas ${options.length}; selecionado=${AUTOPICK_FIRST ? first.value : 'nenhum'}.`);
        return;
      }

      if (canSetValue(field)) {
        try {
          field.value(first.value).apply();
          console.log(`${LOG} [${fieldId}] value() aplicado com '${first.value}'.`);
        } catch (e1) {
          try {
            field.value(first.name).apply();
            console.log(`${LOG} [${fieldId}] fallback: value() com label '${first.name}'.`);
          } catch (e2) {
            console.error(`${LOG} [${fieldId}] não foi possível aplicar value().`, e1, e2);
          }
        }
        return;
      }

      console.warn(`${LOG} [${fieldId}] não aceita addOptions/clear nem value().`);
    };

    const runAjaxAndApply = (triggerValue, runId) => {
      let ticket;
      try { ({ ticket } = Lecom.api.ProcessAPI.currentProcess().get()); }
      catch (e) { console.error(`${LOG} Ticket SSO indisponível:`, e); return; }

      activeRunId = runId;

      const payload = {
        processInstanceId: String(ProcessData.processInstanceId ?? ''),
        activityInstanceId: String(ProcessData.activityInstanceId ?? ''),
        cycle: String(ProcessData.cycle ?? ''),
        fieldName: FIELD_LOOKUP,
        data: {
          values: [
            { id: "NOME_SOLICITANTE",       value: safeVal("NOME_SOLICITANTE", "Administrador") },
            { id: "NOME_CLIENTE",           value: safeVal("NOME_CLIENTE", triggerValue) },
            { id: "NOME_CONTRATO",          value: triggerValue },
            { id: "AUX_CONTRATOS",          value: safeVal("AUX_CONTRATOS", triggerValue) },
            { id: "DATA_COMUNICACAO",       value: safeVal("DATA_COMUNICACAO", null) },
            { id: "QTD_EPIS",               value: safeVal("QTD_EPIS", null) },
            { id: "COD_TAREFA_AUTOMATICA",  value: safeVal("COD_TAREFA_AUTOMATICA", "9") },
            { id: "COD_LIDER",              value: safeVal("COD_LIDER", "1") },
            { id: "COD_USER_FUCIONARIO",    value: safeVal("COD_USER_FUCIONARIO", "1") },
            { id: "COD_SOLICITANTE",        value: safeVal("COD_SOLICITANTE", "24") },
          ]
        },
        page: 0,
        size: 20
      };

      console.log(`${LOG} [FALLBACK] POST → ${LOOKUP_URL}`, { payload });

      const t0 = now();

      $.ajax({
        url: LOOKUP_URL,
        type: "POST",
        async: true,
        headers: {
          "Content-Type": "application/json;charset=UTF-8",
          "ticket-sso": ticket,
          language: "pt_BR",
        },
        data: JSON.stringify(payload),
        success: (resp, textStatus, jqXHR) => {
          const dt = (now() - t0).toFixed(1);
          if (runId !== activeRunId) { console.log(`${LOG} [DROP] resposta (runId ${runId} < active ${activeRunId}) em ${dt}ms`); return; }

          console.log(`${LOG} [FALLBACK] HTTP ${jqXHR?.status} em ${dt}ms. Resp:`, resp);
          const rows = resp?.content?.lookup?._embedded?.lookupValueRows || [];
          console.log(`${LOG} [FALLBACK] lookupValueRows: ${rows.length}`);
          if (!rows.length) return;

          // transforma rows em opções (id/label) e aplica em AMBOS os campos
          const options = rowsToOptions(rows);
          applyOptionToField(FIELD_LOOKUP, options);
          applyOptionToField(FIELD_TARGET, options);
        },
        error: (jqXHR, textStatus, errorThrown) => {
          if (runId !== activeRunId) return;
          console.error(`${LOG} [FALLBACK] erro`, { status: jqXHR?.status, textStatus, error: errorThrown, responseText: jqXHR?.responseText });
        }
      });
    };

    const tryNativeAction = () => {
      // se um dia a ação da lupa ficar exposta, podemos usar
      const field = fld(FIELD_LOOKUP);
      if (!field) { console.error(`${LOG} Campo ${FIELD_LOOKUP} não encontrado para ação nativa.`); return false; }
      let actions = [];
      try { actions = field.actions?.() || []; } catch {}
      console.log(`${LOG} Ações disponíveis em ${FIELD_LOOKUP}:`, actions);
      const actId = `${FIELD_LOOKUP}_lookup`;
      if (!Array.isArray(actions) || !actions.includes(actId)) return false;
      try { field.actions(actId).execute().apply(); console.log(`${LOG} Ação nativa ${actId} executada.`); return true; }
      catch (e) { console.error(`${LOG} Falha ao executar ${actId}:`, e); return false; }
    };

    const scheduleRun = () => {
      const trigger = fld(FIELD_TRIGGER);
      if (!trigger) { console.error(`${LOG} Campo gatilho ${FIELD_TRIGGER} não encontrado.`); return; }
      const valor = String(trigger.value() || "").trim();

      if (debounceTimer) clearTimeout(debounceTimer);
      const runId = ++lastRunId;

      debounceTimer = setTimeout(() => {
        console.log(`${LOG} [${FIELD_TRIGGER}] debounce → lookup (runId ${runId}) | valor=`, valor);
        if (!valor) { console.warn(`${LOG} [${FIELD_TRIGGER}] vazio — não executa`); return; }
        const ok = tryNativeAction();
        if (!ok) runAjaxAndApply(valor, runId);
      }, 150);
    };

    const trigger = fld(FIELD_TRIGGER);
    if (!trigger) { console.error(`${LOG} Campo ${FIELD_TRIGGER} não encontrado (inicial).`); return; }
    trigger.subscribe("SEARCHER_SELECT", () => { console.log(`${LOG} [${FIELD_TRIGGER}] SEARCHER_SELECT`); scheduleRun(); });
    trigger.subscribe("SET_FIELD_VALUE",  () => { console.log(`${LOG} [${FIELD_TRIGGER}] SET_FIELD_VALUE`);  scheduleRun(); });
    trigger.subscribe("CHANGE",           () => { console.log(`${LOG} [${FIELD_TRIGGER}] CHANGE`);           scheduleRun(); });

    setTimeout(() => {
      const inicial = String(trigger.value() || "").trim();
      console.log(`${LOG} Valor inicial de ${FIELD_TRIGGER}:`, inicial);
      if (inicial) { console.log(`${LOG} Valor inicial detectado → debounce lookup`); scheduleRun(); }
      else { console.log(`${LOG} Sem valor inicial → aguardando eventos do gatilho.`); }
    }, 250);
  });
})();

