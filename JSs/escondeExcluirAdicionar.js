(() => {

  // ESCONDE OS BOTÕES DE EXCLUIR E DE ADICIONAR NA GRID
  const LOG = "[CANDIDATO_GRID_UI_V2]";
  const GRID_ID = "CANDIDATO";

  // Cabeçalho padrão
  const ciclo = ProcessData.cycle;
  const etapaId = ProcessData.activityInstanceId;
  const etapaNome = ProcessData.activityTitle;
  const processoId = ProcessData.processInstanceId;
  const status = ProcessData.approvalStatus;

  console.log(
    `${LOG} Init | Ciclo=${ciclo} | Etapa=${etapaNome} (${etapaId}) | Processo=${processoId} | Status=${status}`
  );

  const gridAPI = Form.grids(GRID_ID);
  if (!gridAPI) {
    console.warn(LOG, "Grid CANDIDATO não encontrada via APIJS.");
    return;
  }

  // Campos do editor da grid
  const FIELD_IDS = [
    "NOME_CANDIDATO",
    "SEXO_CANDIDATO",
    "PARECER_CANDIDATO",
    "PARECER_RH",
    "CURRICULO",
    "CEL_CANDIDAT",
    "E_MAIL_CANDIDAT",
    "DATA_ENTREVISTA",
    "HORA_INICIO_ENTREVISTA",
    "LINK_ENTREVISTA",
    "CICLO",
  ];

  // ---------- 1) Remover DELETE pela API ----------
  const hideDeleteButtonsAPI = () => {
    try {
      gridAPI
        .updatePropsRows(null, {
          visibleRow: true,
          visibleEdit: true,
          visibleDelete: false,
        })
        .apply();
      // console.log(LOG, "Delete da grid ocultado para todas as linhas (API).");
    } catch (e) {
      console.error(LOG, "Erro ao aplicar updatePropsRows:", e);
    }
  };

  // ---------- 2) Helpers de DOM ----------
  const getWrapper = () => {
    // Wrapper principal da grid no HTML
    // <div class="col m12 input-grid" id="input__CANDIDATO">
    return $("#input__" + GRID_ID);
  };

  const hideEditorDOM = () => {
    const $wrapper = getWrapper();
    if (!$wrapper.length) {
      // Evita flood de log
      return;
    }

    // Esconde todos os campos do editor (os divs input__CAMPO)
    FIELD_IDS.forEach((id) => {
      $wrapper.find("#input__" + id).hide();
    });

    // Esconde container de importação (ícone de pasta), se quiser travar isso também
    $wrapper.find(".container-import-multiple-grid").hide();

    // Esconde botões de submit/cancelar da grid
    $wrapper.find(".submit-button-grid").closest(".form__button-group").hide();
    $wrapper.find(".cancel-button-grid").closest(".form__button-group").hide();

    // console.log(LOG, "Editor da grid ocultado (DOM).");
  };

  const showEditorDOM = () => {
    const $wrapper = getWrapper();
    if (!$wrapper.length) {
      console.warn(
        LOG,
        "Wrapper input__CANDIDATO não encontrado para showEditorDOM."
      );
      return;
    }

    FIELD_IDS.forEach((id) => {
      $wrapper.find("#input__" + id).show();
    });

    // Mostra os botões do editor (a tabela sempre fica visível)
    $wrapper.find(".submit-button-grid").closest(".form__button-group").show();
    $wrapper.find(".cancel-button-grid").closest(".form__button-group").show();

    console.log(LOG, "Editor da grid exibido (DOM).");
  };

  // ---------- 3) Eventos da GRID ----------
  gridAPI.subscribe("GRID_EDIT", (gridId, rowIndex) => {
    try {
      console.log(LOG, "GRID_EDIT disparado. Linha =", rowIndex);
      showEditorDOM();
    } catch (e) {
      console.error(LOG, "Erro no handler de GRID_EDIT:", e);
    }
  });

  gridAPI.subscribe("GRID_EDIT_SUBMIT", (gridId, rowIndex) => {
    try {
      console.log(LOG, "GRID_EDIT_SUBMIT disparado. Linha =", rowIndex);
      hideEditorDOM();
      hideDeleteButtonsAPI();
    } catch (e) {
      console.error(LOG, "Erro no handler de GRID_EDIT_SUBMIT:", e);
    }
  });

  gridAPI.subscribe("GRID_RESET", (gridId, rowIndex) => {
    try {
      console.log(LOG, "GRID_RESET disparado. Linha =", rowIndex);
      hideEditorDOM();
      hideDeleteButtonsAPI();
    } catch (e) {
      console.error(LOG, "Erro no handler de GRID_RESET:", e);
    }
  });

  gridAPI.subscribe("GRID_DATA_LOAD_SUCCESS", () => {
    console.log(LOG, "GRID_DATA_LOAD_SUCCESS disparado.");
    hideDeleteButtonsAPI();
    hideEditorDOM();
  });

  gridAPI.subscribe("GRID_SUBMIT", () => {
    console.log(LOG, "GRID_SUBMIT disparado.");
    hideDeleteButtonsAPI();
    hideEditorDOM();
  });

  gridAPI.subscribe("GRID_DESTROY", () => {
    console.log(LOG, "GRID_DESTROY disparado.");
    hideDeleteButtonsAPI();
    hideEditorDOM();
  });

  // ---------- 4) Inicialização com retry (sem loop eterno) ----------
  const tryInitDOM = (tentativa = 1) => {
    const $wrapper = getWrapper();

    if ($wrapper.length) {
      console.log(
        LOG,
        "Wrapper input__CANDIDATO encontrado na tentativa",
        tentativa
      );
      hideDeleteButtonsAPI();
      hideEditorDOM();
      return;
    }

    if (tentativa > 20) {
      console.warn(
        LOG,
        "Não encontrou input__CANDIDATO após várias tentativas. Abortando init DOM."
      );
      return;
    }

    console.log(
      LOG,
      "Wrapper input__CANDIDATO ainda não disponível, tentando novamente...",
      tentativa
    );
    setTimeout(() => tryInitDOM(tentativa + 1), 250);
  };

  $(document).ready(() => {
    console.log(LOG, "document.ready");
    hideDeleteButtonsAPI(); // já tira todas as lixeiras
    tryInitDOM(); // esconde editor assim que o wrapper aparecer
  });
})();
