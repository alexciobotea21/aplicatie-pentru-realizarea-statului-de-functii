DROP INDEX IF EXISTS ux_workloads_logical;

-- Completeaza atribute lipsa in notele orfane folosind duplicatele mai bogate.
WITH orphan_fill_candidates AS (
  SELECT
    w.id,
    w2.faculty AS faculty_fill,
    w2.program AS program_fill,
    w2.year_of_study AS year_fill,
    w2.students AS students_fill,
    w2.total_hours AS total_fill,
    ROW_NUMBER() OVER (
      PARTITION BY w.id
      ORDER BY
        (CASE WHEN w2.year_of_study IS NOT NULL THEN 1 ELSE 0 END) DESC,
        (CASE WHEN NULLIF(BTRIM(w2.faculty), '') IS NOT NULL THEN 1 ELSE 0 END) DESC,
        (CASE WHEN NULLIF(BTRIM(w2.program), '') IS NOT NULL THEN 1 ELSE 0 END) DESC,
        (CASE WHEN w2.students IS NOT NULL THEN 1 ELSE 0 END) DESC,
        (CASE WHEN w2.total_hours IS NOT NULL THEN 1 ELSE 0 END) DESC,
        w2.id ASC
    ) AS rn
  FROM workloads w
  JOIN workloads w2
    ON w2.id <> w.id
   AND w.course_id IS NULL
   AND w2.course_id IS NULL
   AND COALESCE(NULLIF(BTRIM(w2.series), ''), '') = COALESCE(NULLIF(BTRIM(w.series), ''), '')
   AND COALESCE(w2.sem, -1) = COALESCE(w.sem, -1)
   AND COALESCE(w2.groups, 0) = COALESCE(w.groups, 0)
   AND COALESCE(w2.subgroups, 0) = COALESCE(w.subgroups, 0)
   AND COALESCE(w2.hrs_c_week, 0) = COALESCE(w.hrs_c_week, 0)
   AND COALESCE(w2.hrs_s_week, 0) = COALESCE(w.hrs_s_week, 0)
   AND COALESCE(w2.hrs_l_week, 0) = COALESCE(w.hrs_l_week, 0)
   AND COALESCE(w2.hrs_p_week, 0) = COALESCE(w.hrs_p_week, 0)
  WHERE
    w.year_of_study IS NULL
    OR NULLIF(BTRIM(w.faculty), '') IS NULL
    OR NULLIF(BTRIM(w.program), '') IS NULL
    OR w.students IS NULL
    OR w.total_hours IS NULL
),
best_orphan_fill AS (
  SELECT * FROM orphan_fill_candidates WHERE rn = 1
)
UPDATE workloads w
SET
  faculty = COALESCE(NULLIF(BTRIM(w.faculty), ''), best_orphan_fill.faculty_fill),
  program = COALESCE(NULLIF(BTRIM(w.program), ''), best_orphan_fill.program_fill),
  year_of_study = COALESCE(w.year_of_study, best_orphan_fill.year_fill),
  students = COALESCE(w.students, best_orphan_fill.students_fill),
  total_hours = COALESCE(w.total_hours, best_orphan_fill.total_fill)
FROM best_orphan_fill
WHERE w.id = best_orphan_fill.id;

-- Notele vechi cu disciplina=0 primesc disciplina corecta dedusa din an/sem/serie/semnatura de ore.
WITH ranked_candidates AS (
  SELECT
    o.id AS orphan_id,
    v.course_id AS course_id,
    ROW_NUMBER() OVER (
      PARTITION BY o.id
      ORDER BY
        CASE
          WHEN COALESCE(NULLIF(BTRIM(v.series), ''), '') = COALESCE(NULLIF(BTRIM(o.series), ''), '')
            THEN 0
          ELSE 1
        END,
        ABS(COALESCE(v.students, 0) - COALESCE(o.students, 0)),
        v.id ASC
    ) AS rn
  FROM workloads o
  JOIN workloads v
    ON o.course_id IS NULL
   AND v.course_id IS NOT NULL
   AND REGEXP_REPLACE(LOWER(COALESCE(NULLIF(BTRIM(v.faculty), ''), '')), '[^[:alnum:]]', '', 'g')
       = REGEXP_REPLACE(LOWER(COALESCE(NULLIF(BTRIM(o.faculty), ''), '')), '[^[:alnum:]]', '', 'g')
   AND COALESCE(v.year_of_study, -1) = COALESCE(o.year_of_study, -1)
   AND COALESCE(v.sem, -1) = COALESCE(o.sem, -1)
   AND COALESCE(v.groups, 0) = COALESCE(o.groups, 0)
   AND COALESCE(v.subgroups, 0) = COALESCE(o.subgroups, 0)
   AND COALESCE(v.hrs_c_week, 0) = COALESCE(o.hrs_c_week, 0)
   AND COALESCE(v.hrs_s_week, 0) = COALESCE(o.hrs_s_week, 0)
   AND COALESCE(v.hrs_l_week, 0) = COALESCE(o.hrs_l_week, 0)
   AND COALESCE(v.hrs_p_week, 0) = COALESCE(o.hrs_p_week, 0)
),
orphan_course_candidates AS (
  SELECT orphan_id, course_id
  FROM ranked_candidates
  WHERE rn = 1
)
UPDATE workloads o
SET course_id = c.course_id
FROM orphan_course_candidates c
WHERE o.id = c.orphan_id
  AND o.course_id IS NULL;

-- Dupa normalizare, multe note devin duplicate logice. Mutam alocarile pe un rand canonic.
WITH ranked_workloads AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY
        course_id,
        REGEXP_REPLACE(LOWER(COALESCE(NULLIF(BTRIM(faculty), ''), '')), '[^[:alnum:]]', '', 'g'),
        REGEXP_REPLACE(LOWER(COALESCE(NULLIF(BTRIM(program), ''), '')), '[^[:alnum:]]', '', 'g'),
        COALESCE(year_of_study, -1),
        COALESCE(NULLIF(BTRIM(series), ''), ''),
        COALESCE(sem, -1),
        COALESCE(students, 0),
        COALESCE(groups, 0),
        COALESCE(subgroups, 0),
        COALESCE(hrs_c_week, 0),
        COALESCE(hrs_s_week, 0),
        COALESCE(hrs_l_week, 0),
        COALESCE(hrs_p_week, 0),
        COALESCE(coeff_c, 1),
        COALESCE(coeff_s, 1),
        COALESCE(coeff_l, 1),
        COALESCE(coeff_p, 1),
        COALESCE(NULLIF(BTRIM(exam_type), ''), ''),
        COALESCE(total_hours, 0)
    ) AS keep_id
  FROM workloads
),
workloads_to_merge AS (
  SELECT id AS old_id, keep_id
  FROM ranked_workloads
  WHERE id <> keep_id
),
updated_allocations AS (
  UPDATE allocations a
  SET workload_id = m.keep_id
  FROM workloads_to_merge m
  WHERE a.workload_id = m.old_id
  RETURNING a.id
)
DELETE FROM workloads w
USING workloads_to_merge m
WHERE w.id = m.old_id;

WITH ranked_allocations AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY
        position_id,
        workload_id,
        COALESCE(activity_type, ''),
        sem,
        weekly_conv
    ) AS keep_id
  FROM allocations
),
allocations_to_delete AS (
  SELECT id
  FROM ranked_allocations
  WHERE id <> keep_id
)
DELETE FROM allocations a
USING allocations_to_delete d
WHERE a.id = d.id;

CREATE UNIQUE INDEX ux_workloads_logical
ON workloads (
  course_id,
  REGEXP_REPLACE(LOWER(COALESCE(NULLIF(BTRIM(faculty), ''), '')), '[^[:alnum:]]', '', 'g'),
  REGEXP_REPLACE(LOWER(COALESCE(NULLIF(BTRIM(program), ''), '')), '[^[:alnum:]]', '', 'g'),
  COALESCE(year_of_study, -1),
  COALESCE(NULLIF(BTRIM(series), ''), ''),
  COALESCE(sem, -1),
  COALESCE(students, 0),
  COALESCE(groups, 0),
  COALESCE(subgroups, 0),
  COALESCE(hrs_c_week, 0),
  COALESCE(hrs_s_week, 0),
  COALESCE(hrs_l_week, 0),
  COALESCE(hrs_p_week, 0),
  COALESCE(coeff_c, 1),
  COALESCE(coeff_s, 1),
  COALESCE(coeff_l, 1),
  COALESCE(coeff_p, 1),
  COALESCE(NULLIF(BTRIM(exam_type), ''), ''),
  COALESCE(total_hours, 0)
);
