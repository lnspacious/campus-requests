// Only fixed descriptions are logged: driver messages can contain credentials.
export function databaseErrorHint(error) {
  const hints = {
    '28P01': 'Database authentication failed. Copy a fresh connection URL from Neon Connect.',
    '28000': 'Database authorization failed. Check the role and connection settings in Neon.',
    '3D000': 'Database does not exist. Copy the URL for the correct Neon database.',
    '42501': 'Database role lacks permission to create or access the requests table.',
    ENOTFOUND: 'Database hostname could not be resolved. Check the hostname in DATABASE_URL.',
    EAI_AGAIN: 'Temporary database DNS failure. Retry the deployment.',
    ECONNREFUSED: 'Database connection refused. Check the endpoint and port.',
    ETIMEDOUT: 'Database connection timed out. Check Neon availability and network access rules.',
    ERR_INVALID_URL: 'DATABASE_URL is not a valid URL. Paste only the postgresql:// connection string.',
    SELF_SIGNED_CERT_IN_CHAIN: 'Database TLS certificate could not be verified. Check the endpoint and certificate configuration.',
    UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'Database TLS certificate could not be verified. Check the endpoint and certificate configuration.',
    CERT_HAS_EXPIRED: 'Database TLS certificate has expired.',
    ERR_TLS_CERT_ALTNAME_INVALID: 'Database hostname does not match its TLS certificate.'
  };
  return Object.hasOwn(hints, error?.code) ? hints[error.code] : 'Connection or schema setup failed. Check the Neon connection URL, database availability, TLS, and role permissions.';
}

export function validateDatabaseUrl(value) {
  try {
    const url = new URL(value);
    if (!/^postgres(ql)?:$/.test(url.protocol) || !url.hostname || url.pathname.length < 2 || value !== value.trim()) throw new Error();
  } catch {
    throw Object.assign(new Error('Invalid database URL'), { code: 'ERR_INVALID_URL' });
  }
}
