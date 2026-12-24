/** Set in next.config.mjs from the contents of public/templates-static. */
const version = process.env.NEXT_PUBLIC_TEMPLATES_VERSION;

/**
 * Browsers keep template pictures for a week, so a redesign that reuses a filename would keep showing the old one.
 * The version in the address changes whenever a template file changes. Other addresses are returned as they are.
 */
export const templateAsset = <T extends string | undefined>(path: T) =>
  path && version && path.startsWith('/templates-static/') ? `${path}?v=${version}` : path;
