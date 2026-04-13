-- select para achar o funcionario a ser substituido, se ele existir, vai retornar aqui, caso ele não exista, tem que procurar primeiro no lecom depois na employees separadamente
select
    u.COD_USUARIO,
    u.NOM_USUARIO,
    e.id as "id employees",
    ev.id as "id employee vacancy",
    ev.job_vacancy_id as "vaga"
from
    bpm_prd.usuario u
    join aux_prd.employees e on e.lecom_id = u.COD_USUARIO
    join aux_prd.employee_vacancy ev on ev.employee_id = e.id
where
    u.NOM_USUARIO = 'BRUNO FERNANDO PANDOLFO DA SILVA';

-- select para achar o id do novo funcionário, caso ele já exista, para usar o id na tabela employees
select
    u.COD_USUARIO,
    u.NOM_USUARIO
from
    bpm_prd.usuario u
where
    u.NOM_USUARIO = "ABEL MATIAS LIMA";

select
    *
from
    aux_prd.employees e
where
    e.lecom_id = 586;

-- nome do usuario para o qual deseja-se inserir os dados, caso o usuário já exista, não será necessário inserir novamente, basta pegar o id do usuário e usar para inserir os dados nas outras tabelas
-- insert de de novos usuários no banco de employees
INSERT INTO
    aux_prd.employees (
        cpf,
        acquisition_date,
        pay_sheet_id,
        lecom_id,
        rg,
        bank_name,
        cod_agency,
        account_number,
        ctps_number,
        ctps_series
    )
VALUES
    (
        '00000000000',
        -- cpf do funcionário, deve ser único
        '2024-06-01',
        -- data de aquisição do funcionário, formato YYYY-MM-DD
        '000000000',
        -- id da folha de pagamento, chave estrangeira para a tabela pay_sheets
        999,
        -- id do funcionário no sistema lecom, deve ser único
        '99999999',
        -- rg do funcionário, deve ser único
        "Itaú",
        --  nome do banco, pode ser nulo
        99999999,
        -- código da agência, pode ser nulo
        99999999,
        -- número da conta, pode ser nulo
        99999999,
        -- número da ctps, pode ser nulo
        9999 -- série da ctps, pode ser nulo
    );

-- insert de de novos usuários no banco de employee_vacancy
INSERT INTO
    aux_prd.employee_vacancy (
        job_vacancy_id,
        -- id da vaga no banco, id chave primaria
        employee_id,
        -- id do funcionário, chave estrangeira para a tabela employees
        status,
        -- status do funcionário na vaga, pode ser 'Ativo' ou 'Inativo'
        affiliated_id
    )
VALUES
    (393, 935, 'Ativo', null);

-- select para buscar os funcionarios na vaga selecionada, para desativar o funcionario antigo
select
    *
from
    aux_prd.employee_vacancy ev
where
    ev.job_vacancy_id = 393;