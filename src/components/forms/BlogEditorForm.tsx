'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

import type { BlogPost, Category, SiteSettings } from '@/features/cms/types';
import type { AdminSessionUser } from '@/features/cms/adminTypes';
import { fromDatetimeLocalValue, toDatetimeLocalValue } from '@/features/cms/editorSchedule';
import { formatSavedAtLabel, toFieldErrorMap, validateBlogEditor } from '@/features/cms/editorValidation';
import { getBlogPostPublicationLabel } from '@/features/cms/publicationState';
import { mergeEdits } from '@/features/cms/mergeEdits';
import { csrfFetch } from '@/lib/clientCsrf';
import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { ContentRevisionPanel } from '@/components/admin/ContentRevisionPanel';
import { MediaPickerField } from '@/components/admin/MediaPickerField';

const RichContentEditor = dynamic(
  () => import('@/components/admin/RichContentEditor').then((m) => m.RichContentEditor),
  { ssr: false, loading: () => <textarea rows={14} placeholder="Loading editor..." readOnly /> }
);

type BlogEditorFormProps = {
  initialPost: BlogPost;
  isNew?: boolean;
  canPublish?: boolean;
  canDelete?: boolean;
  currentUser?: AdminSessionUser;
};

type CategoriesResponse = { categories: Category[] };
type SettingsResponse = { settings: SiteSettings };
type SaveMode = 'manual' | 'autosave';
type AutoSaveState = 'idle' | 'scheduled' | 'saving' | 'blocked';

const AUTO_SAVE_DELAY_MS = 30_000;

function normalizeSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizePreviewHref(post: BlogPost) {
  const slug = post.seo.slug.trim();
  if (!slug) return '/blog';
  return `/blog/${slug.replace(/^\/+/, '')}`;
}

function previewModeHref(path: string) {
  return `/api/admin/preview?action=enable&path=${encodeURIComponent(path)}`;
}

function toKeywordInput(items: string[] | undefined) {
  return (items ?? []).join(', ');
}

function fromKeywordInput(value: string) {
  return value
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function countWords(value: string) {
  return value
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean).length;
}

function isSettingsResponse(value: unknown): value is SettingsResponse {
  if (!value || typeof value !== 'object' || !('settings' in value)) return false;
  const settings = (value as { settings?: unknown }).settings;
  return Boolean(settings && typeof settings === 'object' && 'seo' in settings);
}

export function BlogEditorForm({
  initialPost,
  isNew = false,
  canPublish = true,
  canDelete = true,
  currentUser
}: BlogEditorFormProps) {
  const [post, setPost] = useState(initialPost);
  const [baseline, setBaseline] = useState(initialPost);
  const [categories, setCategories] = useState<Category[]>([]);
  const [globalOgImage, setGlobalOgImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(initialPost.updatedAt || null);
  const [autoSaveState, setAutoSaveState] = useState<AutoSaveState>('idle');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [revisionReloadKey, setRevisionReloadKey] = useState(0);
  // Track if slug was manually edited; lock auto-generation for existing posts
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const router = useRouter();

  useEffect(() => {
    setPost(initialPost);
    setBaseline(initialPost);
    setLastSavedAt(initialPost.updatedAt || null);
    setAutoSaveState('idle');
    setShowDeleteConfirm(false);
    setDeleteConfirmText('');
    setSlugTouched(!isNew);
  }, [initialPost, isNew]);

  useEffect(() => {
    csrfFetch('/api/admin/categories')
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (payload) setCategories((payload as CategoriesResponse).categories);
      });
    csrfFetch('/api/admin/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (isSettingsResponse(payload)) {
          setGlobalOgImage(payload.settings.seo.defaultOgImage ?? '');
        }
      })
      .catch(() => {});
  }, []);

  const isDirty = useMemo(() => JSON.stringify(post) !== JSON.stringify(baseline), [post, baseline]);
  const previewHref = normalizePreviewHref(post);
  const previewModePath = previewModeHref(previewHref);
  const publicationLabel = getBlogPostPublicationLabel(post);
  const validationIssues = useMemo(() => validateBlogEditor(post), [post]);
  const fieldErrors = useMemo(() => toFieldErrorMap(validationIssues), [validationIssues]);
  const canSave = validationIssues.length === 0;
  const canDeleteConfirm = deleteConfirmText.trim().toUpperCase() === 'DELETE';

  const effectiveSocialImage = post.seo.socialImage || post.coverImage || globalOgImage;

  const handleTitleChange = (title: string) => {
    const next: BlogPost = { ...post, title };
    if (!slugTouched) {
      next.seo = { ...post.seo, slug: normalizeSlug(title) };
    }
    // Until someone writes their own, a new post's meta title follows the title.
    if (isNew && post.seo.metaTitle === post.title) next.seo = { ...next.seo, metaTitle: title };
    setPost(next);
  };

  const handleSlugChange = (slug: string) => {
    setSlugTouched(true);
    setPost({ ...post, seo: { ...post.seo, slug } });
  };

  const toggleTag = (slug: string) => {
    const next = new Set(post.tags);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setPost({ ...post, tags: Array.from(next) });
  };

  const savePost = useCallback(
    async (mode: SaveMode = 'manual'): Promise<BlogPost | null> => {
      if (!canSave) {
        if (mode === 'manual') setNotice(`Fix ${validationIssues.length} validation issue(s) before saving.`);
        setAutoSaveState('blocked');
        return null;
      }

      if (!isDirty && mode === 'autosave') {
        setAutoSaveState('idle');
        return post;
      }

      setSaving(true);
      if (mode === 'autosave') setAutoSaveState('saving');
      setNotice('');

      const response = await csrfFetch(post.id ? `/api/admin/blog/${post.id}` : '/api/admin/blog', {
        method: post.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'x-cms-save-mode': mode },
        body: JSON.stringify(post)
      }).catch(() => null);
      setSaving(false);

      if (!response?.ok) {
        setNotice('Failed to save post');
        if (mode === 'autosave') setAutoSaveState('blocked');
        return null;
      }

      const payload = (await response.json()) as { post: BlogPost };
      setPost((current) => mergeEdits(post, current, payload.post));
      setBaseline(payload.post);
      setLastSavedAt(payload.post.updatedAt);
      setAutoSaveState('idle');
      if (mode === 'manual') {
        setNotice('Post saved');
        setRevisionReloadKey((c) => c + 1);
      }
      // Only the address changes: loading the edit page would drop text typed during the save.
      if (isNew) {
        setSlugTouched(true);
        window.history.replaceState(null, '', `/admin/blog/${payload.post.id}`);
      }
      return payload.post;
    },
    [canSave, isDirty, isNew, post, validationIssues.length]
  );

  const changeStatus = async (action: 'publish' | 'unpublish') => {
    setNotice('');
    // Publishing saves open edits first. Moving to draft keeps them on screen as unsaved.
    const before = action === 'publish' && (isDirty || !post.id) ? await savePost('manual') : baseline;
    if (!before) return;

    setSaving(true);
    const response = await csrfFetch(`/api/admin/blog/${before.id}/${action}`, { method: 'POST' }).catch(() => null);
    setSaving(false);
    if (!response?.ok) { setNotice(`Failed to ${action}`); return; }
    const payload = (await response.json()) as { post: BlogPost };
    setPost((current) => mergeEdits(before, current, payload.post));
    setBaseline(payload.post); setLastSavedAt(payload.post.updatedAt);
    setNotice(action === 'publish' ? 'Post published' : 'Post moved to draft'); setRevisionReloadKey((c) => c + 1);
  };

  const deletePost = async () => {
    if (!canDeleteConfirm) { setNotice('Type DELETE to confirm permanent deletion.'); return; }
    const response = await csrfFetch(`/api/admin/blog/${post.id}`, { method: 'DELETE' });
    if (!response.ok) { setNotice('Failed to delete'); return; }
    router.replace('/admin/blog'); router.refresh();
  };

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault(); event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    const onKeydown = (event: KeyboardEvent) => {
      const isSaveShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's';
      if (!isSaveShortcut) return;
      event.preventDefault();
      if (!saving) void savePost('manual');
    };
    window.addEventListener('keydown', onKeydown);
    return () => window.removeEventListener('keydown', onKeydown);
  }, [savePost, saving]);

  useEffect(() => {
    if (!isDirty) { setAutoSaveState('idle'); return; }
    if (!canSave) { setAutoSaveState('blocked'); return; }
    setAutoSaveState('scheduled');
    const timer = window.setTimeout(() => { if (!saving) void savePost('autosave'); }, AUTO_SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [canSave, isDirty, savePost, saving]);

  return (
    <div className="admin-form-wrap">
      {/* Sticky Editor Toolbar */}
      <section className="admin-card admin-editor-toolbar">
        <div className="admin-inline-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0 }}>{post.title || 'Untitled post'}</h2>
              <span className={`admin-chip ${post.status === 'published' ? 'admin-chip-success' : 'admin-chip-muted'}`}>
                {publicationLabel}
              </span>
            </div>
            <p className="admin-subtle">
              Ctrl/Cmd + S to save. Status: {publicationLabel}. {countWords(post.content)} words. {formatSavedAtLabel(lastSavedAt)}.
            </p>
            <p className="admin-subtle">
              Autosave: {autoSaveState === 'blocked' ? 'blocked by validation' : autoSaveState}
            </p>
          </div>
          <div className="admin-actions">
            <span className={`admin-chip ${isDirty || !post.id ? 'admin-chip-warning' : 'admin-chip-success'}`}>
              {!post.id ? 'Not saved yet' : isDirty ? 'Unsaved changes' : 'Saved'}
            </span>
            {!canSave ? <span className="admin-chip admin-chip-warning">Validation required</span> : null}
            {post.id ? (
              <AdminActionButton href={previewModePath} icon="visibility" rel="noreferrer" target="_blank" variant="secondary">
                Open preview
              </AdminActionButton>
            ) : null}
            <AdminActionButton icon="sync_alt" variant="ghost" disabled={!isDirty || saving} onClick={() => setPost(baseline)}>
              Reset edits
            </AdminActionButton>
            <AdminActionButton icon="save" variant="primary" onClick={() => void savePost('manual')} disabled={saving || !canSave}>
              {saving ? 'Saving...' : 'Save post'}
            </AdminActionButton>
            {canPublish ? (
              post.status === 'draft' ? (
                <AdminActionButton icon="publish" variant="primary" onClick={() => void changeStatus('publish')} disabled={saving || !canSave}>Publish now</AdminActionButton>
              ) : (
                <AdminActionButton icon="schedule" variant="secondary" onClick={() => void changeStatus('unpublish')} disabled={saving}>Move to draft</AdminActionButton>
              )
            ) : (
              <span className="admin-chip admin-chip-muted">No publish access</span>
            )}
            {canDelete && post.id ? (
              <AdminActionButton
                icon={showDeleteConfirm ? 'close' : 'delete'}
                variant="danger"
                onClick={() => { setShowDeleteConfirm((c) => !c); setDeleteConfirmText(''); }}
              >
                {showDeleteConfirm ? 'Cancel delete' : 'Delete post'}
              </AdminActionButton>
            ) : null}
          </div>
        </div>
        {notice ? <p className="admin-subtle">{notice}</p> : null}
        {validationIssues.length > 0 ? <p className="admin-error-text">{validationIssues[0].message}</p> : null}
        <p className="admin-subtle">Draft preview opens the current saved version in preview mode. Save first if you changed the slug or content.</p>
      </section>

      {showDeleteConfirm ? (
        <section className="admin-card admin-danger-card">
          <h3>Confirm deletion</h3>
          <p className="admin-subtle">Type DELETE to permanently remove this post.</p>
          <div className="admin-actions">
            <input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder="Type DELETE" />
            <AdminActionButton icon="delete" variant="danger" disabled={!canDeleteConfirm} onClick={deletePost}>
              Permanently delete post
            </AdminActionButton>
          </div>
        </section>
      ) : null}

      {/* Modern 2-Column Editorial Workspace */}
      <style>{`
        .admin-workspace-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 24px;
          align-items: start;
        }
        .admin-inspector {
          position: sticky;
          top: 84px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        @media (max-width: 1024px) {
          .admin-workspace-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .admin-inspector {
            position: static !important;
          }
        }
        .serp-card-preview {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 16px;
          margin-bottom: 20px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        }
        .serp-card-preview .serp-url-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #475569;
          margin-bottom: 4px;
        }
        .serp-card-preview .serp-favicon {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          color: #0f172a;
        }
        .serp-card-preview .serp-title {
          font-size: 18px;
          color: #1a0dab;
          font-weight: 500;
          line-height: 1.3;
          margin: 0 0 4px;
          text-decoration: none;
          cursor: pointer;
        }
        .serp-card-preview .serp-title:hover {
          text-decoration: underline;
        }
        .serp-card-preview .serp-snippet {
          font-size: 13px;
          line-height: 1.5;
          color: #4d5156;
          margin: 0;
        }
      `}</style>

      <div className="admin-workspace-grid">
        {/* Left Main Column: Post Title, Excerpt, Content, SEO & Social Preview */}
        <div className="admin-main-column" style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          <section className="admin-card">
            <h2>Content</h2>
            <label>
              Title
              <input
                className={fieldErrors.title ? 'admin-input-error' : ''}
                aria-invalid={Boolean(fieldErrors.title)}
                value={post.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter post title..."
              />
              {fieldErrors.title ? <span className="admin-error-text">{fieldErrors.title}</span> : null}
            </label>
            <label>
              Excerpt
              <textarea
                rows={3}
                value={post.excerpt}
                onChange={(e) => setPost({ ...post, excerpt: e.target.value })}
                placeholder="Brief summary used in card grids and search snippets..."
              />
            </label>
            <div>
              <label style={{ marginBottom: 6, display: 'block' }}>Content</label>
              <RichContentEditor
                value={post.content}
                onChange={(value) => setPost({ ...post, content: value })}
                hasError={Boolean(fieldErrors.content)}
                rows={16}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <span className="admin-subtle">Word count: {countWords(post.content)}</span>
                {fieldErrors.content ? <span className="admin-error-text">{fieldErrors.content}</span> : null}
              </div>
            </div>
          </section>

          {/* SEO & Social Preview Card */}
          <section className="admin-card">
            <div className="admin-inline-header">
              <h2>SEO & Social Preview</h2>
              <span className="admin-chip admin-chip-muted">Google SERP & OpenGraph</span>
            </div>

            {/* Live Google SERP snippet preview */}
            <div className="serp-card-preview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, paddingBottom: 6, borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                  Live Google SERP Snippet Preview
                </span>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>Desktop View</span>
              </div>
              <div className="serp-url-row">
                <span className="serp-favicon">V</span>
                <span>
                  <strong>Vanaila</strong> <span style={{ color: '#94a3b8' }}>›</span> blog <span style={{ color: '#94a3b8' }}>›</span> /{post.seo.slug || 'slug'}
                </span>
              </div>
              <div className="serp-title">
                {post.seo.metaTitle || post.title || 'Untitled Post'}
              </div>
              <p className="serp-snippet">
                {post.seo.metaDescription || post.excerpt || 'Add a meta description or post excerpt to see how this post appears in search engine results.'}
              </p>
            </div>

            <label>
              Meta title
              <input
                className={fieldErrors['seo.metaTitle'] ? 'admin-input-error' : ''}
                aria-invalid={Boolean(fieldErrors['seo.metaTitle'])}
                value={post.seo.metaTitle}
                onChange={(e) => setPost({ ...post, seo: { ...post.seo, metaTitle: e.target.value } })}
              />
              <span className="admin-subtle">{post.seo.metaTitle.length}/60 recommended</span>
              {fieldErrors['seo.metaTitle'] ? <span className="admin-error-text">{fieldErrors['seo.metaTitle']}</span> : null}
            </label>
            <label>
              Meta description
              <textarea
                rows={3}
                className={fieldErrors['seo.metaDescription'] ? 'admin-input-error' : ''}
                aria-invalid={Boolean(fieldErrors['seo.metaDescription'])}
                value={post.seo.metaDescription}
                onChange={(e) => setPost({ ...post, seo: { ...post.seo, metaDescription: e.target.value } })}
              />
              <span className="admin-subtle">{post.seo.metaDescription.length}/160 recommended</span>
              {fieldErrors['seo.metaDescription'] ? <span className="admin-error-text">{fieldErrors['seo.metaDescription']}</span> : null}
            </label>
            <label>
              Slug
              <div className="slug-field-row">
                <input
                  className={fieldErrors['seo.slug'] ? 'admin-input-error' : ''}
                  aria-invalid={Boolean(fieldErrors['seo.slug'])}
                  value={post.seo.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                />
                {!slugTouched ? (
                  <span className="slug-lock-btn" style={{ cursor: 'default', background: '#eef5ff', borderColor: '#93c5fd', color: '#1d4ed8' }}>
                    Auto
                  </span>
                ) : isNew ? (
                  <button
                    type="button"
                    className="slug-lock-btn"
                    onClick={() => { setSlugTouched(false); setPost({ ...post, seo: { ...post.seo, slug: normalizeSlug(post.title) } }); }}
                    title="Re-enable auto-generation from title"
                  >
                    Reset to auto
                  </button>
                ) : null}
              </div>
              {fieldErrors['seo.slug'] ? <span className="admin-error-text">{fieldErrors['seo.slug']}</span> : null}
              <span className="admin-subtle">URL: /blog/{post.seo.slug || '…'}</span>
            </label>
            <label>
              Canonical URL
              <input
                value={post.seo.canonical}
                onChange={(e) => setPost({ ...post, seo: { ...post.seo, canonical: e.target.value } })}
                placeholder="https://vanaila.com/blog/..."
              />
            </label>
            <MediaPickerField
              label="Social image"
              value={post.seo.socialImage}
              onChange={(value) => setPost({ ...post, seo: { ...post.seo, socialImage: value } })}
              helperText={
                post.seo.socialImage
                  ? 'Custom social image set.'
                  : post.coverImage
                    ? 'Not set — will use cover image for social sharing.'
                    : globalOgImage
                      ? 'Not set — will use site default OG image.'
                      : 'Optional Open Graph/Twitter image for social sharing.'
              }
              aspectRatioHint="1200x630 (1.91:1) for Open Graph and X cards."
            />
            {!post.seo.socialImage && effectiveSocialImage ? (
              <p className="admin-subtle" style={{ marginTop: -8 }}>
                Effective social image: <strong>{post.coverImage ? 'cover image' : 'site default'}</strong>
                {' '}— set a custom image above to override.
              </p>
            ) : null}
            <label>
              Keywords (comma separated)
              <input
                value={toKeywordInput(post.seo.keywords)}
                onChange={(e) => setPost({ ...post, seo: { ...post.seo, keywords: fromKeywordInput(e.target.value) } })}
              />
            </label>
            <label className="admin-checkbox-row">
              <input
                type="checkbox"
                checked={post.seo.noIndex}
                onChange={(e) => setPost({ ...post, seo: { ...post.seo, noIndex: e.target.checked } })}
              />
              <span>Disallow search engines from indexing this post (noindex)</span>
            </label>
          </section>
        </div>

        {/* Right Sticky Inspector: Publishing & Schedule, Taxonomy & Attribution, Cover Image, Revision History */}
        <aside className="admin-inspector">
          {/* Publishing & Schedule Card */}
          <section className="admin-card">
            <h3 className="admin-section-heading">Publishing & Schedule</h3>
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span className="admin-subtle">Publication state</span>
                <span className={`admin-chip ${post.status === 'published' ? 'admin-chip-success' : 'admin-chip-muted'}`}>
                  {publicationLabel}
                </span>
              </div>
              <label>
                Scheduled publish time
                <input
                  className={fieldErrors.scheduledPublishAt ? 'admin-input-error' : ''}
                  aria-invalid={Boolean(fieldErrors.scheduledPublishAt)}
                  type="datetime-local"
                  value={toDatetimeLocalValue(post.scheduledPublishAt)}
                  disabled={!canPublish}
                  onChange={(e) => setPost({ ...post, scheduledPublishAt: fromDatetimeLocalValue(e.target.value) })}
                />
                {fieldErrors.scheduledPublishAt ? (
                  <span className="admin-error-text">{fieldErrors.scheduledPublishAt}</span>
                ) : (
                  <span className="admin-subtle">Leave blank for manual publishing.</span>
                )}
              </label>
              <label style={{ marginTop: 12 }}>
                Scheduled unpublish time
                <input
                  className={fieldErrors.scheduledUnpublishAt ? 'admin-input-error' : ''}
                  aria-invalid={Boolean(fieldErrors.scheduledUnpublishAt)}
                  type="datetime-local"
                  value={toDatetimeLocalValue(post.scheduledUnpublishAt)}
                  disabled={!canPublish}
                  onChange={(e) => setPost({ ...post, scheduledUnpublishAt: fromDatetimeLocalValue(e.target.value) })}
                />
                {fieldErrors.scheduledUnpublishAt ? (
                  <span className="admin-error-text">{fieldErrors.scheduledUnpublishAt}</span>
                ) : (
                  <span className="admin-subtle">For time-limited announcements or campaigns.</span>
                )}
              </label>
              {!canPublish ? <p className="admin-subtle" style={{ marginTop: 8 }}>Your role can edit content but cannot change publishing timing.</p> : null}
            </div>
          </section>

          {/* Taxonomy & Attribution Card */}
          <section className="admin-card">
            <h3 className="admin-section-heading">Taxonomy & Author</h3>
            <div style={{ marginTop: 12 }}>
              <label>
                Author
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    className={fieldErrors.author ? 'admin-input-error' : ''}
                    aria-invalid={Boolean(fieldErrors.author)}
                    value={post.author}
                    onChange={(e) => setPost({ ...post, author: e.target.value })}
                    style={{ flex: 1 }}
                  />
                  {currentUser && currentUser.displayName && currentUser.displayName !== post.author ? (
                    <button
                      type="button"
                      className="slug-lock-btn"
                      onClick={() => setPost({ ...post, author: currentUser.displayName })}
                      title={`Use ${currentUser.displayName}`}
                    >
                      Me
                    </button>
                  ) : null}
                </div>
                {fieldErrors.author ? <span className="admin-error-text">{fieldErrors.author}</span> : null}
              </label>

              <label style={{ marginTop: 12 }}>
                Primary Category
                <select value={post.categoryId || ''} onChange={(e) => setPost({ ...post, categoryId: e.target.value || null })}>
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </label>

              <div style={{ marginTop: 12 }}>
                <span className="admin-subtle" style={{ display: 'block', marginBottom: 6, fontSize: '0.82rem', fontWeight: 600 }}>
                  Quick Tag Select
                </span>
                <div className="admin-actions" style={{ flexWrap: 'wrap', gap: 6 }}>
                  {categories.map((cat) => {
                    const active = post.tags.includes(cat.slug);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className={active ? 'v2-btn v2-btn-primary' : 'v2-btn v2-btn-secondary'}
                        style={{ fontSize: '0.78rem', padding: '3px 8px' }}
                        onClick={() => toggleTag(cat.slug)}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label style={{ marginTop: 12 }}>
                Tags (comma separated)
                <input
                  value={post.tags.join(', ')}
                  onChange={(e) => setPost({ ...post, tags: fromKeywordInput(e.target.value) })}
                  placeholder="tech, news, update"
                />
              </label>
            </div>
          </section>

          {/* Cover Image Card */}
          <section className="admin-card">
            <h3 className="admin-section-heading">Cover Image</h3>
            <div style={{ marginTop: 12 }}>
              <MediaPickerField
                label="Cover image"
                value={post.coverImage}
                onChange={(value) => setPost({ ...post, coverImage: value })}
                helperText="Pick an uploaded file or paste an image URL."
                aspectRatioHint="16:9 for blog cards and post hero sections."
              />
            </div>
          </section>

          {/* Content Revision History */}
          <ContentRevisionPanel<BlogPost>
            entityType="blog_post"
            entityId={post.id}
            reloadKey={revisionReloadKey}
            emptyMessage="Manual saves and publishing changes for this post will appear here."
            onRestore={(restoredPost) => {
              setPost(restoredPost); setBaseline(restoredPost);
              setLastSavedAt(restoredPost.updatedAt ?? null);
              setNotice('Post restored from revision history.');
              setAutoSaveState('idle');
            }}
          />
        </aside>
      </div>
    </div>
  );
}
