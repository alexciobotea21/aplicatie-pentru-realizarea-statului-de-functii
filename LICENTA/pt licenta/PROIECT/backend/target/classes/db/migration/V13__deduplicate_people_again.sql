UPDATE people
SET
  vacant = true,
  holder = false,
  departed = false
WHERE upper(btrim(coalesce(status, ''))) = 'VACANT'
  AND (
    coalesce(vacant, false) = false
    OR coalesce(holder, false) = true
    OR coalesce(departed, false) = true
  );

UPDATE people
SET full_name = CASE upper(btrim(coalesce(grade_code, '')))
  WHEN 'PROF' THEN 'Vacant Prof'
  WHEN 'CONF' THEN 'Vacant Conf'
  WHEN 'SL' THEN 'Vacant Sl'
  WHEN 'AS' THEN 'Vacant As'
  ELSE 'Vacant'
END
WHERE upper(btrim(coalesce(status, ''))) = 'VACANT'
  AND (
    lower(btrim(coalesce(full_name, ''))) = 'vacant'
    OR lower(btrim(coalesce(full_name, ''))) LIKE 'vacant %'
  );

UPDATE people
SET
  departed = true,
  holder = false,
  vacant = false
WHERE upper(btrim(coalesce(status, ''))) = 'PLECAT'
  AND (
    coalesce(departed, false) = false
    OR coalesce(holder, false) = true
    OR coalesce(vacant, false) = true
  );

UPDATE people
SET
  holder = true,
  departed = false,
  vacant = false
WHERE upper(btrim(coalesce(status, ''))) = 'TITULAR'
  AND (
    coalesce(holder, false) = false
    OR coalesce(departed, false) = true
    OR coalesce(vacant, false) = true
  );

UPDATE people
SET status = 'ASOCIAT'
WHERE coalesce(nullif(btrim(status), ''), '') = ''
  AND coalesce(holder, false) = false
  AND coalesce(departed, false) = false
  AND coalesce(vacant, false) = false;

WITH normalized_people AS (
  SELECT
    p.id,
    p.legacy_person_id,
    lower(btrim(coalesce(p.full_name, ''))) AS k_name,
    lower(btrim(coalesce(p.grade_code, ''))) AS k_grade,
    lower(btrim(coalesce(p.title, ''))) AS k_title,
    lower(btrim(coalesce(p.appointment_code, ''))) AS k_appointment,
    coalesce(p.tenure_years, -1) AS k_tenure,
    lower(btrim(coalesce(p.status, ''))) AS k_status,
    coalesce(p.holder, false) AS k_holder,
    coalesce(p.departed, false) AS k_departed,
    coalesce(p.vacant, false) AS k_vacant
  FROM people p
),
ranked_people AS (
  SELECT
    np.id,
    first_value(np.id) OVER (
      PARTITION BY
        np.k_name,
        np.k_grade,
        np.k_title,
        np.k_appointment,
        np.k_tenure,
        np.k_status,
        np.k_holder,
        np.k_departed,
        np.k_vacant
      ORDER BY
        CASE WHEN np.legacy_person_id IS NOT NULL THEN 0 ELSE 1 END,
        np.id
    ) AS keep_id,
    row_number() OVER (
      PARTITION BY
        np.k_name,
        np.k_grade,
        np.k_title,
        np.k_appointment,
        np.k_tenure,
        np.k_status,
        np.k_holder,
        np.k_departed,
        np.k_vacant
      ORDER BY
        CASE WHEN np.legacy_person_id IS NOT NULL THEN 0 ELSE 1 END,
        np.id
    ) AS rn
  FROM normalized_people np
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
  WITH normalized_people AS (
    SELECT
      p.id,
      p.legacy_person_id,
      lower(btrim(coalesce(p.full_name, ''))) AS k_name,
      lower(btrim(coalesce(p.grade_code, ''))) AS k_grade,
      lower(btrim(coalesce(p.title, ''))) AS k_title,
      lower(btrim(coalesce(p.appointment_code, ''))) AS k_appointment,
      coalesce(p.tenure_years, -1) AS k_tenure,
      lower(btrim(coalesce(p.status, ''))) AS k_status,
      coalesce(p.holder, false) AS k_holder,
      coalesce(p.departed, false) AS k_departed,
      coalesce(p.vacant, false) AS k_vacant
    FROM people p
  )
  SELECT id
  FROM (
    SELECT
      np.id,
      row_number() OVER (
        PARTITION BY
          np.k_name,
          np.k_grade,
          np.k_title,
          np.k_appointment,
          np.k_tenure,
          np.k_status,
          np.k_holder,
          np.k_departed,
          np.k_vacant
        ORDER BY
          CASE WHEN np.legacy_person_id IS NOT NULL THEN 0 ELSE 1 END,
          np.id
      ) AS rn
    FROM normalized_people np
  ) ranked
  WHERE rn > 1
) d
WHERE p.id = d.id;

WITH ranked_positions AS (
  SELECT
    p.id,
    first_value(p.id) OVER (
      PARTITION BY
        p.person_id,
        p.year,
        p.term,
        lower(btrim(coalesce(p.type, ''))),
        lower(btrim(coalesce(p.status, ''))),
        lower(btrim(coalesce(p.grade_code, ''))),
        lower(btrim(coalesce(p.contract_type, ''))),
        coalesce(p.tenure_years, -1),
        lower(btrim(coalesce(p.faculty, '')))
      ORDER BY
        CASE WHEN p.sort_index IS NULL THEN 1 ELSE 0 END,
        p.sort_index,
        p.id
    ) AS keep_id,
    row_number() OVER (
      PARTITION BY
        p.person_id,
        p.year,
        p.term,
        lower(btrim(coalesce(p.type, ''))),
        lower(btrim(coalesce(p.status, ''))),
        lower(btrim(coalesce(p.grade_code, ''))),
        lower(btrim(coalesce(p.contract_type, ''))),
        coalesce(p.tenure_years, -1),
        lower(btrim(coalesce(p.faculty, '')))
      ORDER BY
        CASE WHEN p.sort_index IS NULL THEN 1 ELSE 0 END,
        p.sort_index,
        p.id
    ) AS rn
  FROM positions p
  WHERE p.person_id IS NOT NULL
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
      p.id,
      row_number() OVER (
        PARTITION BY
          p.person_id,
          p.year,
          p.term,
          lower(btrim(coalesce(p.type, ''))),
          lower(btrim(coalesce(p.status, ''))),
          lower(btrim(coalesce(p.grade_code, ''))),
          lower(btrim(coalesce(p.contract_type, ''))),
          coalesce(p.tenure_years, -1),
          lower(btrim(coalesce(p.faculty, '')))
        ORDER BY
          CASE WHEN p.sort_index IS NULL THEN 1 ELSE 0 END,
          p.sort_index,
          p.id
      ) AS rn
    FROM positions p
    WHERE p.person_id IS NOT NULL
  ) ranked
  WHERE rn > 1
) d
WHERE p.id = d.id;
