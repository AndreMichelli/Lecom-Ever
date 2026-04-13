(() => {
  $(document).ready(() => {
    const campoPossuiDepend = Form.fields("POSSUI_DEPEND");
 
    if (!campoPossuiDepend) {
      console.error("❌ Campo POSSUI_DEPEND não encontrado.");
      return;
    }
 
    campoPossuiDepend.subscribe("CHANGE", () => {
      const valor = campoPossuiDepend.value();
      console.log("🔄 POSSUI_DEPEND alterado para:", valor);
 
      if (valor == "Sim") {
        console.log("✅ POSSUI_DEPEND = Sim | Ativando regra de cálculo da idade.");
 
        setTimeout(() => {
          const campoData = Form.grids("DEPENDENTES").fields("NASCI_DEPEND");
          const campoIdadeAux = Form.fields("IDADE_AUX");
 
          if (!campoData || !campoIdadeAux) {
            console.error("❌ Campo NASCI_DEPEND ou IDADE_AUX não encontrado dentro da grid DEPENDENTES.");
            return;
          }
 
          campoData.subscribe("CHANGE", () => {
            const dataNascimento = campoData.value();
            console.log("📅 Data de nascimento informada:", dataNascimento);
 
            if (!dataNascimento) {
              campoIdadeAux.value("").apply();
              console.warn("⚠️ Nenhuma data informada.");
              return;
            }
 
            const partes = dataNascimento.split("/");
            if (partes.length !== 3) {
              campoIdadeAux.value("").apply();
              console.error("❌ Data inválida:", dataNascimento);
              return;
            }
 
            const dia = parseInt(partes[0], 10);
            const mes = parseInt(partes[1], 10) - 1;
            const ano = parseInt(partes[2], 10);
 
            const nascimentoDate = new Date(ano, mes, dia);
            const hoje = new Date();
 
            let idade = hoje.getFullYear() - nascimentoDate.getFullYear();
            const m = hoje.getMonth() - nascimentoDate.getMonth();
 
            if (m < 0 || (m === 0 && hoje.getDate() < nascimentoDate.getDate())) {
              idade--;
            }
 
            console.log("🔢 Idade calculada:", idade);
 
            if (idade >= 7) {
              campoIdadeAux.value("Acima de 7 anos").apply();
              console.log("➡️ Preenchido IDADE_AUX: Acima de 7 anos");
            } else {
              campoIdadeAux.value("Abaixo de 7 anos").apply();
              console.log("➡️ Preenchido IDADE_AUX: Abaixo de 7 anos");
            }
          });
 
        }, 100);
 
      } else {
        console.log("❌ POSSUI_DEPEND diferente de Sim. Regra de cálculo da idade não ativada.");
      }
    });
  });
})();