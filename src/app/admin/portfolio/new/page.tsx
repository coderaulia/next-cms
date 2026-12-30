'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import { AdminShell } from '@/components/AdminShell';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import type { PortfolioProject } from '@/features/cms/types';
import { AdminLoading } from '@/components/admin/AdminLoading';

const PortfolioEditorForm = dynamic(
  () => import('@/components/forms/PortfolioEditorForm').then((module) => module.PortfolioEditorForm),
  {
    loading: () => <AdminLoading label="Loading project editor..." />
  }
);

/** No id yet: the first save creates the project. */
const blankProject: PortfolioProject = {
  id: '',
  title: '',
  summary: '',
  challenge: '',
  solution: '',
  outcome: '',
  clientName: '',
  serviceType: '',
  industry: '',
  projectUrl: '',
  relatedServicePageIds: [],
  coverImage: '',
  gallery: [],
  tags: [],
  featured: false,
  status: 'draft',
  sortOrder: 0,
  publishedAt: null,
  updatedAt: '',
  seo: {
    metaTitle: '',
    metaDescription: '',
    slug: '',
    canonical: '',
    socialImage: '',
    noIndex: false,
    keywords: []
  }
};

function CreatePortfolioProject({ user }: { user: AdminSessionUser }) {
  const [project] = useState<PortfolioProject>(blankProject);

  if (!user.permissions.includes('content:edit')) {
    return (
      <section className="admin-card">
        <p className="admin-subtle">Your role cannot create or edit portfolio projects.</p>
      </section>
    );
  }

  return (
    <PortfolioEditorForm
      initialProject={project}
      isNew
      canPublish={user.permissions.includes('content:publish')}
      canDelete={user.permissions.includes('content:delete')}
    />
  );
}

export default function AdminPortfolioCreatePage() {
  return (
    <AdminShell title="New Portfolio Project" description="Complete content and SEO fields, then save as a draft or publish.">
      {(user) => <CreatePortfolioProject user={user} />}
    </AdminShell>
  );
}
