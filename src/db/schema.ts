import { pgTable, text, boolean, jsonb, timestamp, integer, uniqueIndex, index, primaryKey } from 'drizzle-orm/pg-core';

import type {
  BlogPost,
  BlogStatus,
  CmsRevisionPayload,
  HomeBlock,
  PageId,
  PageSection,
  PortfolioProject,
  PortfolioStatus,
  SeoFields,
  ServiceDetailPageId,
  SiteSettings
} from '@/features/cms/types';
import type { AnalyticsDetails } from '@/features/cms/analyticsStore';
import type { InvitationData } from '@/features/invitations/types';
import type { LeadSource } from '@/features/privacy/store';
import type { ProposalData, ProposalLocale, ProposalStatus } from '@/features/proposals/types';
import type { ChecklistPart, Repeat, Tick } from '@/features/sops/sop';

export const siteSettingsTable = pgTable('site_settings', {
  id: text('id').primaryKey(),
  payload: jsonb('payload').$type<SiteSettings>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
});

export const pagesTable = pgTable(
  'pages',
  {
    id: text('id').$type<PageId>().primaryKey(),
    title: text('title').notNull(),
    navLabel: text('nav_label').notNull(),
    slug: text('slug').notNull(),
    published: boolean('published').notNull(),
    scheduledPublishAt: timestamp('scheduled_publish_at', { withTimezone: true, mode: 'string' }),
    scheduledUnpublishAt: timestamp('scheduled_unpublish_at', { withTimezone: true, mode: 'string' }),
    seo: jsonb('seo').$type<SeoFields>().notNull(),
    sections: jsonb('sections').$type<PageSection[]>().notNull(),
    homeBlocks: jsonb('home_blocks').$type<HomeBlock[] | null>(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    slugUnique: uniqueIndex('pages_slug_unique').on(table.slug)
  })
);

export const blogPostsTable = pgTable(
  'blog_posts',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    author: text('author').notNull(),
    categoryId: text('category_id'),
    tags: jsonb('tags').$type<string[]>().notNull(),
    coverImage: text('cover_image').notNull(),
    status: text('status').$type<BlogStatus>().notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true, mode: 'string' }),
    scheduledPublishAt: timestamp('scheduled_publish_at', { withTimezone: true, mode: 'string' }),
    scheduledUnpublishAt: timestamp('scheduled_unpublish_at', { withTimezone: true, mode: 'string' }),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
    seo: jsonb('seo').$type<BlogPost['seo']>().notNull()
  },
  (table) => ({
    slugUnique: uniqueIndex('blog_posts_slug_unique').on(table.slug),
    statusIdx: index('blog_posts_status_idx').on(table.status)
  })
);

export const portfolioProjectsTable = pgTable(
  'portfolio_projects',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    summary: text('summary').notNull(),
    challenge: text('challenge').notNull(),
    solution: text('solution').notNull(),
    outcome: text('outcome').notNull(),
    clientName: text('client_name').notNull(),
    serviceType: text('service_type').notNull(),
    industry: text('industry').notNull(),
    projectUrl: text('project_url').notNull(),
    relatedServicePageIds: jsonb('related_service_page_ids').$type<PortfolioProject['relatedServicePageIds']>().notNull(),
    coverImage: text('cover_image').notNull(),
    gallery: jsonb('gallery').$type<string[]>().notNull(),
    tags: jsonb('tags').$type<string[]>().notNull(),
    featured: boolean('featured').notNull(),
    status: text('status').$type<PortfolioStatus>().notNull(),
    sortOrder: integer('sort_order').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true, mode: 'string' }),
    scheduledPublishAt: timestamp('scheduled_publish_at', { withTimezone: true, mode: 'string' }),
    scheduledUnpublishAt: timestamp('scheduled_unpublish_at', { withTimezone: true, mode: 'string' }),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
    seo: jsonb('seo').$type<PortfolioProject['seo']>().notNull()
  },
  (table) => ({
    slugUnique: uniqueIndex('portfolio_projects_slug_unique').on(table.slug),
    statusIdx: index('portfolio_projects_status_idx').on(table.status),
    featuredIdx: index('portfolio_projects_featured_idx').on(table.featured),
    sortOrderIdx: index('portfolio_projects_sort_order_idx').on(table.sortOrder)
  })
);

export const categoriesTable = pgTable(
  'categories',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    slugUnique: uniqueIndex('categories_slug_unique').on(table.slug)
  })
);

export const postCategoriesTable = pgTable('post_categories', {
  postId: text('post_id').notNull(),
  categoryId: text('category_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
},
  (table) => ({
    postIdIdx: index('post_categories_post_id_idx').on(table.postId),
    categoryIdIdx: index('post_categories_category_id_idx').on(table.categoryId),
    pk: primaryKey({ columns: [table.postId, table.categoryId] })
  })
);

export const portfolioTagsTable = pgTable(
  'portfolio_tags',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    slugUnique: uniqueIndex('portfolio_tags_slug_unique').on(table.slug)
  })
);

export const portfolioProjectTagsTable = pgTable(
  'portfolio_project_tags',
  {
    projectId: text('project_id').notNull(),
    tagId: text('tag_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    projectIdIdx: index('portfolio_project_tags_project_id_idx').on(table.projectId),
    tagIdIdx: index('portfolio_project_tags_tag_id_idx').on(table.tagId),
    pk: primaryKey({ columns: [table.projectId, table.tagId] })
  })
);

export const mediaAssetsTable = pgTable('media_assets', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  url: text('url').notNull(),
  altText: text('alt_text').notNull(),
  mimeType: text('mime_type').notNull(),
  width: integer('width'),
  height: integer('height'),
  sizeBytes: integer('size_bytes'),
  checksumSha256: text('checksum_sha256'),
  storageProvider: text('storage_provider').notNull(),
  storageKey: text('storage_key'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
});

export const commentsTable = pgTable('comments', {
  id: text('id').primaryKey(),
  postId: text('post_id').notNull(),
  authorName: text('author_name').notNull(),
  authorEmail: text('author_email').notNull(),
  body: text('body').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true, mode: 'string' })
});

export const contactSubmissionsTable = pgTable('contact_submissions', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  company: text('company').notNull(),
  email: text('email').notNull(),
  /** Added later: see ensureLeadPhone in contactSubmissionsStore.ts */
  phone: text('phone').notNull().default(''),
  serviceCategory: text('service_category').notNull(),
  projectOverview: text('project_overview').notNull(),
  status: text('status').notNull(),
  /** Added later, like the phone number. */
  note: text('note').notNull().default(''),
  contactedAt: timestamp('contacted_at', { withTimezone: true, mode: 'string' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
});

/** Proposals for clients. The ones for a lead go when the lead is deleted. */
export const proposalsTable = pgTable(
  'proposals',
  {
    id: text('id').primaryKey(),
    refNo: text('ref_no').notNull().unique(),
    leadId: text('lead_id').references(() => contactSubmissionsTable.id, { onDelete: 'cascade' }),
    service: text('service').$type<ServiceDetailPageId>().notNull(),
    plan: text('plan').notNull(),
    locale: text('locale').$type<ProposalLocale>().notNull(),
    status: text('status').$type<ProposalStatus>().notNull().default('draft'),
    data: jsonb('data').$type<ProposalData>().notNull(),
    sentAt: timestamp('sent_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    leadIdx: index('proposals_lead_idx').on(table.leadId)
  })
).enableRLS();

/** Our own words and terms for documents (`proposals`), and the last number given out per year (`number:P-2027`). */
export const documentSettingsTable = pgTable('document_settings', {
  id: text('id').primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
}).enableRLS();

/** How we work, in our own words. Also made on first use, in src/features/sops/store.ts. */
export const sopsTable = pgTable('sops', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  service: text('service').$type<ServiceDetailPageId>(),
  onWin: boolean('on_win').notNull(),
  repeat: text('repeat').$type<Repeat>().notNull(),
  position: integer('position').notNull(),
  text: text('text').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
}).enableRLS();

/** SOPs being followed. `startKey` keeps a won lead from starting the same project twice. */
export const checklistsTable = pgTable(
  'checklists',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    leadId: text('lead_id').references(() => contactSubmissionsTable.id, { onDelete: 'cascade' }),
    proposalId: text('proposal_id').references(() => proposalsTable.id, { onDelete: 'cascade' }),
    startKey: text('start_key').unique(),
    parts: jsonb('parts').$type<ChecklistPart[]>().notNull(),
    done: jsonb('done').$type<Record<string, Tick>>().notNull().default({}),
    note: text('note').notNull().default(''),
    closedAt: timestamp('closed_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    leadIdx: index('checklists_lead_idx').on(table.leadId)
  })
).enableRLS();

export const adminUsersTable = pgTable(
  'admin_users',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    displayName: text('display_name').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true, mode: 'string' })
  },
  (table) => ({
    emailUnique: uniqueIndex('admin_users_email_unique').on(table.email)
  })
);

export const adminSessionsTable = pgTable(
  'admin_sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    sessionToken: text('session_token').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    sessionTokenUnique: uniqueIndex('admin_sessions_token_unique').on(table.sessionToken)
  })
);

export const requestRateLimitsTable = pgTable('request_rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  resetAt: timestamp('reset_at', { withTimezone: true, mode: 'string' }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
});

export const adminLoginLockoutsTable = pgTable('admin_login_lockouts', {
  identifier: text('identifier').primaryKey(),
  failedCount: integer('failed_count').notNull(),
  lockoutUntil: timestamp('lockout_until', { withTimezone: true, mode: 'string' }),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
});

export const adminAuditLogsTable = pgTable(
  'admin_audit_logs',
  {
    id: text('id').primaryKey(),
    userId: text('user_id'),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull(),
    ip: text('ip').notNull(),
    userAgent: text('user_agent').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    actionIdx: index('admin_audit_logs_action_idx').on(table.action),
    createdAtIdx: index('admin_audit_logs_created_at_idx').on(table.createdAt)
  })
);

export const cmsContentRevisionsTable = pgTable(
  'cms_content_revisions',
  {
    id: text('id').primaryKey(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    label: text('label').notNull(),
    summary: text('summary').notNull(),
    userId: text('user_id'),
    userDisplayName: text('user_display_name'),
    payload: jsonb('payload').$type<CmsRevisionPayload>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    entityIdx: index('cms_content_revisions_entity_idx').on(table.entityType, table.entityId),
    createdAtIdx: index('cms_content_revisions_created_at_idx').on(table.createdAt)
  })
);

export const analyticsEventsTable = pgTable(
  'analytics_events',
  {
    id: text('id').primaryKey(),
    path: text('path').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    referrer: text('referrer').notNull(),
    utmSource: text('utm_source'),
    utmMedium: text('utm_medium'),
    utmCampaign: text('utm_campaign'),
    visitorId: text('visitor_id').notNull(),
    sessionId: text('session_id').notNull(),
    userAgent: text('user_agent').notNull(),
    deviceType: text('device_type'),
    browser: text('browser'),
    os: text('os'),
    isInternal: boolean('is_internal').default(false).notNull(),
    details: jsonb('details').$type<AnalyticsDetails>(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    pathIdx: index('analytics_events_path_idx').on(table.path),
    entityIdx: index('analytics_events_entity_idx').on(table.entityType, table.entityId),
    visitorIdx: index('analytics_events_visitor_idx').on(table.visitorId),
    createdAtIdx: index('analytics_events_created_at_idx').on(table.createdAt)
  })
);

export const notificationsTable = pgTable(
  'notifications',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    entityType: text('entity_type'),
    entityId: text('entity_id'),
    read: boolean('read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    userIdIdx: index('notifications_user_id_idx').on(table.userId),
    readIdx: index('notifications_read_idx').on(table.read),
    createdAtIdx: index('notifications_created_at_idx').on(table.createdAt)
  })
);

export const userDashboardPreferencesTable = pgTable(
  'user_dashboard_preferences',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().unique(),
    widgetOrder: jsonb('widget_order').$type<string[]>().notNull().default([]),
    hiddenWidgets: jsonb('hidden_widgets').$type<string[]>().notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    userIdUnique: uniqueIndex('user_dashboard_preferences_user_id_unique').on(table.userId)
  })
);

export const redirectsTable = pgTable(
  'redirects',
  {
    id: text('id').primaryKey(),
    fromPath: text('from_path').notNull(),
    toPath: text('to_path').notNull(),
    type: text('type').notNull().default('302'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    fromPathUnique: uniqueIndex('redirects_from_path_unique').on(table.fromPath)
  })
);

export const page404LogTable = pgTable(
  'page_404_log',
  {
    id: text('id').primaryKey(),
    path: text('path').notNull(),
    referrer: text('referrer').notNull(),
    userAgent: text('user_agent').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    pathIdx: index('page_404_log_path_idx').on(table.path),
    createdAtIdx: index('page_404_log_created_at_idx').on(table.createdAt)
  })
);

/** Proof of what each visitor allowed. No IP address: the random visitor id links it to the data it covers. */
export const consentRecordsTable = pgTable(
  'consent_records',
  {
    id: text('id').primaryKey(),
    visitorId: text('visitor_id'),
    statistics: boolean('statistics').notNull(),
    marketing: boolean('marketing').notNull(),
    policyVersion: text('policy_version').notNull(),
    locale: text('locale').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    createdAtIdx: index('consent_records_created_at_idx').on(table.createdAt)
  })
).enableRLS();

/** For a contact message or a customer: whether they want offers, and how they found us if they allowed that. */
export const leadDetailsTable = pgTable(
  'lead_details',
  {
    leadType: text('lead_type').$type<'contact' | 'customer'>().notNull(),
    leadId: text('lead_id').notNull(),
    offers: boolean('offers').notNull().default(false),
    /** The privacy policy they accepted */
    policyVersion: text('policy_version').notNull(),
    visitorId: text('visitor_id'),
    source: jsonb('source').$type<LeadSource>(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    pk: primaryKey({ columns: [table.leadType, table.leadId] }),
    visitorIdx: index('lead_details_visitor_idx').on(table.visitorId)
  })
).enableRLS();

/** People who make their own wedding invitation. They cannot reach anything in the admin. */
export const invitationCustomersTable = pgTable('invitation_customers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  phone: text('phone').notNull(),
  passwordHash: text('password_hash').notNull(),
  blocked: boolean('blocked').notNull().default(false),
  resetHash: text('reset_hash'),
  resetUntil: timestamp('reset_until', { withTimezone: true, mode: 'string' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
}).enableRLS();

export const invitationSessionsTable = pgTable(
  'invitation_sessions',
  {
    tokenHash: text('token_hash').primaryKey(),
    customerId: text('customer_id')
      .notNull()
      .references(() => invitationCustomersTable.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    customerIdx: index('invitation_sessions_customer_idx').on(table.customerId)
  })
).enableRLS();

/** Wedding invitations at /inv/<key>. `data` holds the texts and pictures (src/features/invitations/types.ts). */
export const invitationsTable = pgTable(
  'invitations',
  {
    id: text('id').primaryKey(),
    /** Empty for an invitation made in the admin */
    customerId: text('customer_id').references(() => invitationCustomersTable.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    status: text('status').notNull().default('draft'),
    plan: text('plan').notNull(),
    /** Set by the admin; empty means as long as the plan allows */
    onlineUntil: text('online_until').notNull().default(''),
    doorKey: text('door_key').notNull().unique(),
    data: jsonb('data').$type<InvitationData>().notNull(),
    orderedAt: timestamp('ordered_at', { withTimezone: true, mode: 'string' }),
    publishedAt: timestamp('published_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    customerIdx: index('invitations_customer_idx').on(table.customerId)
  })
).enableRLS();

/** The last three digits of the amount to pay: one order each, so a transfer can be matched to its order */
export const invitationCodesTable = pgTable('invitation_codes', {
  invitationId: text('invitation_id')
    .primaryKey()
    .references(() => invitationsTable.id, { onDelete: 'cascade' }),
  digits: integer('digits').notNull().unique()
}).enableRLS();

export const invitationPhotosTable = pgTable(
  'invitation_photos',
  {
    id: text('id').primaryKey(),
    invitationId: text('invitation_id')
      .notNull()
      .references(() => invitationsTable.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    storageKey: text('storage_key').notNull(),
    storageProvider: text('storage_provider').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    invitationIdx: index('invitation_photos_invitation_idx').on(table.invitationId)
  })
).enableRLS();

/** One row per link. The name and the number of seats are only here, never in the link. */
export const invitationGuestsTable = pgTable(
  'invitation_guests',
  {
    id: text('id').primaryKey(),
    invitationId: text('invitation_id')
      .notNull()
      .references(() => invitationsTable.id, { onDelete: 'cascade' }),
    key: text('key').notNull().unique(),
    name: text('name').notNull(),
    seats: integer('seats').notNull().default(1),
    groupName: text('group_name').notNull().default(''),
    phone: text('phone').notNull().default(''),
    sentAt: timestamp('sent_at', { withTimezone: true, mode: 'string' }),
    openedAt: timestamp('opened_at', { withTimezone: true, mode: 'string' }),
    reply: text('reply'),
    coming: integer('coming').notNull().default(0),
    repliedAt: timestamp('replied_at', { withTimezone: true, mode: 'string' }),
    wish: text('wish').notNull().default(''),
    wishHidden: boolean('wish_hidden').notNull().default(false),
    arrivedAt: timestamp('arrived_at', { withTimezone: true, mode: 'string' }),
    arrived: integer('arrived').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    invitationIdx: index('invitation_guests_invitation_idx').on(table.invitationId)
  })
).enableRLS();

/** Photos that guests sent from the photobooth. */
export const invitationAlbumTable = pgTable(
  'invitation_album',
  {
    id: text('id').primaryKey(),
    invitationId: text('invitation_id')
      .notNull()
      .references(() => invitationsTable.id, { onDelete: 'cascade' }),
    guestId: text('guest_id')
      .notNull()
      .references(() => invitationGuestsTable.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    storageKey: text('storage_key').notNull(),
    storageProvider: text('storage_provider').notNull(),
    kind: text('kind').notNull(),
    hidden: boolean('hidden').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    invitationIdx: index('invitation_album_invitation_idx').on(table.invitationId),
    guestIdx: index('invitation_album_guest_idx').on(table.guestId)
  })
).enableRLS();

/** A couple's own songs, with who said they may use the song; created_at is when. */
export const invitationSongsTable = pgTable(
  'invitation_songs',
  {
    id: text('id').primaryKey(),
    invitationId: text('invitation_id')
      .notNull()
      .references(() => invitationsTable.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    storageKey: text('storage_key').notNull(),
    storageProvider: text('storage_provider').notNull(),
    confirmedBy: text('confirmed_by').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    invitationIdx: index('invitation_songs_invitation_idx').on(table.invitationId)
  })
).enableRLS();

/** The key pair that signs our browser alerts, made once. One row, id 'vapid'. */
export const pushKeysTable = pgTable('push_keys', {
  id: text('id').primaryKey(),
  publicKey: text('public_key').notNull(),
  privateKey: text('private_key').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
}).enableRLS();

/** Browsers of admins that asked for alerts. The id is a hash of the endpoint. */
export const pushDevicesTable = pgTable(
  'push_devices',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => adminUsersTable.id, { onDelete: 'cascade' }),
    endpoint: text('endpoint').notNull(),
    p256dh: text('p256dh').notNull(),
    auth: text('auth').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull()
  },
  (table) => ({
    userIdx: index('push_devices_user_idx').on(table.userId)
  })
).enableRLS();
