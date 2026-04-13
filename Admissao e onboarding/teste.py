import os

pasta = "D:/Bots/Spar/Admissao e onboarding"
for item_name in os.listdir(pasta):
        full_path = os.path.join(pasta, item_name)
        print("Modificado em: " + str(os.stat(full_path).st_mtime))
        print("criado em: " + str(os.stat(full_path).st_ctime))
        if os.path.isfile(full_path):
            print(f"Arquivo: {full_path}")
        elif os.path.isdir(full_path):
            print(f"Pasta: {full_path}")