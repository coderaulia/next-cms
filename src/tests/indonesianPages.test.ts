import { describe, expect, it } from 'vitest';

import { getAllTemplateMetadata } from '@/components/templates/registry';
import { hasIndonesianProject, localizeProject } from '@/content/projectsId';
import { hasIndonesianTemplate, localizeTemplate } from '@/content/templates';
import { getDefaultContent } from '@/features/cms/defaultContent';

describe('Indonesian words of templates and projects', () => {
  it('exist for every template', () => {
    const templates = getAllTemplateMetadata();
    expect(templates.filter(({ slug }) => !hasIndonesianTemplate(slug)).map(({ slug }) => slug)).toEqual([]);
    const [first] = templates;
    expect(localizeTemplate(first, 'en')).toBe(first);
    expect(localizeTemplate(first, 'id')).toMatchObject({ name: first.name, group: first.group });
    expect(localizeTemplate(first, 'id').description).not.toBe(first.description);
  });

  it('exist for every project we ship, and keep its topics and links', () => {
    const projects = Object.values(getDefaultContent().portfolioProjects);
    expect(projects.filter(({ seo }) => !hasIndonesianProject(seo.slug)).map(({ seo }) => seo.slug)).toEqual([]);
    for (const project of projects) {
      const translated = localizeProject(project, 'id');
      expect(translated.summary).not.toBe(project.summary);
      expect(translated).toMatchObject({ title: project.title, tags: project.tags, projectUrl: project.projectUrl });
      expect(localizeProject(project, 'en')).toBe(project);
    }
  });

  it('leave a new project, and a field the editor left empty, as they are', () => {
    const [project] = Object.values(getDefaultContent().portfolioProjects);
    const fresh = { ...project, seo: { ...project.seo, slug: 'brand-new' } };
    expect(localizeProject(fresh, 'id')).toBe(fresh);
    expect(localizeProject({ ...project, industry: '' }, 'id').industry).toBe('');
  });
});
