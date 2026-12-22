export const isValidLuminaURL = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.hostname.endsWith('luminaofsol.com') || parsed.hostname === 'luminaofsol.com';
  } catch {
    return false;
  }
};
