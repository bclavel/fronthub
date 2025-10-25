/**
 * Avatar initial generation utility for user profiles
 * Generates two-letter initials from firstName and lastName, or email as fallback
 */

/**
 * Generates avatar initials from user's firstName and lastName
 * Falls back to email if firstName and lastName are not provided
 *
 * @param firstName - User's first name (optional)
 * @param lastName - User's last name (optional)
 * @param email - User's email address (required fallback)
 * @returns Two-letter uppercase initial string (e.g., "JD" for "John Doe")
 *
 * @example
 * generateAvatarInitial("John", "Doe", "john@example.com") // Returns "JD"
 * generateAvatarInitial("John", "", "john@example.com") // Returns "JO"
 * generateAvatarInitial("", "Doe", "test@example.com") // Returns "DO"
 * generateAvatarInitial("", "", "test@example.com") // Returns "TE"
 */
export function generateAvatarInitial(
  firstName: string,
  lastName: string,
  email: string
): string {
  // Trim and clean inputs
  const cleanFirstName = firstName?.trim() || '';
  const cleanLastName = lastName?.trim() || '';
  const cleanEmail = email?.trim() || '';

  // Case 1: Both firstName and lastName provided
  if (cleanFirstName && cleanLastName) {
    return `${cleanFirstName[0]}${cleanLastName[0]}`.toUpperCase();
  }

  // Case 2: Only firstName provided
  if (cleanFirstName) {
    return cleanFirstName.substring(0, 2).toUpperCase();
  }

  // Case 3: Only lastName provided
  if (cleanLastName) {
    return cleanLastName.substring(0, 2).toUpperCase();
  }

  // Case 4: Fallback to email
  return cleanEmail.substring(0, 2).toUpperCase();
}
