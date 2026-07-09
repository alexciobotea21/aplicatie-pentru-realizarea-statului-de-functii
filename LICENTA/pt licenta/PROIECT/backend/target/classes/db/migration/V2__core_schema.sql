-- PEOPLE
CREATE TABLE IF NOT EXISTS people(
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  grade_code VARCHAR(10),
  title VARCHAR(50),
  status VARCHAR(20) DEFAULT 'TITULAR'
);

-- POSITIONS
CREATE TABLE IF NOT EXISTS positions(
  id BIGSERIAL PRIMARY KEY,
  year INT NOT NULL,
  term INT NOT NULL DEFAULT 0,
  type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'OCUPAT',
  grade_code VARCHAR(10),
  person_id BIGINT REFERENCES people(id)
);

-- COURSES
CREATE TABLE IF NOT EXISTS courses(
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(30),
  name VARCHAR(200) NOT NULL,
  cycle VARCHAR(5),
  language VARCHAR(5) DEFAULT 'RO'
);

-- WORKLOADS
CREATE TABLE IF NOT EXISTS workloads(
  id BIGSERIAL PRIMARY KEY,
  course_id BIGINT REFERENCES courses(id),
  program VARCHAR(50),
  year_of_study INT,
  series VARCHAR(20),
  groups INT DEFAULT 0,
  subgroups INT DEFAULT 0,
  students INT DEFAULT 0,
  sem INT NOT NULL,
  hrs_c_week NUMERIC(5,2) DEFAULT 0,
  hrs_s_week NUMERIC(5,2) DEFAULT 0,
  hrs_l_week NUMERIC(5,2) DEFAULT 0,
  hrs_p_week NUMERIC(5,2) DEFAULT 0,
  coeff_c NUMERIC(5,2) DEFAULT 1,
  coeff_s NUMERIC(5,2) DEFAULT 1,
  coeff_l NUMERIC(5,2) DEFAULT 1,
  coeff_p NUMERIC(5,2) DEFAULT 1,
  exam_type VARCHAR(5)
);
