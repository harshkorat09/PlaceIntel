const EXAMPLE_JWT_SECRET = 'replace-with-a-random-secret-of-at-least-32-characters';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === EXAMPLE_JWT_SECRET || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with a random value of at least 32 characters.');
  }
  return secret;
}
