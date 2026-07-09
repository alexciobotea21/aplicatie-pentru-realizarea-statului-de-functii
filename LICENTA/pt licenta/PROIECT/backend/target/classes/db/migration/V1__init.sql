CREATE TABLE rules (
  id BIGSERIAL PRIMARY KEY,
  scope VARCHAR(50) NOT NULL,
  key   VARCHAR(100) NOT NULL,
  value VARCHAR(100) NOT NULL,
  note  TEXT
);

INSERT INTO rules(scope,key,value,note) VALUES
('global','weeks_per_sem','14','Nr. săptămâni didactice per semestru'),
('conversion','conv_course_RO','2','1h curs fizic RO = 2h conv'),
('conversion','conv_course_LS','2.5','1h curs fizic LS = 2.5h conv'),
('conversion','conv_sem_lab_proj_RO','1','1h S/L/P fizic RO = 1h conv'),
('limits','max_vacant_weekly','16','Vacant max 16h/săpt. conv'),
('targets','weekly_prof','9','Țintă ore conv/săpt. profesor'),
('targets','weekly_conf','10','Țintă ore conv/săpt. conferențiar'),
('targets','weekly_sl','12','Țintă ore conv/săpt. ș.l./lector'),
('targets','weekly_asist','12','Țintă ore conv/săpt. asistent'),
('research','year_prof','344','Ore/an cercetare prof/conf/sl/lector'),
('research','year_asist','172','Ore/an cercetare asistent');

CREATE TABLE grades(
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL
);

INSERT INTO grades(code,name) VALUES
('PROF','Profesor'),
('CONF','Conferențiar'),
('SL','Șef lucrări / Lector'),
('AS','Asistent');
