import pandas as pd  # type: ignore
import re

# ===== CONFIG =====
input_file = "D:\\Andre\\funcionarios mococa.csv"
output_file = "D:\\Andre\\funcionarios_mococa_limpo.csv"
sep_saida = ";"  # use "," se quiser padrão MySQL puro

# ==================

def limpar_cpf(cpf):
    if pd.isna(cpf):
        return None
    
    cpf = str(cpf)
    
    # remove tudo que não for número
    cpf = re.sub(r"\D", "", cpf)
    
    # força 11 dígitos com zero à esquerda
    cpf = cpf.zfill(11)
    
    return cpf

def limpar_telefone(tel):
    if pd.isna(tel):
        return None
    tel = str(tel)
    return re.sub(r"\D", "", tel)

def limpar_texto(valor):
    if pd.isna(valor):
        return None
    return str(valor).strip()

def limpar_salario(valor):
    if pd.isna(valor):
        return None
    valor = str(valor)
    
    # remove milhar e ajusta decimal
    valor = valor.replace(".", "").replace(",", ".")
    
    try:
        return float(valor)
    except:
        return None

# ===== LOAD =====
try:
    df = pd.read_csv(input_file, sep=";", dtype=str, encoding="utf-8")
except:
    df = pd.read_csv(input_file, sep=";", dtype=str, encoding="latin1")

# ===== LIMPEZA =====
# corrige possíveis textos quebrados
def corrigir_encoding(valor):
    if isinstance(valor, str):
        try:
            return valor.encode("latin1").decode("utf-8")
        except:
            return valor
    return valor

for col in df.select_dtypes(include=["object"]).columns:
    df[col] = df[col].apply(corrigir_encoding)
    
if "cpf" in df.columns:
    df["cpf"] = df["cpf"].apply(limpar_cpf)

if "cell_phone" in df.columns:
    df["cell_phone"] = df["cell_phone"].apply(limpar_telefone)

if "salary" in df.columns:
    df["salary"] = df["salary"].apply(limpar_salario)

# limpa colunas de texto comuns
colunas_texto = ["city", "state", "rg"]

for col in colunas_texto:
    if col in df.columns:
        df[col] = df[col].apply(limpar_texto)

# remove linhas sem CPF (crítico)
df = df[df["cpf"].notna()]

# remove duplicados por CPF (mantém último)
df = df.drop_duplicates(subset=["cpf"], keep="last")

# ===== EXPORT =====
df.to_csv(output_file, index=False, sep=sep_saida, encoding="utf-8")

print("✅ CSV limpo gerado com sucesso!")
print(f"📁 Arquivo: {output_file}")