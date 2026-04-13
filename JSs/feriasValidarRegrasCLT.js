// V7 - COMPLETO E ESTÁVEL
$(document).ready(function () {

  const periodosConfig = [
    { inicio: "#PERIODO_1_INICIO", dias: "#PERIODO_1_DIAS", fim: "#PERIODO_1_FIM" },
    { inicio: "#PERIODO_2_INICIO", dias: "#PERIODO_2_DIAS", fim: "#PERIODO_2_FIM" },
    { inicio: "#PERIODO_3_INICIO", dias: "#PERIODO_3_DIAS", fim: "#PERIODO_3_FIM" },
  ];

  const optFracionar = 'input[name="OPT_FRACIONAR"]';
  const optAbono = 'input[name="OPT_ABONO"]';
  const diasAbonoInput = "#DIAS_ABONO";
  const qtdDiasFeriasDisplay = "#QTD_DIAS_FERIAS_LABEL";

  const TOTAL_DIAS_DIREITO = 30;
  const diasDaSemanaDesabilitados = [1, 6, 7];

  // =========================
  // HELPERS
  // =========================

  function parseDate(str) {
    if (!str) return null;
    const [d, m, y] = str.split("/");
    return new Date(y, m - 1, d);
  }

  function formatDate(d) {
    return (
      String(d.getDate()).padStart(2, "0") + "/" +
      String(d.getMonth() + 1).padStart(2, "0") + "/" +
      d.getFullYear()
    );
  }

  function isDateDisabled(date) {
    return diasDaSemanaDesabilitados.includes(date.getDay() + 1);
  }

  function calculateEndDate(startDate, days) {
    let d = new Date(startDate);
    d.setDate(d.getDate() + days - 1);

    while (isDateDisabled(d)) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }

  function atualizarCampoSistema(selector, valor) {
    $(selector).val(valor);
    try {
      Form.fields(selector.replace("#", "")).value(valor).apply();
    } catch {}
  }

  function toPickerFormat(date) {
    return [date.getFullYear(), date.getMonth(), date.getDate()];
  }

  // =========================
  // CONFIGURAÇÃO INICIAL
  // =========================

  function configurarCalendarios() {
    const silent = { muted: true };

    let hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    periodosConfig.forEach((config, index) => {
      const picker = $(config.inicio).pickadate("picker");
      if (!picker) return;

      let minDate = new Date(hoje);

      if (index === 0) {
        minDate.setDate(minDate.getDate() + 60);
      }

      picker.set("min", minDate, silent);
      picker.set("disable", diasDaSemanaDesabilitados, silent);
    });
  }

  // =========================
  // ATUALIZA BLOQUEIOS DINÂMICOS
  // =========================

  function atualizarBloqueios() {
    const silent = { muted: true };
    let ranges = [];

    // monta ranges ocupados
    periodosConfig.forEach(config => {
      const inicio = parseDate($(config.inicio).val());
      const dias = parseInt($(config.dias).val(), 10) || 0;

      if (inicio && dias > 0) {
        const fim = calculateEndDate(inicio, dias);

        ranges.push({
          from: toPickerFormat(inicio),
          to: toPickerFormat(fim)
        });
      }
    });

    // aplica nos pickers
    periodosConfig.forEach((config, index) => {
      const picker = $(config.inicio).pickadate("picker");
      if (!picker) return;

      let hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      if (index === 0) {
        hoje.setDate(hoje.getDate() + 60);
      }

      picker.set("min", hoje, silent);

      picker.set("disable", [
        ...diasDaSemanaDesabilitados,
        ...ranges
      ], silent);
    });
  }

  // =========================
  // ATUALIZA FORMULÁRIO
  // =========================

  function atualizarFormulario() {
    let diasArray = [];

    periodosConfig.forEach(config => {
      const inicio = parseDate($(config.inicio).val());
      const dias = parseInt($(config.dias).val(), 10) || 0;
      const pickerFim = $(config.fim).pickadate("picker");

      diasArray.push(dias);

      if (inicio && dias > 0) {
        const fim = calculateEndDate(inicio, dias);
        pickerFim.set("select", fim);
        atualizarCampoSistema(config.fim, formatDate(fim));
      } else {
        pickerFim.clear();
        atualizarCampoSistema(config.fim, "");
      }
    });

    atualizarBloqueios();
    validarRegrasCLT(diasArray);
  }

  // =========================
  // VALIDAÇÃO COMPLETA
  // =========================

  function validarRegrasCLT(diasArray) {
    let erros = [];

    const querFracionar = $(optFracionar + ":checked").val() === "Sim";
    const temAbono = $(optAbono + ":checked").val() === "Sim";
    const diasAbono = parseInt($(diasAbonoInput).val(), 10) || 0;

    if (temAbono && (diasAbono < 1 || diasAbono > 10)) {
      erros.push("Abono deve ser entre 1 e 10 dias.");
    }

    const totalFerias = diasArray.reduce((a, b) => a + b, 0);
    const total = totalFerias + (temAbono ? diasAbono : 0);
    const saldo = TOTAL_DIAS_DIREITO - total;

    atualizarCampoSistema(qtdDiasFeriasDisplay, `${total} / ${saldo}`);

    if (saldo < 0) {
      erros.push("Total excede 30 dias.");
    }

    if (querFracionar) {
      if (diasArray.some(d => d > 0 && d < 5)) {
        erros.push("Períodos não podem ter menos de 5 dias.");
      }

      if (!diasArray.some(d => d >= 14)) {
        erros.push("Um período deve ter no mínimo 14 dias.");
      }
    }

    return erros;
  }

  // =========================
  // EVENTOS
  // =========================

  const camposInicio = periodosConfig.map(p => p.inicio).join(", ");
  const camposDias = periodosConfig.map(p => p.dias).join(", ");

  $(document).on("change", camposInicio, atualizarFormulario);
  $(document).on("input change", camposDias, atualizarFormulario);

  $(document).on("change", `${optFracionar}, ${optAbono}`, atualizarFormulario);
  $(document).on("input change", diasAbonoInput, atualizarFormulario);

  // =========================
  // INIT
  // =========================

  configurarCalendarios();
  atualizarFormulario();

});
