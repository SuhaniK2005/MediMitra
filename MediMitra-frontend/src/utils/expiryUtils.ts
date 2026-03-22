export function getDaysUntilExpiry(expiryDate: string): number {
  const expiry = new Date(expiryDate);
  const today = new Date();
  const diff = expiry.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
export function getExpiryStatus(daysLeft: number): 'valid' | 'warning' | 'expired' {
  if (daysLeft <= 0) return 'expired';
  if (daysLeft <= 30) return 'warning';
  return 'valid';
}
