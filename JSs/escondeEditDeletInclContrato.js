(() => {
  $(document).ready(() => {
    setTimeout(() => {
      const LOG = "[CC_HIDE_ACTIONS_BY_FLAG_V3]";

      const GRID_API_ID = "CENTRO_CUSTO";
      const FIELD_FLAG = "FLAG_EDICAO"; // coluna "Caso precise editar" (onde aparece 1)

      // Assinatura da tabela (headers)
      const HEADER_MARKERS = [
        "Tipo de centro de custo",
        "Número do centro de custo",
        "Descrição do centro de custo",
        "Ações",
      ];

      console.log(`${LOG} Init`);

      // =========================
      // DOM helpers
      // =========================
      function norm(s) {
        return String(s || "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase();
      }

      function tableHasHeaders(table) {
        const ths = Array.from(table.querySelectorAll("thead th"));
        if (!ths.length) return false;

        const headerText = norm(ths.map((th) => th.textContent).join(" | "));
        return HEADER_MARKERS.every((m) => headerText.indexOf(norm(m)) >= 0);
      }

      function findGridTableByHeaders() {
        const tables = Array.from(document.querySelectorAll("table"));
        for (const t of tables) {
          if (tableHasHeaders(t)) return t;
        }
        return null;
      }

      function getActionButtonsFromRow(tr) {
        const tds = tr.querySelectorAll("td");
        const lastTd = tds && tds.length ? tds[tds.length - 1] : null;
        const scope = lastTd || tr;

        const clickables = Array.from(scope.querySelectorAll("a, button"));

        // Marca por ícones Material
        Array.from(scope.querySelectorAll("i, span")).forEach((icon) => {
          const txt = norm(icon.textContent);
          const btn = icon.closest("a,button");
          if (!btn) return;

          if (txt == "create" || txt == "edit") btn.__isEdit = true;
          if (txt == "delete" || txt == "delete_forever") btn.__isDelete = true;
        });

        const editBtn =
          clickables.find((el) => el.__isEdit) ||
          clickables.find((el) => {
            const t = norm(el.getAttribute("title"));
            const a = norm(el.getAttribute("aria-label"));
            const tx = norm(el.textContent);
            return (
              t.indexOf("editar") >= 0 ||
              a.indexOf("editar") >= 0 ||
              tx.indexOf("edit") >= 0
            );
          }) ||
          null;

        const delBtn =
          clickables.find((el) => el.__isDelete) ||
          clickables.find((el) => {
            const t = norm(el.getAttribute("title"));
            const a = norm(el.getAttribute("aria-label"));
            const tx = norm(el.textContent);
            return (
              t.indexOf("excluir") >= 0 ||
              t.indexOf("delet") >= 0 ||
              a.indexOf("excluir") >= 0 ||
              a.indexOf("delet") >= 0 ||
              tx.indexOf("delete") >= 0 ||
              tx.indexOf("trash") >= 0
            );
          }) ||
          null;

        return { editBtn, delBtn };
      }

      // =========================
      // Regra
      // =========================
      function applyRule() {
        const grid = Form.grids(GRID_API_ID);
        if (!grid) {
          console.warn(`${LOG} Grid API ${GRID_API_ID} não encontrada`);
          return { ok: false, reason: "no-grid-api" };
        }

        const dataRows = grid.dataRows() || [];
        if (!dataRows.length) {
          console.log(`${LOG} Grid sem linhas (dataRows=0)`);
          return { ok: true, reason: "empty" };
        }

        const table = findGridTableByHeaders();
        if (!table) {
          console.warn(
            `${LOG} Tabela da grid não encontrada pelos headers ainda`,
          );
          return { ok: false, reason: "no-table" };
        }

        const tbody = table.querySelector("tbody");
        if (!tbody) {
          console.warn(`${LOG} Tabela encontrada, mas sem tbody ainda`);
          return { ok: false, reason: "no-tbody" };
        }

        const trs = Array.from(tbody.querySelectorAll("tr"));
        if (!trs.length) {
          console.warn(`${LOG} tbody encontrado, mas sem tr ainda`);
          return { ok: false, reason: "no-tr" };
        }

        console.log(
          `${LOG} Encontrado: dataRows=${dataRows.length} | trs=${trs.length}`,
        );

        const max = Math.min(dataRows.length, trs.length);

        for (let i = 0; i < max; i++) {
          const row = dataRows[i] || {};
          const tr = trs[i];

          const flag = row[FIELD_FLAG];

          const { editBtn, delBtn } = getActionButtonsFromRow(tr);

          console.log(
            `${LOG} Linha ${i} | ${FIELD_FLAG}=${flag} | edit=${!!editBtn} | del=${!!delBtn}`,
          );

          if (flag == "1") {
            if (editBtn) editBtn.style.display = "none";
            if (delBtn) delBtn.style.display = "none";
          } else {
            if (editBtn) editBtn.style.display = "";
            if (delBtn) delBtn.style.display = "";
          }
        }

        return { ok: true, reason: "applied" };
      }

      // =========================
      // Boot com tentativas (somente no load)
      // =========================
      let tries = 0;
      const MAX_TRIES = 40; // ~40 * 150ms = 6s

      const timer = setInterval(() => {
        tries++;

        const res = applyRule();

        if (res.ok) {
          console.log(`${LOG} OK (${res.reason}) | tries=${tries}`);
          clearInterval(timer);
          return;
        }

        if (tries >= MAX_TRIES) {
          console.warn(
            `${LOG} Desistindo após ${tries} tentativas | lastReason=${res.reason}`,
          );
          clearInterval(timer);
        }
      }, 150);
    }, 300);
  });
})();
