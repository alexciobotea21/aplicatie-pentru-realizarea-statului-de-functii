ALTER TABLE people
  ADD COLUMN IF NOT EXISTS legacy_person_id BIGINT;

WITH ranked_people AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY
        lower(btrim(full_name)),
        lower(btrim(coalesce(grade_code, ''))),
        lower(btrim(coalesce(title, ''))),
        lower(btrim(coalesce(appointment_code, ''))),
        coalesce(tenure_years, -1),
        lower(btrim(coalesce(status, ''))),
        coalesce(holder, false),
        coalesce(departed, false),
        coalesce(vacant, false)
    ) AS keep_id,
    ROW_NUMBER() OVER (
      PARTITION BY
        lower(btrim(full_name)),
        lower(btrim(coalesce(grade_code, ''))),
        lower(btrim(coalesce(title, ''))),
        lower(btrim(coalesce(appointment_code, ''))),
        coalesce(tenure_years, -1),
        lower(btrim(coalesce(status, ''))),
        coalesce(holder, false),
        coalesce(departed, false),
        coalesce(vacant, false)
      ORDER BY id
    ) AS rn
  FROM people
),
duplicate_people AS (
  SELECT id, keep_id
  FROM ranked_people
  WHERE rn > 1
)
UPDATE positions p
SET person_id = d.keep_id
FROM duplicate_people d
WHERE p.person_id = d.id;

DELETE FROM people p
USING (
  SELECT id
  FROM (
    SELECT
      id,
      ROW_NUMBER() OVER (
        PARTITION BY
          lower(btrim(full_name)),
          lower(btrim(coalesce(grade_code, ''))),
          lower(btrim(coalesce(title, ''))),
          lower(btrim(coalesce(appointment_code, ''))),
          coalesce(tenure_years, -1),
          lower(btrim(coalesce(status, ''))),
          coalesce(holder, false),
          coalesce(departed, false),
          coalesce(vacant, false)
        ORDER BY id
      ) AS rn
    FROM people
  ) ranked
  WHERE rn > 1
) d
WHERE p.id = d.id;

WITH ranked_positions AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY
        person_id,
        year,
        term,
        lower(btrim(coalesce(type, ''))),
        lower(btrim(coalesce(status, ''))),
        lower(btrim(coalesce(grade_code, ''))),
        lower(btrim(coalesce(contract_type, ''))),
        coalesce(tenure_years, -1),
        lower(btrim(coalesce(faculty, '')))
    ) AS keep_id,
    ROW_NUMBER() OVER (
      PARTITION BY
        person_id,
        year,
        term,
        lower(btrim(coalesce(type, ''))),
        lower(btrim(coalesce(status, ''))),
        lower(btrim(coalesce(grade_code, ''))),
        lower(btrim(coalesce(contract_type, ''))),
        coalesce(tenure_years, -1),
        lower(btrim(coalesce(faculty, '')))
      ORDER BY id
    ) AS rn
  FROM positions
  WHERE person_id IS NOT NULL
),
duplicate_positions AS (
  SELECT id, keep_id
  FROM ranked_positions
  WHERE rn > 1
)
UPDATE allocations a
SET position_id = d.keep_id
FROM duplicate_positions d
WHERE a.position_id = d.id;

DELETE FROM positions p
USING (
  SELECT id
  FROM (
    SELECT
      id,
      ROW_NUMBER() OVER (
        PARTITION BY
          person_id,
          year,
          term,
          lower(btrim(coalesce(type, ''))),
          lower(btrim(coalesce(status, ''))),
          lower(btrim(coalesce(grade_code, ''))),
          lower(btrim(coalesce(contract_type, ''))),
          coalesce(tenure_years, -1),
          lower(btrim(coalesce(faculty, '')))
        ORDER BY id
      ) AS rn
    FROM positions
    WHERE person_id IS NOT NULL
  ) ranked
  WHERE rn > 1
) d
WHERE p.id = d.id;

CREATE UNIQUE INDEX IF NOT EXISTS ux_people_legacy_person_id
  ON people(legacy_person_id)
  WHERE legacy_person_id IS NOT NULL;
