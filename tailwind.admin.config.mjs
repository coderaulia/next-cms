import base from './tailwind.config.mjs';

/** Used by src/app/admin/admin.css. Same theme as the public pages, with the classes of the admin. */
const config = {
  ...base,
  content: ['./src/app/admin/**/*.tsx', './src/components/**/*.tsx', './src/features/**/*.{ts,tsx}']
};

export default config;
