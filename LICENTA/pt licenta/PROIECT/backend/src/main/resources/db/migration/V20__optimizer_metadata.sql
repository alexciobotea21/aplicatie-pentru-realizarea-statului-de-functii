ALTER TABLE positions
  ADD COLUMN IF NOT EXISTS generated_by_optimizer BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE allocations
  ADD COLUMN IF NOT EXISTS allocation_source VARCHAR(16) NOT NULL DEFAULT 'MANUAL';

UPDATE allocations a
SET allocation_source = 'AUTO'
FROM positions p
WHERE a.position_id = p.id
  AND (
    UPPER(COALESCE(p.type, '')) = 'VACANT'
    OR UPPER(COALESCE(p.status, '')) = 'VACANT'
  )
  AND COALESCE(a.allocation_source, 'MANUAL') <> 'AUTO';
