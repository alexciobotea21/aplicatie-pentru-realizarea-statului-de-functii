import pandas as pd
from pathlib import Path
f = Path(r'05. Stat_functii_2025 - D.Dept-fara nume.xlsx')
xl = pd.ExcelFile(f)
df = xl.parse(xl.sheet_names[0], header=None)
print(df.shape)
out = df.iloc[:15,:22].fillna('')
out.to_csv('tmp_head_utf8.txt', sep='\t', index=False, header=False, encoding='utf-8')
print('written tmp_head_utf8.txt')
