/**
 * Public pages that open with a full-bleed dark banner (homepage hero or PageHero).
 * On these the header starts transparent with white text, and the layout adds no top padding.
 */
const DARK_HERO = [/^\/$/, /^\/sermons(\/[^/]+)?\/?$/, /^\/events(\/[^/]+)?\/?$/, /^\/contact\/?$/, /^\/about\/?$/];

export const hasDarkHero = (pathname: string) => DARK_HERO.some((re) => re.test(pathname));
