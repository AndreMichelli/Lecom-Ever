(() => {
  $(document).ready(() => {
    const LOG = "[CALC_ULTIMO_DIA]";

    const campoMotivo = Form.fields("MOTIVO_DESLIGAMENTO");
    const campoDataComunicacao = Form.fields("DATA_COMUNICACAO");
    const campoUltimoDia = Form.fields("DATA_ULTIMO_DIA");

    if (!campoMotivo || !campoDataComunicacao || !campoUltimoDia) {
      console.error(LOG, "Campos obrigatórios não encontrados.");
      return;
    }

    let ultimoValorGerado = null; // 🔒 evita loop

    // -------------------------
    // Helpers
    // -------------------------
    const parseDate = (str) => {
      if (!str) return null;
      const p = str.split("/");
      if (p.length !== 3) return null;

      const d = new Date(+p[2], +p[1] - 1, +p[0]);
      d.setHours(0, 0, 0, 0); // 🔥 evita bug de timezone
      return d;
    };

    const formatDate = (d) => {
      return (
        String(d.getDate()).padStart(2, "0") +
        "/" +
        String(d.getMonth() + 1).padStart(2, "0") +
        "/" +
        d.getFullYear()
      );
    };

    const normalizarTexto = (txt) => {
      return String(txt || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
    };

    // -------------------------
    // Regra principal
    // -------------------------
    const atualizarUltimoDia = () => {
      try {
        const motivoRaw = campoMotivo.value();
        const motivo = normalizarTexto(motivoRaw);
        const dataComStr = campoDataComunicacao.value();

        if (!motivo || !dataComStr) return;

        // 🚫 Regra especial — NÃO preenche
        if (motivo.includes("motivado pelo funcionario") && motivo.includes("cumprido")) {
          if (campoUltimoDia.value()) {
            campoUltimoDia.value("").apply();
            ultimoValorGerado = null;
          }
          console.log(LOG, "Motivo especial → DATA_ULTIMO_DIA limpa.");
          return;
        }

        const dataBase = parseDate(dataComStr);
        if (!dataBase) {
          console.warn(LOG, "DATA_COMUNICACAO inválida:", dataComStr);
          return;
        }

        let novaDataObj = new Date(dataBase);

        // 🔥 REGRA PRINCIPAL
        if (motivo.includes("cumprido")) {
          novaDataObj.setDate(novaDataObj.getDate() + 30);
        }

        const novaData = formatDate(novaDataObj);

        // 🔒 Evita loop infinito
        if (novaData === ultimoValorGerado) return;

        ultimoValorGerado = novaData;
        campoUltimoDia.value(novaData).apply();

        console.log(LOG, "Atualizado:", novaData);
      } catch (e) {
        console.error(LOG, "Erro no cálculo:", e);
      }
    };

    // -------------------------
    // Eventos
    // -------------------------
    [campoMotivo, campoDataComunicacao].forEach((campo) => {
      campo.subscribe("CHANGE", atualizarUltimoDia);
      campo.subscribe("SET_FIELD_VALUE", atualizarUltimoDia);
      campo.subscribe("SEARCHER_SELECT", atualizarUltimoDia);
      campo.subscribe("BLUR", atualizarUltimoDia);
    });

    // Execução inicial
    setTimeout(atualizarUltimoDia, 300);

    console.log(LOG, "Inicializado com DATA_COMUNICACAO como base.");
  });
})();