DELETE FROM position_load_settings
WHERE tip > 4;

DELETE FROM position_distribution_settings
WHERE tip > 4;

DELETE FROM config_entries
WHERE lower(entry_key) IN ('g5', 'h5', 'x5');

UPDATE config_entries
SET entry_value = '4'
WHERE lower(entry_key) = 'var_explicite';

UPDATE config_entries
SET entry_value = 'x1*11+x2*13+x3*15+x4*15-807'
WHERE lower(entry_key) = 'f';

UPDATE config_entries
SET entry_value = 'x4'
WHERE lower(entry_key) = 'x7';

UPDATE config_entries
SET entry_value = 'x1+x2+x3+x4'
WHERE lower(entry_key) = 'x8';
