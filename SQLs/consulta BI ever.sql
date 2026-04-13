-- select da tabela de recrutamento e seleção
select
    *
from
    bpm_prd.f_recrut_seleca frs;

-- select da tabela de admissão mais atualizado
select
    *
from
    bpm_prd.f_admissao_v3 fav;

-- buscando processos de recrutamento e seleção abertos que não estão com o nome da empresa vazio
SELECT
    frs.COD_PROCESSO_F as "Código do processo",
    frs.NOME_EMPRESA as "Nome da Empresa",
    frs.CODIGO_FILIAL as "Código da Filial",
    frs.NUM_CENTRO_CUSTO as "Número do Centro de Custos",
    frs.NOME_CLIENTE as "Nome do Cliente",
    -- add responsavel
    DATE_FORMAT(p.DAT_DATA, '%d/%m/%Y') as "Data de abertura",
    frs.NOME_PROJETO as "Nome do Projeto",
    frs.TIPO_CONTRAT as "Modelo de contratação",
    frs.FUNCAO as "Função",
    -- frs.COD_CARGO as "Código do Cargo",
    frs.PERFIL_CARGO as "Perfil do Cargo",
    frs.ATIVIDADES_DESEMP as "Atividades Desejadas",
    frs.COMPETENCIAS as "Competências",
    -- frs.REQUISITOS_PROJETO as "Requisitos do Projeto",
    frs.UF as "UF",
    frs.CIDADE_VAGA as "Cidade da Vaga",
    frs.REGIAO_VAGA as "Região da Vaga",
    frs.VAGA_ROTA as "Vaga na Rota",
    frs.ROTA_VAGA as "Rota da Vaga",
    frs.TIPO_CONTRAT as "Tipo de Contratação",
    frs.REGIME_CONTRAT as "Regime de Contratação",
    -- frs.HORAS_MENSAIS as "Horas Mensais",
    -- frs.FAIXA_ETARIA as "Faixa Etária",
    -- frs.SEXO_CANDI as "Sexo do Candidato",
    if(frs.NECESSITA_CNH = 1, 'Sim', 'Não') as "Necessita CNH",
    frs.TIPO_CNH as "Tipo de Habilitação",
    frs.TIPO_VEICULO as "Tipo de Veículo",
    -- frs.PAGAMENTO_LOCOM as "Pagamento de Locomoção",
    frs.TIPO_TRABALHO as "Tipo de Trabalho",
    frs.MODALIDADE as "Modalidade",
    frs.SALARIO as "Salário",
    frs.NOME_RECRUTADOR as "Nome do Recrutador",
    frs.COD_RECRUTADOR as "Código do Recrutador",
    frs.DATA_ADMISSAO as "Data de Admissão",
    frs.RECRUTAD_EVER as "Recrutador Ever"
FROM
    bpm_prd.f_recrut_seleca frs
    join bpm_prd.processo_etapa pe on pe.cod_processo = frs.COD_PROCESSO_F
    and frs.COD_ETAPA_F = pe.COD_ETAPA
    and pe.COD_CICLO = frs.COD_CICLO_F
    join bpm_prd.processo p on p.cod_processo = frs.COD_PROCESSO_F
    and p.COD_CICLO_ATUAL = frs.COD_CICLO_F
    and frs.COD_ETAPA_F = p.COD_ETAPA_ATUAL
where
    pe.IDE_STATUS = 'A'
    and frs.nome_empresa != ''
order by
    frs.cod_processo_f desc;

select
    *
from
    bpm_prd.processo_etapa pe;

select
    *
from
    bpm_prd.processo p;