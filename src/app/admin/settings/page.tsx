'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { csrfFetch } from '@/lib/clientCsrf';

import { AdminShell } from '@/components/AdminShell';
import { AdminActionButton } from '@/components/admin/AdminActionButton';
import { ContentRevisionPanel } from '@/components/admin/ContentRevisionPanel';
import { GeneralLocaleFields } from '@/components/admin/GeneralLocaleFields';
import { MediaPickerField } from '@/components/admin/MediaPickerField';
import { NavigationLinksEditor } from '@/components/admin/NavigationLinksEditor';
import { PaymentAccountsEditor } from '@/components/admin/PaymentAccountsEditor';
import { mergeEdits } from '@/features/cms/mergeEdits';
import { cleanTrackingValue } from '@/features/cms/tracking';
import type { Category, LandingPage, SiteSettings, TrackingSettings } from '@/features/cms/types';
import { AdminLoading } from '@/components/admin/AdminLoading';

type SettingsResponse = {
  settings: SiteSettings;
};

type PageResponse = {
  pages: LandingPage[];
};

type CategoriesResponse = {
  categories: Category[];
};

import {
  Settings as GeneralIcon,
  PenTool as WritingIcon,
  BookOpen as ReadingIcon,
  MessageSquare as DiscussionIcon,
  Image as MediaIcon,
  Landmark as PaymentIcon,
  Link2 as PermalinksIcon,
  Search as SeoIcon,
  Network as SitemapIcon
} from 'lucide-react';

type SettingsTab =
  | 'general'
  | 'writing'
  | 'reading'
  | 'discussion'
  | 'media'
  | 'permalinks'
  | 'seo'
  | 'tracking'
  | 'payment'
  | 'sitemap';

type TabConfig = {
  id: SettingsTab;
  label: string;
  icon: typeof GeneralIcon;
  description: string;
};

const tabs: TabConfig[] = [
  { id: 'general', label: 'General', icon: GeneralIcon, description: 'Brand identity, localization, navigation, and contact info' },
  { id: 'payment', label: 'Payment', icon: PaymentIcon, description: 'Bank accounts and e-wallets customers pay to' },
  { id: 'writing', label: 'Writing', icon: WritingIcon, description: 'Default category, formatting, and content defaults' },
  { id: 'reading', label: 'Reading', icon: ReadingIcon, description: 'Homepage display, posts page, and feed rules' },
  { id: 'discussion', label: 'Discussion', icon: DiscussionIcon, description: 'Comments, moderation, and notifications' },
  { id: 'media', label: 'Media', icon: MediaIcon, description: 'Upload constraints, image sizing, and storage' },
  { id: 'permalinks', label: 'Permalinks', icon: PermalinksIcon, description: 'URL structure, route slugs, and canonical format' },
  { id: 'seo', label: 'Meta Tags', icon: SeoIcon, description: 'Site-wide SEO, social graph, and verification' },
  { id: 'tracking', label: 'Google, Bing & Meta', icon: SeoIcon, description: 'Search Console, Bing, Google Ads, Analytics and the Meta Pixel' },
  { id: 'sitemap', label: 'Sitemaps', icon: SitemapIcon, description: 'XML sitemap settings, frequency, and indexing' }
];

const trackingFields: { key: keyof TrackingSettings; label: string; example: string; help: string }[] = [
  {
    key: 'googleSiteVerification',
    label: 'Google Search Console code',
    example: 'abc123…',
    help: 'From Search Console, "HTML tag". Paste the code or the whole tag. Not needed if you verify by DNS.'
  },
  {
    key: 'bingSiteVerification',
    label: 'Bing Webmaster Tools code',
    example: '0123456789ABCDEF0123456789ABCDEF',
    help: 'From Bing, "HTML Meta Tag". Paste the code or the whole tag. Not needed if you import from Search Console.'
  },
  {
    key: 'googleAdsId',
    label: 'Google Ads tag ID',
    example: 'AW-1234567890',
    help: 'Once saved, public pages load Google’s tag and ask visitors about cookies.'
  },
  {
    key: 'googleAnalyticsId',
    label: 'Google Analytics ID (optional)',
    example: 'G-ABC1234567',
    help: 'From Analytics, Data streams.'
  },
  {
    key: 'googleAdsWhatsappLabel',
    label: 'Conversion label: WhatsApp click',
    example: 'AbC-D_efG123',
    help: 'The part after the slash in AW-…/label. Counts every click that opens WhatsApp.'
  },
  {
    key: 'googleAdsFormLabel',
    label: 'Conversion label: contact form',
    example: 'AbC-D_efG123',
    help: 'The part after the slash in AW-…/label. Counts every contact form that was sent.'
  },
  {
    key: 'metaPixelId',
    label: 'Meta Pixel ID (Facebook and Instagram ads)',
    example: '123456789012345',
    help: 'From Meta Events Manager. Paste the number or the whole code. Loads only for visitors who allow marketing. Counts pages, WhatsApp clicks, sent forms and new invitation accounts.'
  }
];

function parseTab(value: string | null): SettingsTab {
  const candidate = value ?? 'general';
  return tabs.some((tab) => tab.id === candidate) ? (candidate as SettingsTab) : 'general';
}

function SettingsEditor() {
  const params = useSearchParams();
  const urlTab = parseTab(params.get('tab'));
  const [activeTab, setActiveTab] = useState<SettingsTab>(urlTab);

  useEffect(() => {
    setActiveTab(urlTab);
  }, [urlTab]);

  const handleTabChange = (tabId: SettingsTab) => {
    setActiveTab(tabId);
    window.history.replaceState(null, '', `/admin/settings?tab=${tabId}`);
  };

  const currentTabConfig = tabs.find((t) => t.id === activeTab) || tabs[0];

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pagesLoading, setPagesLoading] = useState(false);
  const [pagesError, setPagesError] = useState('');
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState('');
  const [revisionReloadKey, setRevisionReloadKey] = useState(0);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    const settingsRes = await csrfFetch('/api/admin/settings');
    if (!settingsRes.ok) {
      setLoading(false);
      setError('Failed to load settings.');
      return;
    }

    const settingsPayload = (await settingsRes.json()) as SettingsResponse;
    setSettings(settingsPayload.settings);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (activeTab !== 'reading' || pages.length > 0 || pagesLoading || pagesError) return;

    async function loadPages() {
      setPagesLoading(true);
      setPagesError('');
      const response = await csrfFetch('/api/admin/pages');
      if (!response.ok) {
        setPagesLoading(false);
        setPagesError('Page options failed to load. You can still save other reading settings.');
        return;
      }

      const payload = (await response.json()) as PageResponse;
      setPages(payload.pages);
      setPagesLoading(false);
    }

    void loadPages();
  }, [activeTab, pages.length, pagesLoading, pagesError]);

  useEffect(() => {
    if (activeTab !== 'writing' || categories.length > 0 || categoriesLoading || categoriesError) return;

    async function loadCategories() {
      setCategoriesLoading(true);
      setCategoriesError('');
      const response = await csrfFetch('/api/admin/categories');
      if (!response.ok) {
        setCategoriesLoading(false);
        setCategoriesError('Category options failed to load. You can still save other writing settings.');
        return;
      }

      const payload = (await response.json()) as CategoriesResponse;
      setCategories(payload.categories);
      setCategoriesLoading(false);
    }

    void loadCategories();
  }, [activeTab, categories.length, categoriesLoading, categoriesError]);

  const pageOptions = useMemo(
    () =>
      [
        ...pages.map((page) => ({
          id: page.id,
          label: `${page.navLabel} (${page.id})`
        })),
        ...[settings?.reading.homepagePageId, settings?.reading.postsPageId]
          .filter((value): value is LandingPage['id'] => Boolean(value))
          .filter((value, index, items) => items.indexOf(value) === index)
          .filter((value) => !pages.some((page) => page.id === value))
          .map((id) => ({
            id,
            label: `${id} (${id})`
          }))
      ],
    [pages, settings?.reading.homepagePageId, settings?.reading.postsPageId]
  );

  const categoryOptions = useMemo(() => {
    const entries = categories.map((category) => ({ label: category.name, value: category.slug }));
    if (settings?.writing.defaultPostCategory && !entries.some((entry) => entry.value === settings.writing.defaultPostCategory)) {
      entries.unshift({
        label: settings.writing.defaultPostCategory,
        value: settings.writing.defaultPostCategory
      });
    }
    return entries;
  }, [categories, settings?.writing.defaultPostCategory]);

  const usesFallbackBrandMark =
    !settings?.organizationLogo &&
    !settings?.branding.headerLogo &&
    !settings?.branding.footerLogo;

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setNotice('');
    setError('');

    const response = await csrfFetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(settings)
    }).catch(() => null);

    setSaving(false);

    if (!response?.ok) {
      setError('Failed to save settings. Your changes are still here, try again.');
      return;
    }

    const payload = (await response.json()) as SettingsResponse;
    setSettings((current) => (current ? mergeEdits(settings, current, payload.settings) : payload.settings));
    setNotice('Settings saved.');
    setRevisionReloadKey((current) => current + 1);
  };

  if (loading) return <AdminLoading label="Loading settings..." />;
  if (error && !settings) return <p className="error">{error}</p>;
  if (!settings) return <p>Settings not available.</p>;

  return (
    <div className="admin-form-wrap">
      {/* Sticky Settings Save Toolbar */}
      <section className="admin-card admin-editor-toolbar" style={{ position: 'sticky', top: 12, zIndex: 30, backdropFilter: 'blur(10px)', marginBottom: 20 }}>
        <div className="admin-inline-header" style={{ alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0 }}>Website Settings</h2>
              <span className="admin-chip admin-chip-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {(() => {
                  const CurrentIcon = currentTabConfig.icon;
                  return <CurrentIcon size={14} />;
                })()}
                {currentTabConfig.label}
              </span>
            </div>
            <p className="admin-subtle" style={{ margin: '4px 0 0' }}>
              {currentTabConfig.description}
            </p>
          </div>
          <div className="admin-actions" style={{ alignItems: 'center' }}>
            {notice ? <span style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>{notice}</span> : null}
            {error ? <span style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: 600 }}>{error}</span> : null}
            <AdminActionButton icon="save" variant="primary" onClick={save} disabled={saving}>
              {saving ? 'Saving...' : 'Save settings'}
            </AdminActionButton>
          </div>
        </div>
      </section>

      {/* Horizontal In-Page Tab Navigation (.admin-tabs) */}
      <div
        className="admin-tabs"
        role="tablist"
        aria-label="Settings navigation"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          overflowX: 'auto',
          padding: '6px',
          background: 'var(--panel, #f8fafc)',
          border: '1px solid var(--line, #e2e8f0)',
          borderRadius: '12px',
          marginBottom: 20
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`admin-tab-btn ${isActive ? 'active' : ''}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: isActive ? 600 : 500,
                border: isActive ? '1px solid #3b82f6' : '1px solid transparent',
                background: isActive ? '#ffffff' : 'transparent',
                color: isActive ? '#2563eb' : 'var(--text-muted, #64748b)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease-in-out',
                boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none'
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <section className="admin-card">

        {activeTab === 'general' ? (
          <div className="admin-grid-2">
            <h3 className="admin-form-section-title">Site identity</h3>
            <label>
              Website title
              <input
                value={settings.general.siteName}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, siteName: event.target.value },
                    siteName: event.target.value
                  })
                }
              />
            </label>
            <label>
              Tagline
              <input
                value={settings.general.siteTagline}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, siteTagline: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Website URL
              <input
                value={settings.general.baseUrl}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, baseUrl: event.target.value },
                    baseUrl: event.target.value
                  })
                }
              />
            </label>
            <label>
              Admin email
              <input
                value={settings.general.adminEmail}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, adminEmail: event.target.value }
                  })
                }
              />
            </label>
            <GeneralLocaleFields
              timezone={settings.general.timezone}
              language={settings.general.language}
              dateFormat={settings.general.dateFormat}
              timeFormat={settings.general.timeFormat}
              onPatch={(patch) =>
                setSettings({
                  ...settings,
                  general: { ...settings.general, ...patch }
                })
              }
            />
            <label>
              Week starts on (0-6)
              <input
                type="number"
                min={0}
                max={6}
                value={settings.general.weekStartsOn}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    general: {
                      ...settings.general,
                      weekStartsOn: Math.max(0, Math.min(6, Number(event.target.value))) as 0 | 1 | 2 | 3 | 4 | 5 | 6
                    }
                  })
                }
              />
            </label>
            <label>
              Organization name
              <input
                value={settings.organizationName}
                onChange={(event) => setSettings({ ...settings, organizationName: event.target.value })}
              />
            </label>
            <h3 className="admin-form-section-title">Brand assets</h3>
            <div style={{ gridColumn: '1 / -1' }}>
              <MediaPickerField
                label="Organization logo"
                value={settings.organizationLogo}
                onChange={(value) => setSettings({ ...settings, organizationLogo: value })}
                helperText="Used for structured data and as a fallback brand mark if header/footer logos are not set."
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <MediaPickerField
                label="Header logo"
                value={settings.branding.headerLogo}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, headerLogo: value }
                  })
                }
                helperText="Optional visual logo shown in the public header."
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <MediaPickerField
                label="Footer logo"
                value={settings.branding.footerLogo}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, footerLogo: value }
                  })
                }
                helperText="Optional visual logo shown in the public footer."
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <MediaPickerField
                label="Site icon / favicon"
                value={settings.branding.siteIcon}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, siteIcon: value }
                  })
                }
                helperText="Used for browser tab icons and mobile app icons when available."
              />
            </div>
            {usesFallbackBrandMark ? (
              <p className="admin-subtle" style={{ gridColumn: '1 / -1', marginTop: -4 }}>
                No uploaded logo is set right now. The public site is using the built-in text logo fallback until you upload a real header or organization logo.
              </p>
            ) : null}
            <h3 className="admin-form-section-title">Header navigation</h3>
            <div style={{ gridColumn: '1 / -1' }}>
              <NavigationLinksEditor
                label="Header menu links"
                description="Primary navigation links shown in the site header."
                items={settings.navigation.headerLinks}
                prefix="header-link"
                onChange={(nextLinks: SiteSettings['navigation']['headerLinks']) =>
                  setSettings({
                    ...settings,
                    navigation: { ...settings.navigation, headerLinks: nextLinks }
                  })
                }
              />
            </div>
            <label>
              Header CTA label
              <input
                value={settings.navigation.headerCtaLabel}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    navigation: { ...settings.navigation, headerCtaLabel: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Header CTA href
              <input
                value={settings.navigation.headerCtaHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    navigation: { ...settings.navigation, headerCtaHref: event.target.value }
                  })
                }
              />
            </label>
            <h3 className="admin-form-section-title">Footer navigation</h3>
            <div style={{ gridColumn: '1 / -1' }}>
              <NavigationLinksEditor
                label="Footer navigator links"
                description="General footer links for company, blog, contact, and portfolio navigation."
                items={settings.navigation.footerNavigatorLinks}
                prefix="footer-nav"
                onChange={(nextLinks: SiteSettings['navigation']['footerNavigatorLinks']) =>
                  setSettings({
                    ...settings,
                    navigation: { ...settings.navigation, footerNavigatorLinks: nextLinks }
                  })
                }
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <NavigationLinksEditor
                label="Footer service links"
                description="Service shortcuts shown in the footer."
                items={settings.navigation.footerServiceLinks}
                prefix="footer-service"
                onChange={(nextLinks: SiteSettings['navigation']['footerServiceLinks']) =>
                  setSettings({
                    ...settings,
                    navigation: { ...settings.navigation, footerServiceLinks: nextLinks }
                  })
                }
              />
            </div>
            <h3 className="admin-form-section-title">Contact details</h3>
            <label>
              Company name
              <input
                value={settings.contact.companyName}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, companyName: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Address line 1
              <input
                value={settings.contact.addressLine1}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, addressLine1: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Address line 2
              <input
                value={settings.contact.addressLine2}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, addressLine2: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Global reach label
              <input
                value={settings.contact.globalReachLabel}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, globalReachLabel: event.target.value }
                  })
                }
              />
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Global reach text
              <textarea
                rows={3}
                value={settings.contact.globalReachText}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, globalReachText: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Email label
              <input
                value={settings.contact.emailLabel}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, emailLabel: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Email
              <input
                value={settings.contact.emailValue}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, emailValue: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Email href
              <input
                value={settings.contact.emailHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, emailHref: event.target.value },
                    social: { ...settings.social, emailHref: event.target.value }
                  })
                }
              />
            </label>
            <label>
              WhatsApp label
              <input
                value={settings.contact.whatsappLabel}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, whatsappLabel: event.target.value }
                  })
                }
              />
            </label>
            <label>
              WhatsApp
              <input
                value={settings.contact.whatsappValue}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, whatsappValue: event.target.value }
                  })
                }
              />
            </label>
            <label>
              WhatsApp href
              <input
                value={settings.contact.whatsappHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, whatsappHref: event.target.value },
                    social: { ...settings.social, chatHref: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Instagram label
              <input
                value={settings.contact.instagramLabel}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, instagramLabel: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Instagram
              <input
                value={settings.contact.instagramValue}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, instagramValue: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Instagram href
              <input
                value={settings.contact.instagramHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, instagramHref: event.target.value },
                    social: { ...settings.social, instagramHref: event.target.value }
                  })
                }
              />
            </label>
            <h3 className="admin-form-section-title">Social links</h3>
            <label>
              Website/social link
              <input
                value={settings.social.websiteHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, websiteHref: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Social chat link
              <input
                value={settings.social.chatHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, chatHref: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Social Instagram link
              <input
                value={settings.social.instagramHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, instagramHref: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Social email link
              <input
                value={settings.social.emailHref}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    social: { ...settings.social, emailHref: event.target.value }
                  })
                }
              />
            </label>
            <h3 className="admin-form-section-title">Footer branding</h3>
            <label>
              Footer tagline
              <input
                value={settings.branding.footerTagline}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, footerTagline: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Footer badge primary
              <input
                value={settings.branding.footerBadgePrimary}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, footerBadgePrimary: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Footer badge secondary
              <input
                value={settings.branding.footerBadgeSecondary}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, footerBadgeSecondary: event.target.value }
                  })
                }
              />
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Copyright text
              <input
                value={settings.branding.copyrightText}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    branding: { ...settings.branding, copyrightText: event.target.value }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'writing' ? (
          <div className="admin-grid-2">
            {categoriesLoading ? <p className="admin-subtle" style={{ gridColumn: '1 / -1' }}>Loading category options...</p> : null}
            {categoriesError ? (
              <div className="admin-inline-header" style={{ gridColumn: '1 / -1' }}>
                <p className="admin-error-text">{categoriesError}</p>
                <AdminActionButton icon="sync_alt" size="sm" variant="secondary" onClick={() => setCategoriesError('')}>
                  Retry
                </AdminActionButton>
              </div>
            ) : null}
            <label>
              Default post category
              <select
                value={settings.writing.defaultPostCategory}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: { ...settings.writing, defaultPostCategory: event.target.value }
                  })
                }
              >
                <option value="">None</option>
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Default post author
              <input
                value={settings.writing.defaultPostAuthor}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: { ...settings.writing, defaultPostAuthor: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Default post format
              <select
                value={settings.writing.defaultPostFormat}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: {
                      ...settings.writing,
                      defaultPostFormat: event.target.value as SiteSettings['writing']['defaultPostFormat']
                    }
                  })
                }
              >
                <option value="standard">standard</option>
                <option value="aside">aside</option>
                <option value="gallery">gallery</option>
                <option value="video">video</option>
              </select>
            </label>
            <label>
              Default post status
              <select
                value={settings.writing.defaultPostStatus}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: {
                      ...settings.writing,
                      defaultPostStatus: event.target.value as SiteSettings['writing']['defaultPostStatus']
                    }
                  })
                }
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
              </select>
            </label>
            <label>
              Convert emoticons
              <input
                type="checkbox"
                checked={settings.writing.convertEmoticons}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: { ...settings.writing, convertEmoticons: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Require review before publish
              <input
                type="checkbox"
                checked={settings.writing.requireReviewBeforePublish}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: {
                      ...settings.writing,
                      requireReviewBeforePublish: event.target.checked
                    }
                  })
                }
              />
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Update services (one URL per line)
              <textarea
                rows={4}
                value={settings.writing.pingServices.join('\n')}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    writing: {
                      ...settings.writing,
                      pingServices: event.target.value
                        .split('\n')
                        .map((line) => line.trim())
                        .filter(Boolean)
                    }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'reading' ? (
          <div className="admin-grid-2">
            {pagesLoading ? <p className="admin-subtle" style={{ gridColumn: '1 / -1' }}>Loading page options...</p> : null}
            {pagesError ? (
              <div className="admin-inline-header" style={{ gridColumn: '1 / -1' }}>
                <p className="admin-error-text">{pagesError}</p>
                <AdminActionButton icon="sync_alt" size="sm" variant="secondary" onClick={() => setPagesError('')}>
                  Retry
                </AdminActionButton>
              </div>
            ) : null}
            <label>
              Homepage displays
              <select
                value={settings.reading.homepageDisplay}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: {
                      ...settings.reading,
                      homepageDisplay: event.target.value as SiteSettings['reading']['homepageDisplay']
                    }
                  })
                }
              >
                <option value="static_page">A static page</option>
                <option value="latest_posts">Latest posts</option>
              </select>
            </label>
            <label>
              Homepage page
              <select
                value={settings.reading.homepagePageId}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: {
                      ...settings.reading,
                      homepagePageId: event.target.value as SiteSettings['reading']['homepagePageId']
                    }
                  })
                }
              >
                <option value="">None</option>
                {pageOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Posts page
              <select
                value={settings.reading.postsPageId}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: {
                      ...settings.reading,
                      postsPageId: event.target.value as SiteSettings['reading']['postsPageId']
                    }
                  })
                }
              >
                <option value="">None</option>
                {pageOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Blog posts per page
              <input
                type="number"
                min={1}
                max={100}
                value={settings.reading.postsPerPage}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: { ...settings.reading, postsPerPage: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Feed items
              <input
                type="number"
                min={1}
                max={100}
                value={settings.reading.feedItems}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: { ...settings.reading, feedItems: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Feed content
              <select
                value={settings.reading.feedSummary}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: {
                      ...settings.reading,
                      feedSummary: event.target.value as SiteSettings['reading']['feedSummary']
                    }
                  })
                }
              >
                <option value="excerpt">Excerpt</option>
                <option value="full">Full text</option>
              </select>
            </label>
            <label style={{ gridColumn: '1 / -1' }}>
              Discourage search engines from indexing this site
              <input
                type="checkbox"
                checked={settings.reading.discourageSearchEngines}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    reading: {
                      ...settings.reading,
                      discourageSearchEngines: event.target.checked
                    }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'discussion' ? (
          <div className="admin-grid-2">
            <label>
              Comments enabled
              <input
                type="checkbox"
                checked={settings.discussion.commentsEnabled}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: { ...settings.discussion, commentsEnabled: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Comment registration required
              <input
                type="checkbox"
                checked={settings.discussion.commentRegistrationRequired}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: {
                      ...settings.discussion,
                      commentRegistrationRequired: event.target.checked
                    }
                  })
                }
              />
            </label>
            <label>
              Close comments after days
              <input
                type="number"
                min={0}
                max={365}
                value={settings.discussion.closeCommentsAfterDays}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: {
                      ...settings.discussion,
                      closeCommentsAfterDays: Number(event.target.value)
                    }
                  })
                }
              />
            </label>
            <label>
              Threaded comments
              <input
                type="checkbox"
                checked={settings.discussion.threadedCommentsEnabled}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: {
                      ...settings.discussion,
                      threadedCommentsEnabled: event.target.checked
                    }
                  })
                }
              />
            </label>
            <label>
              Thread depth
              <input
                type="number"
                min={1}
                max={10}
                value={settings.discussion.threadDepth}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: { ...settings.discussion, threadDepth: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Require comment approval
              <input
                type="checkbox"
                checked={settings.discussion.requireCommentApproval}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: {
                      ...settings.discussion,
                      requireCommentApproval: event.target.checked
                    }
                  })
                }
              />
            </label>
            <label>
              Notify on comment
              <input
                type="checkbox"
                checked={settings.discussion.notifyOnComment}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    discussion: { ...settings.discussion, notifyOnComment: event.target.checked }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'media' ? (
          <div className="admin-grid-2">
            <label>
              Organize uploads by month
              <input
                type="checkbox"
                checked={settings.media.uploadOrganizeByMonth}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, uploadOrganizeByMonth: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Thumbnail width
              <input
                type="number"
                min={50}
                value={settings.media.thumbnailWidth}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, thumbnailWidth: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Thumbnail height
              <input
                type="number"
                min={50}
                value={settings.media.thumbnailHeight}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, thumbnailHeight: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Medium max width
              <input
                type="number"
                min={100}
                value={settings.media.mediumMaxWidth}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, mediumMaxWidth: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Medium max height
              <input
                type="number"
                min={100}
                value={settings.media.mediumMaxHeight}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, mediumMaxHeight: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Large max width
              <input
                type="number"
                min={100}
                value={settings.media.largeMaxWidth}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, largeMaxWidth: Number(event.target.value) }
                  })
                }
              />
            </label>
            <label>
              Large max height
              <input
                type="number"
                min={100}
                value={settings.media.largeMaxHeight}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    media: { ...settings.media, largeMaxHeight: Number(event.target.value) }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'permalinks' ? (
          <div className="admin-grid-2">
            <label>
              Post permalink structure
              <input
                value={settings.permalinks.postPermalinkStructure}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    permalinks: {
                      ...settings.permalinks,
                      postPermalinkStructure: event.target.value
                    }
                  })
                }
              />
            </label>
            <label>
              Category base
              <input
                value={settings.permalinks.categoryBase}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    permalinks: { ...settings.permalinks, categoryBase: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Tag base
              <input
                value={settings.permalinks.tagBase}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    permalinks: { ...settings.permalinks, tagBase: event.target.value }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'seo' ? (
          <div className="admin-grid-2">
            <label>
              Title template
              <input
                value={settings.seo.titleTemplate}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, titleTemplate: event.target.value }
                  })
                }
              />
            </label>
            <div style={{ gridColumn: '1 / -1' }}>
              <MediaPickerField
                label="Default OG image"
                value={settings.seo.defaultOgImage}
                onChange={(value) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, defaultOgImage: value },
                    defaultOgImage: value
                  })
                }
                helperText="Fallback social sharing image used when a page, post, or project does not define its own social image."
              />
            </div>
            <label style={{ gridColumn: '1 / -1' }}>
              Default meta description
              <textarea
                rows={4}
                value={settings.seo.defaultMetaDescription}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, defaultMetaDescription: event.target.value }
                  })
                }
              />
            </label>
            <label>
              Site-wide noindex by default
              <input
                type="checkbox"
                checked={settings.seo.defaultNoIndex}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, defaultNoIndex: event.target.checked }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {activeTab === 'payment' ? (
          <PaymentAccountsEditor payment={settings.payment} onChange={(payment) => setSettings({ ...settings, payment })} />
        ) : null}

        {activeTab === 'tracking' ? (
          <div className="admin-grid-2">
            {trackingFields.map(({ key, label, example, help }) => {
              const value = settings.tracking[key] ?? '';
              const wrong = value.trim().length > 0 && !cleanTrackingValue(key, value);
              return (
                <label key={key}>
                  {label}
                  <input
                    value={value}
                    placeholder={example}
                    aria-invalid={wrong}
                    onChange={(event) =>
                      setSettings({ ...settings, tracking: { ...settings.tracking, [key]: event.target.value } })
                    }
                  />
                  <small className={wrong ? 'error' : 'muted'}>{wrong ? `This does not look right, so it will not be saved. Example: ${example}` : help}</small>
                </label>
              );
            })}
          </div>
        ) : null}

        {activeTab === 'sitemap' ? (
          <div className="admin-grid-2">
            <label>
              Enable sitemap
              <input
                type="checkbox"
                checked={settings.sitemap.enabled}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    sitemap: { ...settings.sitemap, enabled: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Include pages
              <input
                type="checkbox"
                checked={settings.sitemap.includePages}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    sitemap: { ...settings.sitemap, includePages: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Include posts
              <input
                type="checkbox"
                checked={settings.sitemap.includePosts}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    sitemap: { ...settings.sitemap, includePosts: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Include portfolio
              <input
                type="checkbox"
                checked={settings.sitemap.includePortfolio}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    sitemap: { ...settings.sitemap, includePortfolio: event.target.checked }
                  })
                }
              />
            </label>
            <label>
              Include last modified date
              <input
                type="checkbox"
                checked={settings.sitemap.includeLastModified}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    sitemap: { ...settings.sitemap, includeLastModified: event.target.checked }
                  })
                }
              />
            </label>
          </div>
        ) : null}

        {notice ? <p className="mt-3">{notice}</p> : null}
      </section>


{activeTab === 'general' ? (
        <ContentRevisionPanel<SiteSettings>
          entityType="site_settings"
          entityId="default"
          reloadKey={revisionReloadKey}
          limit={5}
          viewAllHref="/admin/settings/revisions"
          emptyMessage="Saved settings revisions will appear here."
          onRestore={(restoredSettings) => {
            setSettings(restoredSettings);
            setNotice('Settings restored from revision history.');
          }}
        />
      ) : null}
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminShell
      title="Settings"
      description="Configure General, navigation/contact/footer links, Writing, Reading, Discussion, Media, Permalinks, SEO, and Sitemap behavior."
    >
      {() => <SettingsEditor />}
    </AdminShell>
  );
}


















