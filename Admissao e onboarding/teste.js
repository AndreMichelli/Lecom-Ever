Form.fields("NOME_CANDIDATO").value("Andre").apply();
Form.fields("NUM_CPF_CANDIDATO").value("49004544860").apply();
Form.fields("NUM_DOC_IDENTID").value("132456768574").apply();
Form.fields("NOME_CARGO").value("dev").apply();
Form.fields("DATA_ADMISSAO").value("01/01/2000").apply();
Form.fields("LOGRADOURO_CANDIDATO").value("rua jose mori").apply();
Form.fields("NOME_EMPRESA").value("qw").apply();
Form.fields("CNPJ_FILIAL").value("2432561243564").apply();

// -----------------------------------------------------------------

Form.fields("DATA_NASCIM").value("01/01/1900").apply();
Form.fields("NACIONALIDADE").value("brasil").apply();
Form.fields("ESTADO_CIVIL").value("Casado(a)").apply();
Form.fields("NOME_PAI").value("pai").apply();
Form.fields("NOME_MAE").value("mae").apply();
Form.fields("CEP_CANDIDATO").value("00000-000").apply();
Form.fields("NUM_ENDER_CANDIDAT").value("2").apply();
Form.fields("CEL_CANDIDAT").value("(11)9090-9090").apply();
Form.fields("CONTA_ITAU_EXIST").value("Não").apply();
Form.fields("POSSUI_DEPEND").value("Não").apply();
Form.fields("E_MAIL_CANDIDAT").value("andre.michelli@qualityway.com.br").apply();

// ------------------------------------------------------------------

(() => {

  $(document).ready(() => {

    const campoData = Form.grids("DEPENDENTES").fields("NASCI_DEPEND");

    const campoIdadeAux = Form.grids("DEPENDENTES").fields("IDADE_AUX");
 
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

  });

})();

 