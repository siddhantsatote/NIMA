/**
 * Extract the trailing Pass ID from a QR payload like "NIMA|NIMA POWER 2026|NIMA-ABC123"
 * or return the trimmed input when a raw Pass ID is provided.
 */
export function extractPassId(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('|')) {
    const parts = trimmed
      .split('|')
      .map((part) => part.trim())
      .filter(Boolean);
    return parts[parts.length - 1] || '';
  }
  return trimmed;
}

/**
 * Build a normalized scan payload from a Firestore registration document.
 */
export function buildScanRecord(attendee, fallbackPassId) {
  return {
    passId: attendee.id || fallbackPassId,
    name: attendee.name || '',
    email: attendee.email || '',
    phone: attendee.phone || '',
    org: attendee.org || '',
    role: attendee.role || '',
    stall: attendee.stall || '',
    type: attendee.type || 'Visitor',
    registeredDate: attendee.date || '',
    scannedAt: new Date().toISOString(),
  };
}
