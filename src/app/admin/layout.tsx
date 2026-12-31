import type { Metadata } from 'next';

import './admin.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** Lets admins add the admin to their Home Screen, which an iPhone needs before it can show alerts. */
export const metadata: Metadata = {
  manifest: '/admin.webmanifest',
  appleWebApp: { capable: true, title: 'Vanaila Admin' },
  icons: { icon: '/admin-icons/icon-192.png', apple: '/admin-icons/apple-touch-icon.png' }
};

export default function AdminLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
