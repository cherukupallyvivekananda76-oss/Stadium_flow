// ─────────────────────────────────────────────────────────────────
// utils/adminDetection.ts — Helper to detect admin users on login
// ─────────────────────────────────────────────────────────────────

/**
 * Determines if a user email should be treated as an admin.
 * Checks against NEXT_PUBLIC_ADMIN_EMAIL_DOMAINS env var.
 * 
 * Format: comma-separated email domains or exact emails
 * Examples:
 *   - "stadium.local,admin@stadium.com" → admin users from stadium.local domain or exact match
 *   - "admin@company.com" → only admin@company.com is admin
 */
export function isAdminEmail(email: string): boolean {
  const adminDomainsEnv = process.env.NEXT_PUBLIC_ADMIN_EMAIL_DOMAINS || '';

  if (!adminDomainsEnv.trim()) {
    return false;
  }

  const adminEntries = adminDomainsEnv
    .split(',')
    .map((e) => e.trim().toLowerCase());
  const normalizedEmail = email.toLowerCase();

  return adminEntries.some((entry) => {
    // Exact email match (e.g., "admin@company.com")
    if (entry.includes('@')) {
      return normalizedEmail === entry;
    }

    // Domain match (e.g., "gmail.com" matches "user@gmail.com")
    const domain = `@${entry}`;
    return normalizedEmail.endsWith(domain);
  });
}
