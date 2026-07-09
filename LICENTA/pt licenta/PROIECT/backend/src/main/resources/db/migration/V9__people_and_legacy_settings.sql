ALTER TABLE people ADD COLUMN IF NOT EXISTS appointment_code VARCHAR(10);
ALTER TABLE people ADD COLUMN IF NOT EXISTS tenure_years INT;
ALTER TABLE people ADD COLUMN IF NOT EXISTS holder BOOLEAN DEFAULT FALSE;
ALTER TABLE people ADD COLUMN IF NOT EXISTS departed BOOLEAN DEFAULT FALSE;
ALTER TABLE people ADD COLUMN IF NOT EXISTS vacant BOOLEAN DEFAULT FALSE;

UPDATE people
SET
  appointment_code = COALESCE(appointment_code, grade_code),
  tenure_years = COALESCE(tenure_years, 0),
  holder = COALESCE(holder, CASE WHEN status = 'TITULAR' THEN TRUE ELSE FALSE END),
  departed = COALESCE(departed, CASE WHEN status = 'PLECAT' THEN TRUE ELSE FALSE END),
  vacant = COALESCE(vacant, CASE WHEN status = 'VACANT' THEN TRUE ELSE FALSE END);

CREATE TABLE IF NOT EXISTS config_entries(
  id BIGSERIAL PRIMARY KEY,
  entry_key VARCHAR(100) NOT NULL UNIQUE,
  entry_value VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS position_load_settings(
  id BIGSERIAL PRIMARY KEY,
  tip INT NOT NULL UNIQUE,
  fizic INT NOT NULL,
  fizic_plecat INT NOT NULL,
  vacant INT NOT NULL
);

CREATE TABLE IF NOT EXISTS position_distribution_settings(
  id BIGSERIAL PRIMARY KEY,
  tip INT NOT NULL UNIQUE,
  fizic INT NOT NULL,
  fizic_plecat INT NOT NULL,
  transformat INT NOT NULL,
  vacant INT NOT NULL
);

INSERT INTO position_load_settings(tip, fizic, fizic_plecat, vacant) VALUES
(1, 7, 11, 11),
(2, 9, 13, 13),
(3, 11, 15, 15),
(4, 11, 15, 15),
(5, 11, 15, 15)
ON CONFLICT (tip) DO NOTHING;

INSERT INTO position_distribution_settings(tip, fizic, fizic_plecat, transformat, vacant) VALUES
(1, 12, 1, 2, 0),
(2, 4, 1, 2, 2),
(3, 4, 0, 0, 1),
(4, 7, 2, 0, 1),
(5, 1, 0, 0, 0)
ON CONFLICT (tip) DO NOTHING;

INSERT INTO config_entries(entry_key, entry_value) VALUES
('optimizat', '0'),
('nr_ore_calculate', '9618'),
('var_implicite', '3'),
('var_explicite', '5'),
('g1', '15'),
('h1', '0.4*x8'),
('g2', '5'),
('h2', '0.4*x8'),
('g3', '0.2*x8'),
('h3', 'x8'),
('g4', '9'),
('h4', 'x8'),
('g5', '1'),
('h5', 'x8'),
('g6', '20'),
('h6', '0.4*x8'),
('g7', '0.4*x8'),
('h7', 'x8'),
('g8', '45'),
('h8', '98'),
('f', 'x1*11+x2*13+x3*15+x4*15+x5*15-807'),
('x6', 'x1+x2'),
('x7', 'x4+x5'),
('x8', 'x1+x2+x3+x4+x5'),
('nr_iteratii', '100'),
('max_f', '100'),
('beta', '2'),
('x1', '16'),
('x2', '6'),
('x3', '19'),
('x4', '9'),
('x5', '9'),
('x9', '0'),
('x10', '0'),
('x11', '0'),
('x12', '0'),
('x13', '0'),
('x14', '0'),
('x15', '0'),
('g9', '0'),
('g10', '0'),
('g11', '0'),
('g12', '0'),
('g13', '0'),
('g14', '0'),
('h9', '0'),
('h10', '0'),
('h11', '0'),
('h12', '0'),
('h13', '0'),
('h14', '0'),
('h15', '0'),
('g15', '0')
ON CONFLICT (entry_key) DO NOTHING;
