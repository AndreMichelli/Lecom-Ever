(() => {
  $(document).ready(() => {
    // para o campo cpf
    const textoCPF = `Anexe uma captura de tela do status do CPF no campo 'Comprovante de status do CPF'.<br>
      Para consultar o status, acesse o <a href="https://servicos.receita.fazenda.gov.br/servicos/cpf/consultasituacao/ConsultaPublica.asp?" target="_blank" style="color: red; text-decoration: underline;">site da Receita Federal</a>.`;

    const htmlCPF = `<span style="color: red; font-size: 13px;">${textoCPF}</span>`;

    setTimeout(() => {
      $("#label__LABEL_CPF").html(htmlCPF);
    }, 200);

    // para o campo de consulta de titulo de eleitor

    const textoTE = `Anexe uma captura de tela do da consulta do titulo de eleitor no campo 'Consulta do titulo de eleitor'.<br>
        Para consultar o status, acesse o <a href="https://www.tse.jus.br/servicos-eleitorais/autoatendimento-eleitoral#/" target="_blank" style="color: red; text-decoration: underline;">site do TSE</a>.`;

    const htmlTE = `<span style="color: red; font-size: 13px;">${textoTE}</span>`;

    setTimeout(() => {
      $("#label__LABEL_TITULO_ELEITOR").html(htmlTE);
    }, 200);

    // para o campo de cnh

    const campoPrecisaCNH = Form.fields("NECESSITA_CNH");
    if (!campoPrecisaCNH) {
      console.error("❌ Campo NECESSITA_CNH não encontrado.");
      return;
    }
    precisaCNH = campoPrecisaCNH.value();
    if(precisaCNH == "Sim"){
        const textoCNH = `Anexe uma captura de tela do da consulta da CNH no campo 'Consulta da CNH'.<br>
        Para consultar o status, acesse o <a href="https://www.detran.sp.gov.br/detransp?id=detran_sp_home" target="_blank" style="color: red; text-decoration: underline;">site do Detran</a>.`;
        
        const htmlCNH = `<span style="color: red; font-size: 13px;">${textoCNH}</span>`;
        
        setTimeout(() => {
            $("#label__LABEL_CNH").html(htmlCNH);
        }, 200);
    }else{
        console.error("❌ Campo NECESSITA_CNH é 'não'.");
    }
  });
})();
