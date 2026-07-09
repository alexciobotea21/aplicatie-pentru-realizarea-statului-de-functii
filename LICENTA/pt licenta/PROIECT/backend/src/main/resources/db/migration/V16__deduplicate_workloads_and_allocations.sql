-- Completeaza atribute lipsa din workload-uri folosind randuri echivalente mai bogate
WITH fill_candidates AS (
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
   AND w2.course_id = w.course_id
   AND COALESCE(NULLIF(BTRIM(w2.series), ''), '') = COALESCE(NULLIF(BTRIM(w.series), ''), '')
   AND COALESCE(w2.sem, -1) = COALESCE(w.sem, -1)
   AND COALESCE(w2.groups, 0) = COALESCE(w.groups, 0)
   AND COALESCE(w2.subgroups, 0) = COALESCE(w.subgroups, 0)
   AND COALESCE(w2.hrs_c_week, 0) = COALESCE(w.hrs_c_week, 0)
   AND COALESCE(w2.hrs_s_week, 0) = COALESCE(w.hrs_s_week, 0)
   AND COALESCE(w2.hrs_l_week, 0) = COALESCE(w.hrs_l_week, 0)
   AND COALESCE(w2.hrs_p_week, 0) = COALESCE(w.hrs_p_week, 0)
   AND COALESCE(w2.coeff_c, 1) = COALESCE(w.coeff_c, 1)
   AND COALESCE(w2.coeff_s, 1) = COALESCE(w.coeff_s, 1)
   AND COALESCE(w2.coeff_l, 1) = COALESCE(w.coeff_l, 1)
   AND COALESCE(w2.coeff_p, 1) = COALESCE(w.coeff_p, 1)
   AND COALESCE(NULLIF(BTRIM(w2.exam_type), ''), '') = COALESCE(NULLIF(BTRIM(w.exam_type), ''), '')
  WHERE
    w.year_of_study IS NULL
    OR NULLIF(BTRIM(w.faculty), '') IS NULL
    OR NULLIF(BTRIM(w.program), '') IS NULL
    OR w.students IS NULL
    OR w.total_hours IS NULL
),
best_fill AS (
  SELECT * FROM fill_candidates WHERE rn = 1
)
UPDATE workloads w
SET
  faculty = COALESCE(NULLIF(BTRIM(w.faculty), ''), best_fill.faculty_fill),
  program = COALESCE(NULLIF(BTRIM(w.program), ''), best_fill.program_fill),
  year_of_study = COALESCE(w.year_of_study, best_fill.year_fill),
  students = COALESCE(w.students, best_fill.students_fill),
  total_hours = COALESCE(w.total_hours, best_fill.total_fill)
FROM best_fill
WHERE w.id = best_fill.id;

-- Reasociaza workload-urile duplicate la un rand canonic
WITH ranked_workloads AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY
        course_id,
        COALESCE(NULLIF(BTRIM(faculty), ''), ''),
        COALESCE(NULLIF(BTRIM(program), ''), ''),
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
)
UPDATE allocations a
SET workload_id = workloads_to_merge.keep_id
FROM workloads_to_merge
WHERE a.workload_id = workloads_to_merge.old_id;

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

WITH ranked_workloads AS (
  SELECT
    id,
    MIN(id) OVER (
      PARTITION BY
        course_id,
        COALESCE(NULLIF(BTRIM(faculty), ''), ''),
        COALESCE(NULLIF(BTRIM(program), ''), ''),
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
workloads_to_delete AS (
  SELECT id
  FROM ranked_workloads
  WHERE id <> keep_id
)
DELETE FROM workloads w
USING workloads_to_delete d
WHERE w.id = d.id;

CREATE UNIQUE INDEX IF NOT EXISTS ux_workloads_logical
ON workloads (
  course_id,
  COALESCE(NULLIF(BTRIM(faculty), ''), ''),
  COALESCE(NULLIF(BTRIM(program), ''), ''),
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

CREATE UNIQUE INDEX IF NOT EXISTS ux_allocations_logical
ON allocations (
  position_id,
  workload_id,
  activity_type,
  sem,
  weekly_conv
);
