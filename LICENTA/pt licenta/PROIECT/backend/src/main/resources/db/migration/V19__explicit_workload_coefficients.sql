ALTER TABLE workloads
  ADD COLUMN IF NOT EXISTS coeff_language NUMERIC(5,2);

ALTER TABLE workloads
  ADD COLUMN IF NOT EXISTS coeff_extra NUMERIC(5,2);

WITH legacy_factor AS (
  SELECT
    w.id,
    CASE
      WHEN UPPER(COALESCE(c.language, 'RO')) IN ('LS', 'EN', 'E', 'FR', 'F', 'DE', 'GER', 'G') THEN 2.5
      ELSE 2
    END AS course_factor,
    CASE
      WHEN UPPER(COALESCE(c.language, 'RO')) IN ('LS', 'EN', 'E', 'FR', 'F', 'DE', 'GER', 'G') THEN 1.25
      ELSE 1
    END AS other_factor
  FROM workloads w
  LEFT JOIN courses c ON c.id = w.course_id
)
UPDATE workloads w
SET
  coeff_c = COALESCE(w.coeff_c, 1) * lf.course_factor,
  coeff_s = COALESCE(w.coeff_s, 1) * lf.other_factor,
  coeff_l = COALESCE(w.coeff_l, 1) * lf.other_factor,
  coeff_p = COALESCE(w.coeff_p, 1) * lf.other_factor,
  coeff_language = 1,
  coeff_extra = 1
FROM legacy_factor lf
WHERE w.id = lf.id
  AND w.coeff_language IS NULL
  AND w.coeff_extra IS NULL;

UPDATE workloads
SET coeff_language = 1
WHERE coeff_language IS NULL;

UPDATE workloads
SET coeff_extra = 1
WHERE coeff_extra IS NULL;
