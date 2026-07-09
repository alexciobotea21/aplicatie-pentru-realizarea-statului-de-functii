-- Extindere schema: contract, vechime, facultate
ALTER TABLE positions ADD COLUMN IF NOT EXISTS contract_type VARCHAR(10);
ALTER TABLE positions ADD COLUMN IF NOT EXISTS tenure_years INT;
ALTER TABLE positions ADD COLUMN IF NOT EXISTS faculty VARCHAR(100);

ALTER TABLE workloads ADD COLUMN IF NOT EXISTS faculty VARCHAR(100);

-- Reguli suplimentare pentru validări formații și master
INSERT INTO rules(scope,key,value,note) VALUES
('program','master_min_lower','15','Prag minim acceptat pentru master înainte de eroare'),
('formations','min_series_students','80','Serie minimă curs'),
('formations','min_group_students','25','Grupă minimă'),
('formations','max_group_students','30','Grupă maximă'),
('formations','min_subgroup_students','12','Subgrupă minimă'),
('formations','max_subgroup_students','15','Subgrupă maximă')
ON CONFLICT DO NOTHING;
