DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'oauth_identities'::regclass
      AND conname = 'oauth_identities_provider_check'
      AND pg_get_constraintdef(oid) LIKE '%discord%'
  ) THEN
    ALTER TABLE oauth_identities DROP CONSTRAINT IF EXISTS oauth_identities_provider_check;
    ALTER TABLE oauth_identities ADD CONSTRAINT oauth_identities_provider_check
      CHECK (provider IN ('google', 'facebook', 'apple', 'github', 'discord'));
  END IF;
END $$;
