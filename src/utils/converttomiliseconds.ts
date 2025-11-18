export const convertExpiryToMs = (expiry: string): number => {
  const unit = expiry.slice(-1); // Get last character ('d', 'h', 'm', 's')
  const value = parseInt(expiry, 10); // Get numeric part

  const multipliers: Record<string, number> = {
    s: 1000, // Seconds → ms
    m: 60000, // Minutes → ms
    h: 3600000, // Hours → ms
    d: 86400000, // Days → ms
  };

  return value * (multipliers[unit] || 0);
};
