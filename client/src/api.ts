// Static-host build (Vercel / Render / Railway): there is no backend server.
// Every call rejects immediately so the app falls back to its built-in
// localStorage + share-link mode without making dead network requests.

const unavailable = (): Promise<never> =>
  Promise.reject(new Error("Static hosting mode: no backend server"));

export const api = {
  listWishes: (..._args: unknown[]) => unavailable(),
  getSettings: (..._args: unknown[]) => unavailable(),
  listTemplates: (..._args: unknown[]) => unavailable(),
  verifyAdminPassword: (..._args: unknown[]) => unavailable(),
  getWish: (..._args: unknown[]) => unavailable(),
  createWish: (..._args: unknown[]) => unavailable(),
  updateWish: (..._args: unknown[]) => unavailable(),
  deleteWish: (..._args: unknown[]) => unavailable(),
  duplicateWish: (..._args: unknown[]) => unavailable(),
  updateSettings: (..._args: unknown[]) => unavailable(),
  createTemplate: (..._args: unknown[]) => unavailable(),
  deleteTemplate: (..._args: unknown[]) => unavailable(),
};
