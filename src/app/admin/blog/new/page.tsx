'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import { AdminShell } from '@/components/AdminShell';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import type { BlogPost } from '@/features/cms/types';
import { AdminLoading } from '@/components/admin/AdminLoading';

const BlogEditorForm = dynamic(
  () => import('@/components/forms/BlogEditorForm').then((module) => module.BlogEditorForm),
  {
    loading: () => <AdminLoading label="Loading post editor..." />
  }
);

/** No id yet: the first save creates the post. */
const blankPost: BlogPost = {
  id: '',
  title: '',
  excerpt: '',
  content: '',
  author: '',
  categoryId: null,
  tags: [],
  coverImage: '',
  status: 'draft',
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

function CreateBlogPost({ user }: { user: AdminSessionUser }) {
  const [post] = useState<BlogPost>({ ...blankPost, author: user.displayName || 'Admin' });

  if (!user.permissions.includes('content:edit')) {
    return (
      <section className="admin-card">
        <p className="admin-subtle">Your role cannot create or edit blog posts.</p>
      </section>
    );
  }

  return (
    <BlogEditorForm
      initialPost={post}
      isNew
      canPublish={user.permissions.includes('content:publish')}
      canDelete={user.permissions.includes('content:delete')}
      currentUser={user}
    />
  );
}

export default function AdminBlogCreatePage() {
  return (
    <AdminShell title="New Post" description="Complete content and SEO fields, then save as a draft or publish.">
      {(user) => <CreateBlogPost user={user} />}
    </AdminShell>
  );
}
