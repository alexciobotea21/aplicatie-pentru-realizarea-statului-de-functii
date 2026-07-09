import pandas as pd
from pathlib import Path
ref = Path(r'05. Stat_functii_2025 - D.Dept-fara nume.xlsx')
out = Path(r'PROIECT/Stat_functii_export (10).xlsx')
for f in [ref,out]:
    xl = pd.ExcelFile(f)
    df = xl.parse(xl.sheet_names[0], header=None)
    df.iloc[:20,:22].to_csv(f'{f.name}_head.txt', sep='\t', index=False, header=False, encoding='utf-8')
    print(f, 'shape', df.shape, 'head dumped')
