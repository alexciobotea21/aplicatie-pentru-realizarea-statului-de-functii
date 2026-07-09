import pandas as pd
from pathlib import Path
out = Path(r'PROIECT/Stat_functii_export (10).xlsx')
df = pd.ExcelFile(out).parse(0, header=None)
df.iloc[:80,:22].to_csv('tmp_export_head.txt', sep='\t', index=False, header=False, encoding='utf-8')
print('ok')
