(() => {
  $(document).ready(() => {
    const campoMotivo = Form.fields("MOTIVO_DESLIGAMENTO");
    const campoCodigo = Form.fields("COD_MOTIVO_DESL");

    if (!campoMotivo || !campoCodigo) {
      console.error("❌ Campo MOTIVO_DESLIGAMENTO ou COD_MOTIVO_DESL não encontrado.");
      return;
    }

    // Mapeamento dos motivos com seus respectivos códigos
    const motivosMap = {
      "Pedido de demissão com aviso prévio cumprido": "03",
      "Pedido de demissão sem cumprir aviso prévio": "04",
      "Motivado pelo empregador com aviso prévio cumprido": "02",
      "Motivado pelo empregador com aviso prévio indenizado": "01",
      "Justa causa": "12",
      "Abandono de emprego": "12",
      "Termino de contrato de experiência": "08",
      "Recisão antecipada motivada pela empresa": "07",
      "Recisão antecipada motivada pelo funcionário": "16",
      "Término de contrato temporário": "06",
      "Pedido de demissão do contrato determinado": "10",
      "Dispensa - Término de contrato determinado": "09",
    };

    // Inscreve para reagir sempre que o campo MOTIVO_DESLIGAMENTO mudar
    campoMotivo.subscribe("CHANGE", () => {
      const valor = campoMotivo.value();
      console.log("🔄 MOTIVO_DESLIGAMENTO alterado para:", valor);

      const codigo = motivosMap[valor] || "";

      campoCodigo.value(codigo).apply();

      if (codigo) {
        console.log(`✅ Código aplicado (${codigo}) para o motivo: ${valor}`);
      } else {
        console.warn("⚠️ Motivo sem código mapeado. Campo COD_MOTIVO_DESL limpo.");
      }
    });
  });
})();
