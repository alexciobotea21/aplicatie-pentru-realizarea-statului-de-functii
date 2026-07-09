UPDATE people
SET grade_code = CASE upper(btrim(coalesce(grade_code, '')))
  WHEN 'PROF' THEN 'Prof.'
  WHEN 'PROF.' THEN 'Prof.'
  WHEN 'CONF' THEN 'Conf.'
  WHEN 'CONF.' THEN 'Conf.'
  WHEN 'SL' THEN 'S.l.'
  WHEN 'S.L' THEN 'S.l.'
  WHEN 'S.L.' THEN 'S.l.'
  WHEN 'AS' THEN 'Asist.'
  WHEN 'AS.' THEN 'Asist.'
  WHEN 'ASIST' THEN 'Asist.'
  WHEN 'ASIST.' THEN 'Asist.'
  WHEN 'ASISTENT' THEN 'Asist.'
  WHEN 'ASISTENT.' THEN 'Asist.'
  ELSE grade_code
END
WHERE grade_code IS NOT NULL;

UPDATE people
SET appointment_code = CASE upper(btrim(coalesce(appointment_code, '')))
  WHEN 'PROF' THEN 'Prof.'
  WHEN 'PROF.' THEN 'Prof.'
  WHEN 'CONF' THEN 'Conf.'
  WHEN 'CONF.' THEN 'Conf.'
  WHEN 'SL' THEN 'S.l.'
  WHEN 'S.L' THEN 'S.l.'
  WHEN 'S.L.' THEN 'S.l.'
  WHEN 'AS' THEN 'Asist.'
  WHEN 'AS.' THEN 'Asist.'
  WHEN 'ASIST' THEN 'Asist.'
  WHEN 'ASIST.' THEN 'Asist.'
  WHEN 'ASISTENT' THEN 'Asist.'
  WHEN 'ASISTENT.' THEN 'Asist.'
  ELSE appointment_code
END
WHERE appointment_code IS NOT NULL;

UPDATE positions
SET grade_code = CASE upper(btrim(coalesce(grade_code, '')))
  WHEN 'PROF' THEN 'Prof.'
  WHEN 'PROF.' THEN 'Prof.'
  WHEN 'CONF' THEN 'Conf.'
  WHEN 'CONF.' THEN 'Conf.'
  WHEN 'SL' THEN 'S.l.'
  WHEN 'S.L' THEN 'S.l.'
  WHEN 'S.L.' THEN 'S.l.'
  WHEN 'AS' THEN 'Asist.'
  WHEN 'AS.' THEN 'Asist.'
  WHEN 'ASIST' THEN 'Asist.'
  WHEN 'ASIST.' THEN 'Asist.'
  WHEN 'ASISTENT' THEN 'Asist.'
  WHEN 'ASISTENT.' THEN 'Asist.'
  ELSE grade_code
END
WHERE grade_code IS NOT NULL;
