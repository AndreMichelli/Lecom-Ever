/**
 * Consulta do CEP do candidato enquanto digita (com debounce)
 */
const processoAtual = Lecom.api.ProcessAPI.currentProcess();
const form = processoAtual.form();

// Função que consulta o CEP na API ViaCEP
function consultarCEPSIbge(cep) {
  if (!cep) return;

  // Remove pontos, traços e barras do CEP
  cep = cep.replace(/\./g, "").replace(/-/g, "").replace(/\//g, "");

  if (!cep) return;

  Form.apply().then(function () {
    $.ajax({
      dataType: "jsonp",
      url: "https://viacep.com.br/ws/" + cep + "/json",
      type: "GET",
      async: true,
      headers: {
        "Access-Control-Allow-Headers": "ticket-sso",
      },
      success: function (retorno) {
        form.fields("LOGRADOURO_CANDIDATO").value(retorno.logradouro);
        form.fields("BAIRRO_CANDIDATO").value(retorno.bairro);
        form.fields("CIDADE_ENDER_CANDID").value(retorno.localidade);
        form.fields("UF_ENDER_CANDID").value(retorno.uf);
        Form.apply();
      },
      error: function (jqXHR, textStatus, errorThrown) {
        Form.hideLoader();
        console.log("Erro ao consultar CEP:", errorThrown);
      },
    });
  });
}

// Função debounce: espera um tempo antes de executar a função
function debounce(func, wait) {
  let timeout;
  return function () {
    const context = this,
      args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}

// Observa alterações no campo CEP_CANDIDATO
const cepInput = document.getElementById("CEP_CANDIDATO");
if (cepInput) {
  cepInput.addEventListener(
    "input",
    debounce(() => {
      const cepValor = cepInput.value;
      consultarCEPSIbge(cepValor);
    }, 500)
  ); // 500ms de debounce
}
