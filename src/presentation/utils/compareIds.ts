/**
 * Utility function to safely compare IDs that might be strings or numbers
 * Converts both to strings for comparison to handle mixed types
 */
export function compareIds(id1: string | number | undefined, id2: string | number | undefined): boolean {
  if (id1 === undefined || id2 === undefined) {
    return false;
  }
  
  // Convert both to strings for consistent comparison
  return String(id1) === String(id2);
}

/**
 * Check if a user is the owner/registrar of a resource
 */
export function isUserOwner(
  userId: string | number | undefined,
  ownerId: string | number | undefined
): boolean {
  return compareIds(userId, ownerId);
}