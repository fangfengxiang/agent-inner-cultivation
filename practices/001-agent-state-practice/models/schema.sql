-- 教学草案，不是已部署数据库迁移。run 为当前权威；events 为审计及投影。
CREATE TABLE agent_run (
  tenant_id text NOT NULL, run_id text NOT NULL, session_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('queued','running','waiting','succeeded','failed','cancelled')),
  wait_reason text, version bigint NOT NULL DEFAULT 0, last_event_seq bigint NOT NULL DEFAULT 0,
  lease_epoch bigint NOT NULL DEFAULT 0, lease_until timestamptz,
  state jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, run_id)
);
CREATE TABLE run_event (
  tenant_id text NOT NULL, run_id text NOT NULL, seq bigint NOT NULL,
  event_type text NOT NULL, schema_version int NOT NULL DEFAULT 1,
  payload jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id,run_id,seq),
  FOREIGN KEY (tenant_id,run_id) REFERENCES agent_run(tenant_id,run_id)
);
CREATE TABLE action_invocation (
  tenant_id text NOT NULL, run_id text NOT NULL, invocation_id text NOT NULL,
  operation text NOT NULL, idempotency_key text NOT NULL,
  status text NOT NULL CHECK (status IN ('prepared','unknown','succeeded','failed')),
  input_ref text NOT NULL, result_ref text,
  PRIMARY KEY (tenant_id,run_id,invocation_id),
  UNIQUE (tenant_id,operation,idempotency_key),
  FOREIGN KEY (tenant_id,run_id) REFERENCES agent_run(tenant_id,run_id)
);
-- 提交事务：检查预期 version、当前 fencing epoch、有效 lease（如启用）；
-- 更新 run 状态及版本，分配 seq，写 event 和 invocation 后同事务提交。
-- 更新影响行数为零则回滚并重新读取。外部调用在事务外按稳定业务幂等键进行。
-- 实际权限、RLS、索引、outbox、审批、租约续期与迁移需按场景补充。
