/**
 * The church's own photos that workers can pick in the dashboard (files in website/public/assets).
 * These addresses never change between versions of the site, so they are safe to save in the database.
 * (Files imported from src/assets get a new name on every build, so they must not be saved.)
 */
const MAIN = ['im1', 'im2', 'im3', 'im4', 'im5', 'im6', 'im7'].map((n) => `/assets/${n}.jpeg`);
const MORE = ['a', 'as', 'd', 'e', 'ed', 'eeds', 'j', 'k', 'l', 'lm', 'm', 'photo-2026-10-18', 'plk', 'pm', 'r'].map((n) => `/assets/photos/${n}.jpeg`);

export const CHURCH_PHOTOS = [...MAIN, ...MORE];
export const SERVICE_VIDEO = '/assets/service-clip.mp4';
