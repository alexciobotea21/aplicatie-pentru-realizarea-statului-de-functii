WITH ranked AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY lower(btrim(name)), lower(btrim(coalesce(code, '')))
    ) AS keep_id,
    ROW_NUMBER() OVER (
      PARTITION BY lower(btrim(name)), lower(btrim(coalesce(code, '')))
      ORDER BY id
    ) AS rn
  FROM courses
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
      ROW_NUMBER() OVER (
        PARTITION BY lower(btrim(name)), lower(btrim(coalesce(code, '')))
        ORDER BY id
      ) AS rn
    FROM courses
  ) ranked
  WHERE rn > 1
) d
WHERE c.id = d.id;

CREATE UNIQUE INDEX IF NOT EXISTS ux_courses_name_code_norm
  ON courses (lower(btrim(name)), lower(btrim(coalesce(code, ''))));
