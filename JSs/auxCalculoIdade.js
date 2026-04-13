(() => {
  $(document).ready(() => {
    const campoPossuiDepend = Form.fields("POSSUI_DEPEND");

    campoPossuiDepend.subscribe("CHANGE", () => {
      if (campoPossuiDepend.value() !== "Sim") {
        Form.fields("IDADE_AUX").value("").apply();
        return;
      }

      setTimeout(() => {
        const grid = Form.grids("DEPENDENTES");
        const campoIdadeAux = Form.fields("IDADE_AUX");

        const lerValores = (nomeCampo) => {
          const v = grid.fields(nomeCampo).value();
          if (Array.isArray(v)) return v;
          if (v === null || v === undefined || v === "") return [];
          return [v]; // se for string, vira array de 1 posição
        };

        const calcularIdade = (dataString) => {
          if (!dataString) return null;

          const partes = dataString.split("/");
          if (partes.length !== 3) return null;

          const dia = parseInt(partes[0], 10);
          const mes = parseInt(partes[1], 10) - 1;
          const ano = parseInt(partes[2], 10);

          const data = new Date(ano, mes, dia);
          if (isNaN(data.getTime())) return null;

          const hoje = new Date();
          let idade = hoje.getFullYear() - data.getFullYear();
          const m = hoje.getMonth() - data.getMonth();
          if (m < 0 || (m === 0 && hoje.getDate() < data.getDate())) idade--;

          return idade;
        };

        // Reescuta NASCI_DEPEND quando alterado
        grid.fields("NASCI_DEPEND").subscribe("CHANGE", () => {
          const tipos = lerValores("TIPO_DEPENDENTE");
          const datas = lerValores("NASCI_DEPEND");

          let resultado = "";

          for (let i = 0; i < datas.length; i++) {
            const tipo = (tipos[i] || "").trim();
            const nasc = (datas[i] || "").trim();

            if (
              tipo === "Filho" ||
              tipo === "Filha" ||
              tipo === "Filho ou filha"
            ) {
              const idade = calcularIdade(nasc);
              if (idade === null) continue;

              resultado = idade >= 7 ? "Acima de 7 anos" : "Abaixo de 7 anos";
              break;
            }
          }

          campoIdadeAux.value(resultado).apply();
        });
      }, 100);
    });
  });
})();
