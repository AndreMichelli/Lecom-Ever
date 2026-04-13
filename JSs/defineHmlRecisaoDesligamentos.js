(() => {
  console.log("🚀 Monitoramento DATA_ULTIMO_DIA iniciado (parsing seguro).");

  const campoUltimoDia = Form.fields("DATA_ULTIMO_DIA");
  const campoMotivo = Form.fields("MOTIVO_DESLIGAMENTO");
  const campoHomologacao = Form.fields("DATA_HOMOLOGACAO");
  const campoRecisao = Form.fields("DATA_RECISAO");

  if (!campoUltimoDia || !campoMotivo || !campoHomologacao || !campoRecisao) {
    console.error("❌ Um ou mais campos necessários não foram encontrados.");
    return;
  }

  // Extrai texto legível do campo motivo (string | [string] | {text,value})
  function extractText(val) {
    if (val == null) return "";
    if (typeof val === "string") return val;
    if (Array.isArray(val)) {
      const first = val[0];
      if (!first) return "";
      if (typeof first === "string") return first;
      if (typeof first === "object") return first.text || first.value || "";
      return String(first);
    }
    if (typeof val === "object") return val.text || val.value || "";
    return String(val);
  }

  // Parse flexível: aceita "DD/MM/YYYY" e "YYYY-MM-DD"
  function parseDateFlexible(s) {
    if (!s) return null;
    if (s instanceof Date) return isNaN(s.getTime()) ? null : s;
    const str = String(s).trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
      const [d, m, y] = str.split("/").map(Number);
      return new Date(y, m - 1, d);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [y, m, d] = str.split("-").map(Number);
      return new Date(y, m - 1, d);
    }
    // fallback
    const dt = new Date(str);
    return isNaN(dt.getTime()) ? null : dt;
  }

  // Formata ISO YYYY-MM-DD
  function formatISO(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return null;
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  let ultimoValor = null;

  function atualizarDatas() {
    try {
      const rawUltimo = campoUltimoDia.value();
      const rawMotivo = campoMotivo.value();

      // extrai motivo como texto
      const motivoTexto = (extractText(rawMotivo) || "").toLowerCase();

      if (!rawUltimo) {
        console.warn("⚠️ DATA_ULTIMO_DIA vazio — aguardando valor...");
        return;
      }

      // parse seguro da data base
      const dataBase = parseDateFlexible(rawUltimo);
      if (!dataBase) {
        console.error("❌ DATA_ULTIMO_DIA inválida:", rawUltimo);
        return;
      }

      // DATA_HOMOLOGACAO = dataBase + 10 dias
      const dataHomolog = new Date(dataBase);
      dataHomolog.setDate(dataHomolog.getDate() + 10);
      const isoHomolog = formatISO(dataHomolog);
      if (isoHomolog) {
        campoHomologacao.value(isoHomolog).apply();
        console.log("📅 DATA_HOMOLOGACAO definida:", isoHomolog);
      }

      // DATA_RECISAO = dataBase + (10 se 'indenizado' no motivo, senão 1)
      const diasRecisao = motivoTexto.includes("indenizado") ? 10 : 1;
      const dataRec = new Date(dataBase);
      dataRec.setDate(dataRec.getDate() + diasRecisao);
      const isoRec = formatISO(dataRec);
      if (isoRec) {
        campoRecisao.value(isoRec).apply();
        console.log(
          `📅 DATA_RECISAO definida: ${isoRec} (somou ${diasRecisao} dias)`
        );
      }
    } catch (err) {
      console.error("❌ Erro ao atualizar datas:", err);
    }
  }

  // polling: checa mudança no campo DATA_ULTIMO_DIA a cada 1s
  setInterval(() => {
    try {
      const atual = campoUltimoDia.value();
      if (atual && atual !== ultimoValor) {
        ultimoValor = atual;
        console.log("🔄 DATA_ULTIMO_DIA alterada para", atual);
        atualizarDatas();
      }
    } catch (e) {
      // pode ocorrer se Form não estiver presente momentaneamente
      console.warn("⚠️ Erro no loop de polling:", e.message);
    }
  }, 1000);
})();
