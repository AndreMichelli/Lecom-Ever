(() => {
  const LOG = "[AUTO_ANEXO]";
  const anexos = {
    TUTORIAL_SEGURO_DESEMPR:
      "Tutorial_Seguro-Desemprego.pdf:8513ebad-2306-430e-9e85-2303f7ad4b73",
    TUTORIAL_FGTS:
      "Tutorial_Saque FGTS.pdf:00f916ca-ff15-41ab-8b12-d24eab3d32e5",
  };

  const aplicar = () => {
    Object.entries(anexos).forEach(([campo, valor]) => {
      const f = Form.fields(campo);
      if (f) {
        try {
          f.value(valor).apply();
          console.log(LOG, `✔ Anexo aplicado em ${campo}`);
        } catch (e) {
          console.error(LOG, `Erro ao aplicar no campo ${campo}:`, e);
        }
      } else {
        console.warn(LOG, `Campo não encontrado ainda: ${campo}`);
      }
    });
  };

  // Pequeno retry para garantir que os campos já existam
  const retry = (tentativa = 1) => {
    if (tentativa > 10) return; // limite simples
    console.log(LOG, `Tentativa ${tentativa}`);
    aplicar();
    setTimeout(() => retry(tentativa + 1), 200);
  };

  // Gatilhos mais comuns da Lecom
  if (Form.formLoaded) Form.formLoaded(() => retry());
  $(document).ready(() => retry());
  setTimeout(() => retry(), 50);
})();
