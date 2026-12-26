import base from './tailwind.config.mjs';

/** Used by src/app/admin/admin.css. Same theme as the public pages, with the classes of the admin. */
const config = {
  ...base,
  // The admin has no dark version: without this, dark: classes follow the phone's own setting.
  darkMode: 'selector',
  content: ['./src/app/admin/**/*.tsx', './src/components/**/*.tsx', './src/features/**/*.{ts,tsx}']
};

export default config;
