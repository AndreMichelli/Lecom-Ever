(() => {
  const campoData = Form.fields("AUX_DATA");

  if (!campoData) {
    console.error("❌ Campo AUX_DATA não encontrado.");
    return;
  }

  // Pega a data atual
  const hoje = new Date();

  // Soma 15 dias
  const dataFutura = new Date(hoje);
  dataFutura.setDate(hoje.getDate() + 15);

  // Formata no padrão YYYY-MM-DD, exigido pelos campos tipo data
  const valorFormatado = dataFutura.toISOString().split("T")[0];

  // Define o valor no campo
  campoData.value(valorFormatado).apply();
})();