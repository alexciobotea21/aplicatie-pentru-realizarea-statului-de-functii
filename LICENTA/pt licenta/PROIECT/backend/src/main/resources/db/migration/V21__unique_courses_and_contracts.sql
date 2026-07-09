ALTER TABLE people ADD COLUMN IF NOT EXISTS contract_type VARCHAR(2) DEFAULT 'DN';

UPDATE people
SET contract_type = 'DN'
WHERE contract_type IS NULL
   OR btrim(contract_type) = ''
   OR upper(btrim(contract_type)) NOT IN ('DN', 'DD');

UPDATE positions
SET contract_type = 'DN'
WHERE contract_type IS NULL
   OR btrim(contract_type) = ''
   OR upper(btrim(contract_type)) NOT IN ('DN', 'DD');

WITH ranked AS (
  SELECT
    id,
    MIN(id) OVER (PARTITION BY lower(btrim(code))) AS keep_id,
    ROW_NUMBER() OVER (PARTITION BY lower(btrim(code)) ORDER BY id) AS rn
  FROM courses
  WHERE code IS NOT NULL AND btrim(code) <> ''
),
duplicates AS (
  SELECT id, keep_id
  FROM ranked
  WHERE rn > 1
)
UPDATE workloads w
SET course_id = d.keep_id
FROM duplicates d
WHERE w.course_id = d.id;

DELETE FROM courses c
USING (
  SELECT id
  FROM (
    SELECT
      id,
      ROW_NUMBER() OVER (PARTITION BY lower(btrim(code)) ORDER BY id) AS rn
    FROM courses
    WHERE code IS NOT NULL AND btrim(code) <> ''
  ) ranked
  WHERE rn > 1
) d
WHERE c.id = d.id;

WITH ranked AS (
  SELECT
    id,
    MIN(id) OVER (PARTITION BY lower(btrim(name))) AS keep_id,
    ROW_NUMBER() OVER (PARTITION BY lower(btrim(name)) ORDER BY id) AS rn
  FROM courses
  WHERE name IS NOT NULL AND btrim(name) <> ''
),
duplicates AS (
  SELECT id, keep_id
  FROM ranked
  WHERE rn > 1
)
UPDATE workloads w
SET course_id = d.keep_id
FROM duplicates d
WHERE w.course_id = d.id;

DELETE FROM courses c
USING (
  SELECT id
  FROM (
    SELECT
      id,
      ROW_NUMBER() OVER (PARTITION BY lower(btrim(name)) ORDER BY id) AS rn
    FROM courses
    WHERE name IS NOT NULL AND btrim(name) <> ''
  ) ranked
  WHERE rn > 1
) d
WHERE c.id = d.id;

CREATE UNIQUE INDEX IF NOT EXISTS ux_courses_code_norm
  ON courses (lower(btrim(code)))
  WHERE code IS NOT NULL AND btrim(code) <> '';

CREATE UNIQUE INDEX IF NOT EXISTS ux_courses_name_norm
  ON courses (lower(btrim(name)))
  WHERE name IS NOT NULL AND btrim(name) <> '';
