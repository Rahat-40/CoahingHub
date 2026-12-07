export const APP_ORIGIN = String(import.meta.env.PUBLIC_APP_URL || 'http://localhost:5173').replace(/\/$/, '');
export const links = { signup: `${APP_ORIGIN}/signup`, findWorkspace: `${APP_ORIGIN}/find-workspace` };
/** Release builds (`npm run build:release`) drop the dashed placeholder outline. */
export const RELEASE = import.meta.env.PUBLIC_RELEASE === '1';
