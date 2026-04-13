(() => {
  const LOG = "[GEN_LOOKUP_DADOS_FUNC_DESL]";

  function runLookupGeneric(opts) {
    const {
      url,
      lookupField,
      paramField,
      paramIds = [paramField],
      targetFields = [],
      runOnLoad = true,
      enableWatchdog = true,
      dataStartIndex = 1,
      fillLookupField = false,
    } = opts || {};

    const trigger = Form.fields(paramField);
    if (!trigger)
      return console.error(
        `${LOG} Campo parâmetro '${paramField}' não encontrado`,
      );

    const setValue = (fieldId, value) => {
      const f = Form.fields(fieldId);
      if (!f)
        return console.warn(`${LOG} Campo alvo '${fieldId}' não encontrado`);

      const mask = f.get && f.get("mask");
      if (mask) f.removeMask();

      f.value(value == null ? "" : String(value)).apply();

      if (mask) f.mask(mask).apply();
      console.log(`${LOG} ${fieldId} <-`, value == null ? "" : String(value));
    };

    const getCol = (row, i) => {
      const c = row && row[String(i)];
      return c ? String(c.value ?? "").trim() : "";
    };

    const fire = (paramValue) => {
      if (!paramValue) {
        console.warn(`${LOG} '${paramField}' vazio -> limpando alvos`);
        targetFields.forEach((fid) => setValue(fid, ""));
        return;
      }

      let ticket = "";
      try {
        ticket = Lecom.api.ProcessAPI.currentProcess().get().ticket;
      } catch (e) {
        console.error(`${LOG} Falha ao obter contexto`, e);
        return;
      }

      const payload = {
        processInstanceId: ProcessData.processInstanceId,
        activityInstanceId: ProcessData.activityInstanceId,
        cycle: ProcessData.cycle,
        fieldName: lookupField,
        data: {
          values: (Array.isArray(paramIds) ? paramIds : [paramIds]).map(
            (id) => ({
              id,
              value: paramValue,
            }),
          ),
        },
        page: 0,
        size: 100,
      };

      console.log(`${LOG} Lookup '${lookupField}' com`, {
        paramField,
        paramValue,
        payload,
      });

      $.ajax({
        url,
        type: "POST",
        async: true,
        headers: {
          "Content-Type": "application/json;charset=UTF-8",
          "ticket-sso": ticket,
          language: "pt_BR",
        },
        data: JSON.stringify(payload),

        success: ({ content }) => {
          const rows = content?.lookup?._embedded?.lookupValueRows || [];
          console.log(`${LOG} ${rows.length} resultado(s)`);

          if (!rows.length) {
            targetFields.forEach((fid) => setValue(fid, ""));
            return;
          }

          const row = rows[0];

          // Preencher colunas normais
          targetFields.forEach((fid, idx) => {
            let v = getCol(row, dataStartIndex + idx);

            // 🔥 TRATAMENTO DE DATA (AQUI É O PONTO)
            if (fid === "DATA_ADMISSAO_FUNC" && v) {
              if (v.includes("/")) {
                const [dia, mes, ano] = v.split("/");
                v = `${ano}-${mes}-${dia}`; // formato ISO
              }
            }

            setValue(fid, v);
          });

          // ==============================
          // TRATAR CONCAT (CNPJ|ENDEREÇO|NOME)
          // ==============================
          const concatValue = getCol(row, dataStartIndex + 8);
          console.log(`${LOG} concatValue =`, concatValue);

          if (concatValue && concatValue.includes("|")) {
            const partes = concatValue.split("|");

            const cnpj = partes[0] ? partes[0].trim() : "";
            const endereco = partes[1] ? partes[1].trim() : "";
            const nome = partes[2] ? partes[2].trim() : "";
            const rg = partes[2] ? partes[3].trim() : "";

            setValue("CNPJ_CLIENTE", cnpj);
            setValue("END_CLIENTE", endereco);
            setValue("RAZAO_SOC_FILIAL", nome); // <-- preenchendo corretamente
            setValue("RG_FUNC", rg); // <-- preenchendo corretamente
          } else {
            setValue("CNPJ_CLIENTE", "");
            setValue("END_CLIENTE", "");
            setValue("RAZAO_SOC_FILIAL", "");
          }

          Form.apply().then(() => {
            const check = targetFields.reduce((acc, fid) => {
              acc[fid] = Form.fields(fid)?.value?.() || "";
              return acc;
            }, {});
            console.log(`${LOG} Após apply:`, check);
          });
        },

        error: (jqXHR, textStatus, errorThrown) => {
          console.error(
            `${LOG} Erro no lookup '${lookupField}':`,
            errorThrown || textStatus,
            jqXHR,
          );
        },
      });
    };

    const recheck = () => {
      const val = String(trigger.value?.() || "").trim();
      console.log(`${LOG} '${paramField}' atualizado para:`, val);
      fire(val);
    };

    if (runOnLoad) {
      const initial = String(trigger.value?.() || "").trim();
      if (initial) recheck();
    }

    trigger.subscribe("CHANGE", recheck);
    trigger.subscribe("SET_FIELD_VALUE", recheck);
    trigger.subscribe("SEARCHER_SELECT", recheck);

    if (enableWatchdog) {
      let last = String(trigger.value?.() || "").trim();
      const t0 = Date.now();
      const iv = setInterval(() => {
        const now = String(trigger.value?.() || "").trim();
        if (now !== last) {
          last = now;
          recheck();
        }
        if (Date.now() - t0 > 2000) clearInterval(iv);
      }, 150);
    }
  }

  // ===== Configuração do Lookup =====
  $(document).ready(() => {
    runLookupGeneric({
      url: "https://app-ever.lecom.com.br/form-app/datastore-service/legacy/lookup",
      lookupField: "AUX_BUSCA_BANCO",
      paramField: "COD_FUNCIONARIO",
      paramIds: "COD_FUNCIONARIO",
      targetFields: [
        // RAZAO_SOC_FILIAL foi removido daqui!
        "COD_REGISTRO_FOLHA_PAG",
        "FILIAL_FUNC",
        "CLIENTE_FUNC",
        "CONTRATO_FUNC",
        "TIPO_CONTRATO",
        "ID_VAGA",
        "DATA_ADMISSAO_FUNC",
        "CPF_FUNC",
        "CNPJ_END_AUX",
      ],
      dataStartIndex: 1,
      runOnLoad: true,
      enableWatchdog: true,
    });
  });
})();
