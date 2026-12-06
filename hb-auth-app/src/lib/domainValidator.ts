import { ALLOWED_DOMAINS } from '../constants/auth';

/**
 * Validates that an email address belongs strictly to one of the configured allowed domains.
 */
export function isAllowedDomain(email?: string | null): boolean {
  if (!email) {
    return false;
  }

  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');

  if (parts.length !== 2 || parts[0].length === 0) {
    return false;
  }

  return ALLOWED_DOMAINS.some((domain) => domain.toLowerCase() === parts[1]);
}
