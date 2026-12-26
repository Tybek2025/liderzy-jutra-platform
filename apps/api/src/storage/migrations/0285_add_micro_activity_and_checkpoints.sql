ALTER TABLE "lessons" ADD COLUMN IF NOT EXISTS "micro_activity_config" jsonb;
ALTER TABLE "lessons" ADD COLUMN IF NOT EXISTS "interactive_checkpoints" jsonb;
