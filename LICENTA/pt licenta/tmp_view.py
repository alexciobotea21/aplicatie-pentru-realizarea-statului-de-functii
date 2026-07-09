import pandas as pd
from pathlib import Path
out = Path(r'PROIECT/Stat_functii_export (10).xlsx')
df = pd.ExcelFile(out).parse(0, header=None)
print('shape', df.shape)
print(df.iloc[:40,:20].fillna('').to_string(index=False, header=False))
