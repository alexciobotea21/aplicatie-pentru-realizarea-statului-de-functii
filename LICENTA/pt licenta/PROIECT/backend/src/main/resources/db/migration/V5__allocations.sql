-- Alocări de ore convenționale pe post
CREATE TABLE IF NOT EXISTS allocations(
  id BIGSERIAL PRIMARY KEY,
  position_id BIGINT NOT NULL REFERENCES positions(id) ON DELETE CASCADE,
  workload_id BIGINT NOT NULL REFERENCES workloads(id) ON DELETE CASCADE,
  activity_type VARCHAR(10) NOT NULL,              -- C/S/L/P
  weekly_conv NUMERIC(6,2) NOT NULL DEFAULT 0,     -- ore conv/săpt.
  sem INT NOT NULL,                                 -- 1 sau 2
  created_at TIMESTAMP DEFAULT now()
);

-- Indexuri utile
CREATE INDEX IF NOT EXISTS idx_alloc_pos ON allocations(position_id);
CREATE INDEX IF NOT EXISTS idx_alloc_wl  ON allocations(workload_id);
