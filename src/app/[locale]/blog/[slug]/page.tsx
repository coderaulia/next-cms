import { draftMode } from 'next/headers';
import { notFound, permanentRedirect, redirect } from 'next/navigation';

import { BlogPostView } from '@/components/pages/BlogPostView';
import { PreviewModeBanner } from '@/components/PreviewModeBanner';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { getRedirectByFromPath } from '@/features/cms/contentStore';
import { hasIndonesianPost, isIndonesianPost, localizePost, localizePosts, readsInIndonesian } from '@/content/postsId';
import { buildCanonical, buildMetadata, withLanguages } from '@/features/cms/seo';
import { isoDate, postSchemas } from '@/features/cms/structuredData';
import {
  getPreviewBlogPostBySlug,
  getPreviewBlogPosts,
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
  getSiteSettings
} from '@/features/cms/publicApi';

type BlogDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts();
  return posts.map((post) => ({
    slug: post.seo.slug
  }));
}

export async function generateMetadata({ params }: BlogDetailPageProps) {
  const { locale, slug } = await params;
  const isPreview = (await draftMode()).isEnabled;
  const [settings, source] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewBlogPostBySlug(slug) : getPublishedBlogPostBySlug(slug)
  ]);
  if (!source) {
    return {
      title: 'Not found'
    };
  }
  const post = localizePost(source, locale);
  const seo = { ...post.seo, slug: `blog/${post.seo.slug}`, keywords: post.seo.keywords ?? post.tags };
  const metadata = buildMetadata(
    settings,
    seo,
    post.title,
    post.excerpt,
    post.coverImage || undefined,
    {
      publishedTime: isoDate(post.publishedAt),
      modifiedTime: isoDate(post.updatedAt),
      authors: post.author ? [post.author] : undefined,
      tags: post.tags.length > 0 ? post.tags : undefined
    }
  );
  return hasIndonesianPost(post.seo.slug) ? withLanguages(metadata, settings, seo, locale) : metadata;
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { locale, slug } = await params;
  const isPreview = (await draftMode()).isEnabled;
  const [settings, source, allPosts] = await Promise.all([
    getSiteSettings(),
    isPreview ? getPreviewBlogPostBySlug(slug) : getPublishedBlogPostBySlug(slug),
    isPreview ? getPreviewBlogPosts() : getPublishedBlogPosts()
  ]);
  if (!source) {
    const r = await getRedirectByFromPath(`/blog/${slug}`);
    if (r) {
      if (r.type === '301' || r.type === '308') permanentRedirect(r.toPath);
      redirect(r.toPath);
    }
    notFound();
  }

  if (locale !== 'id' && isIndonesianPost(source)) permanentRedirect(`/id/blog/${slug}`);

  const post = localizePost(source, locale);
  const inIndonesian = locale === 'id' && readsInIndonesian(source);
  const url = inIndonesian
    ? new URL(`/id/blog/${slug}`, settings.baseUrl).toString()
    : buildCanonical(settings.baseUrl, `blog/${slug}`, post.seo.canonical);

  const related = localizePosts(allPosts, locale)
    .filter((row) => row.id !== post.id)
    .sort((a, b) => {
      const aScore = a.tags.some((tag) => post.tags.includes(tag)) ? 1 : 0;
      const bScore = b.tags.some((tag) => post.tags.includes(tag)) ? 1 : 0;
      const aRead = inIndonesian && readsInIndonesian(a) ? 1 : 0;
      const bRead = inIndonesian && readsInIndonesian(b) ? 1 : 0;
      if (aRead !== bRead) return bRead - aRead;
      if (aScore !== bScore) return bScore - aScore;
      return a.updatedAt < b.updatedAt ? 1 : -1;
    })
    .slice(0, 3);

  return (
    <>
      {isPreview ? <PreviewModeBanner path={`/blog/${slug}`} /> : null}
      <SeoJsonLd data={postSchemas(settings, locale, post, url, inIndonesian)} />
      <BlogPostView post={post} related={related} url={url} />
    </>
  );
}


