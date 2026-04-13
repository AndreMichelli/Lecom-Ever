(() => {
  $(document).ready(() => {
    setTimeout(() => {
      const LOG = "[LOOKUP_AUX_PREENCHE_GRID_TO_CC_V1]";
      // =========================
      // CABECALHO PADRAO (ProcessData)
      // =========================
      const ciclo       = ProcessData.cycle;
      const etapaId     = ProcessData.activityInstanceId;
      const etapaNome   = ProcessData.activityTitle;
      const processoId  = ProcessData.processInstanceId;
      const statusEtapa = ProcessData.status;     // 'P' = etapa finalizada
      const processId   = ProcessData.processId;  // ID do processo
      console.log(
        `${LOG} Init | Processo=${processoId} | processId=${processId} | Ciclo=${ciclo} | Etapa=${etapaNome} (${etapaId}) | Status=${statusEtapa}`
      );
      // =========================
      // CONFIG
      // =========================
      const LOOKUP_FIELD = "AUX_PREENCHE_GRID";
      const GRID_ID = "CENTRO_CUSTO";
      // Campos que vão no payload -> data.values (conforme seu exemplo)
      const PAYLOAD_FIELDS = [
        "TIPO_PROCESSO",
        "NOME_EMPRESA",
        "BRANCH_ID_LECOM",
        "CNPJ_FILIAL",
        "CODIGO_FILIAL",
        "ENDERECO_FILIAL",
        "ID_VAGA",
        "NOME_CLIENTE",
        "NOME_PROJETO",
        "CNPJ_CLIENTE",
        "RAZAO_SOCIAL_CLIENTE",
        "IE_CLIENTE",
        "IM_CLIENTE",
        "NUMERO_PROJETO",
        "TIPO_PROJETO",
        "FLAG_EDICAO",
        "ULTIMO_ID_VAGA",
        "QUANT_VAGAS",
        "QTD_HORAS_MENSAIS",
        "QTD_HORAS_SEMANA",
        "AJUDA_CUSTO",
        "VALE_COMBUSTIVEL",
        "SALARIO",
        "REMUN_VARIAVEL",
        "VALE_REFEICAO",
        "CESTA_BASICA",
        "PROPOSTA_COMERCIAL",
        "PLANILHA_COMERCIAL",
        "ROTEIRO"
      ];
      let running = false; // trava para evitar corridas/loops
      // =========================
      // HELPERS
      // =========================
      function safeFieldValue(id) {
        try {
          const f = Form.fields(id);
          if (!f) return null;
          const v = f.value();
          return (v === undefined ? null : v);
        } catch (e) {
          return null;
        }
      }
      function getCookie(name) {
        const m = document.cookie.match(new RegExp("(^|;\\s*)" + name + "=([^;]*)"));
        return m ? m[2] : null;
      }
      function getTicketSSO() {
        // No header real aparece "ticket-sso". Vamos tentar tirar do cookie LecomSSOTicket
        // (às vezes já vem como GUID, às vezes URL-encoded)
        const raw = getCookie("LecomSSOTicket");
        if (!raw) return null;
        try {
          return decodeURIComponent(raw);
        } catch (e) {
          return raw;
        }
      }
      function buildLookupPayload() {
        const values = PAYLOAD_FIELDS.map((id) => {
          return { id: id, value: safeFieldValue(id) };
        });
        const payload = {
          processInstanceId: String(processoId),
          activityInstanceId: String(etapaId),
          cycle: String(ciclo),
          fieldName: LOOKUP_FIELD,
          page: 0,
          size: 20,
          data: { values: values }
        };
        console.log(`${LOG} Payload montado`, payload);
        return payload;
      }
      function parseLookupString(str) {
        // str exemplo:
        // "CLT;87.01.001;Mococa Equipe CLT;1|CLT;87.01.002;...;1|..."
        if (!str || typeof str !== "string") return [];
        const linhas = str.split("|").map((s) => s.trim()).filter((s) => s !== "");
        const rows = [];
        linhas.forEach((linha, idx) => {
          const cols = linha.split(";").map((s) => s.trim());
          if (cols.length < 3) {
            console.warn(`${LOG} Linha ${idx} ignorada (poucas colunas)`, linha);
            return;
          }
          rows.push({
            TIPO_CC: cols[0] || null,
            NUM_CC: cols[1] || null,
            DESCRICAO_CC: cols[2] || null,
            FLAG_EDICAO: (cols[3] !== undefined && cols[3] !== "" ? cols[3] : null)
          });
        });
        return rows;
      }
      function clearGrid(gridAPI) {
        const existing = gridAPI.dataRows();
        if (!existing || !existing.length) return 0;
        existing.forEach((r) => {
          try {
            gridAPI.removeDataRow(r.id);
          } catch (e) {
            console.warn(`${LOG} removeDataRow falhou`, r, e);
          }
        });
        return existing.length;
      }
      function fillGrid(rows) {
        const grid = Form.grids(GRID_ID);
        if (!grid) {
          console.error(`${LOG} Grid ${GRID_ID} não encontrada.`);
          return;
        }
        const removed = clearGrid(grid);
        console.log(`${LOG} Grid limpa: removidas ${removed} linhas`);
        rows.forEach((r, i) => {
          // Inserção conforme sua sequência
          grid.insertDataRow({
            TIPO_CC: r.TIPO_CC,
            NUM_CC: r.NUM_CC,
            DESCRICAO_CC: r.DESCRICAO_CC,
            FLAG_EDICAO: r.FLAG_EDICAO
          });
          console.log(`${LOG} insertDataRow[${i}]`, r);
        });
        Form.apply();
        console.log(`${LOG} Grid ${GRID_ID} preenchida com ${rows.length} linhas`);
      }
      async function doLookupAndFill() {
        if (running) {
          console.log(`${LOG} Ignorado: já existe execução em andamento`);
          return;
        }
        running = true;
        try {
          const payload = buildLookupPayload();
          const ticket = getTicketSSO();
          const headers = {
            "Content-Type": "application/json;charset=UTF-8",
            "Accept": "application/json;charset=UTF-8, application/json;q=0.8, text/plain;q=0.5, */*;q=0.2",
            "language": "pt_BR"
          };
          if (ticket) {
            headers["ticket-sso"] = ticket;
            console.log(`${LOG} ticket-sso encontrado no cookie`);
          } else {
            console.warn(`${LOG} ticket-sso NÃO encontrado no cookie (pode ainda funcionar por sessão)`);
          }
          console.log(`${LOG} POST /form-app/datastore-service/legacy/lookup ...`);
          const resp = await fetch("/form-app/datastore-service/legacy/lookup", {
            method: "POST",
            credentials: "include",
            headers: headers,
            body: JSON.stringify(payload)
          });
          console.log(`${LOG} Response status=${resp.status}`);
          if (!resp.ok) {
            const txt = await resp.text().catch(() => "");
            console.error(`${LOG} Lookup falhou`, txt);
            return;
          }
          const json = await resp.json();
          console.log(`${LOG} Response JSON`, json);
          const lookupRows =
            json &&
            json.content &&
            json.content.lookup &&
            json.content.lookup._embedded &&
            json.content.lookup._embedded.lookupValueRows;
          if (!lookupRows || !lookupRows.length) {
            console.warn(`${LOG} Sem lookupValueRows na resposta`);
            fillGrid([]); // limpa a grid
            return;
          }
          // Pelo seu exemplo, vem em lookupValueRows[0]["1"].value
          const first = lookupRows[0];
          const valueStr = first && first["1"] && first["1"].value;
          console.log(`${LOG} valueStr extraída`, valueStr);
          const rows = parseLookupString(valueStr);
          console.log(`${LOG} Parsed rows (${rows.length})`, rows);
          fillGrid(rows);
        } catch (e) {
          console.error(`${LOG} Erro inesperado`, e);
        } finally {
          running = false;
        }
      }
      // =========================
      // DISPARADORES
      // =========================
      function attachTriggers() {
        let field;
        try {
          field = Form.fields(LOOKUP_FIELD);
        } catch (e) {
          field = null;
        }
        if (!field) {
          console.warn(`${LOG} Campo ${LOOKUP_FIELD} não encontrado nesta etapa. Só vai rodar no load inicial.`);
          return;
        }
        // CHANGE (digitação/alteração manual)
        field.subscribe("CHANGE", () => {
          console.log(`${LOG} Trigger CHANGE em ${LOOKUP_FIELD}`);
          setTimeout(doLookupAndFill, 50);
        });
        // SET_FIELD_VALUE (quando o valor muda via APIJS)
        field.subscribe("SET_FIELD_VALUE", () => {
          console.log(`${LOG} Trigger SET_FIELD_VALUE em ${LOOKUP_FIELD}`);
          setTimeout(doLookupAndFill, 50);
        });
        console.log(`${LOG} Triggers anexados em ${LOOKUP_FIELD}`);
      }
      attachTriggers();
      // Roda uma vez ao abrir
      console.log(`${LOG} Execução inicial (on load)`);
      doLookupAndFill();
    }, 300);
  });
})();