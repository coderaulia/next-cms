import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

import bundleAnalyzer from '@next/bundle-analyzer';
import createNextIntlPlugin from 'next-intl/plugin';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true'
});

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Changes whenever a file in the folder changes, so browsers fetch the new one (see src/config/template-asset.ts).
function versionOf(path) {
  const folder = new URL(path, import.meta.url);
  if (!existsSync(folder)) return '';
  const hash = createHash('sha256');
  const files = readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`)
    .sort();
  for (const file of files) hash.update(readFileSync(file));
  return hash.digest('hex').slice(0, 10);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  env: {
    NEXT_PUBLIC_TEMPLATES_VERSION: versionOf('./public/templates-static/'),
    NEXT_PUBLIC_INVITATIONS_VERSION: versionOf('./public/invitations/')
  },
  productionBrowserSourceMaps: false,
  experimental: {
    // Limit parallel build workers. Each one holds its own database pool while prerendering, and
    // build containers often expose many CPUs, which can exhaust a managed pooler (EMAXCONNSESSION).
    cpus: 2,
    optimizePackageImports: ['lucide-react'],
    // Inline CSS into the HTML to remove the render-blocking stylesheet
    // request (~1.3s on mobile). CSP already allows style-src unsafe-inline.
    inlineCss: true
  },
  webpack: (config) => {
    // Suppress dynamic ESM cache invalidation warnings inside next-intl's format extractor
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      /Parsing of .*next-intl.* for build dependencies failed/,
      {
        message: /Build dependencies behind this expression are ignored/
      }
    ];
    return config;
  }
};

export default withBundleAnalyzer(withNextIntl(nextConfig));
