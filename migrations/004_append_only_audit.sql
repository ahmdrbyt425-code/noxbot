-- Noxbot migration 004: protect financial and administrative audit records.
-- Corrections must be represented by compensating entries, never by rewriting history.

CREATE OR REPLACE FUNCTION noxbot_reject_append_only_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Append-only table % cannot be changed with %', TG_TABLE_NAME, TG_OP;
  RETURN NULL;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'pool_ledger_no_update_delete') THEN
    CREATE TRIGGER pool_ledger_no_update_delete
    BEFORE UPDATE OR DELETE ON pool_ledger
    FOR EACH ROW EXECUTE FUNCTION noxbot_reject_append_only_mutation();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'pool_ledger_no_truncate') THEN
    CREATE TRIGGER pool_ledger_no_truncate
    BEFORE TRUNCATE ON pool_ledger
    FOR EACH STATEMENT EXECUTE FUNCTION noxbot_reject_append_only_mutation();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'admin_audit_no_update_delete') THEN
    CREATE TRIGGER admin_audit_no_update_delete
    BEFORE UPDATE OR DELETE ON admin_audit_log
    FOR EACH ROW EXECUTE FUNCTION noxbot_reject_append_only_mutation();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'admin_audit_no_truncate') THEN
    CREATE TRIGGER admin_audit_no_truncate
    BEFORE TRUNCATE ON admin_audit_log
    FOR EACH STATEMENT EXECUTE FUNCTION noxbot_reject_append_only_mutation();
  END IF;
END
$$;
