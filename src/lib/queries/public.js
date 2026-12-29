import prisma, { isDatabaseConfigured } from '../prisma.js';

const POST_CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  excerpt: true,
  difficulty: true,
  publishedAt: true,
  contentUpdatedAt: true,
  readingTimeMinutes: true,
  wordCount: true,
  isFeatured: true,
  viewCount: true,
  bookmarkCount: true,
  author: {
    select: {
      id: true,
      slug: true,
      displayName: true,
      headline: true,
      avatarUrl: true,
    },
  },
  category: {
    select: {
      id: true,
      slug: true,
      name: true,
      icon: true,
    },
  },
  featuredImage: {
    select: {
      id: true,
      secureUrl: true,
      url: true,
      altText: true,
      width: true,
      height: true,
    },
  },
  tags: {
    select: {
      tag: {
        select: { id: true, slug: true, name: true },
      },
    },
  },
};

const DEFAULT_SITE = {
  siteName: process.env.NEXT_PUBLIC_SITE_NAME || 'Rootcause',
  tagline: 'Independent Cybersecurity Research, Ethical Hacking & Threat Analysis',
  description:
    'Technical security research, vulnerability write-ups, penetration testing methodologies, and defensive engineering.',
  contactEmail: 'editorial@rootcause.local',
  socialLinksJson: {},
  adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || null,
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || null,
};

function isDbConfigured() {
  return isDatabaseConfigured();
}

/**
 * Loads global publication settings, visible categories, and active ad slots.
 */
export async function getSiteContext() {
  if (!isDbConfigured()) {
    return { settings: DEFAULT_SITE, categories: [], adSlots: {}, dbConnected: false };
  }

  try {
    const [settings, categories, activeAds] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: 'default' } }),
      prisma.category.findMany({
        where: { isVisible: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: {
          _count: {
            select: {
              posts: { where: { status: 'PUBLISHED' } },
            },
          },
        },
      }),
      prisma.adPlacement.findMany({
        where: { isActive: true },
      }),
    ]);

    const adSlots = {};
    for (const slot of activeAds) {
      adSlots[slot.slotKey] = slot;
    }

    return {
      settings: settings || DEFAULT_SITE,
      categories,
      adSlots,
      dbConnected: true,
    };
  } catch (err) {
    console.warn('getSiteContext fallback (database unreachable):', err.message);
    return { settings: DEFAULT_SITE, categories: [], adSlots: {}, dbConnected: false };
  }
}

/**
 * Fetches homepage sections: featured hero, latest, trending/popular, recently updated, and featured authors.
 */
export async function getHomepageData() {
  if (!isDbConfigured()) {
    return {
      featuredPost: null,
      latestPosts: [],
      trendingPosts: [],
      updatedPosts: [],
      authors: [],
      popularTags: [],
      dbConnected: false,
    };
  }

  try {
    const now = new Date();
    const publishedWhere = {
      status: 'PUBLISHED',
      publishedAt: { lte: now },
    };

    const [featuredCandidates, latestPosts, trendingPosts, updatedPosts, authors, popularTags] =
      await Promise.all([
        prisma.post.findMany({
          where: { ...publishedWhere, isFeatured: true },
          orderBy: { publishedAt: 'desc' },
          take: 3,
          select: POST_CARD_SELECT,
        }),
        prisma.post.findMany({
          where: publishedWhere,
          orderBy: { publishedAt: 'desc' },
          take: 9,
          select: POST_CARD_SELECT,
        }),
        prisma.post.findMany({
          where: publishedWhere,
          orderBy: [{ isPinnedTrending: 'desc' }, { viewCount: 'desc' }, { publishedAt: 'desc' }],
          take: 5,
          select: POST_CARD_SELECT,
        }),
        prisma.post.findMany({
          where: { ...publishedWhere, contentUpdatedAt: { not: null } },
          orderBy: { contentUpdatedAt: 'desc' },
          take: 4,
          select: POST_CARD_SELECT,
        }),
        prisma.authorProfile.findMany({
          orderBy: [{ isFeatured: 'desc' }, { createdAt: 'asc' }],
          take: 4,
          include: {
            _count: {
              select: { posts: { where: { status: 'PUBLISHED' } } },
            },
          },
        }),
        prisma.tag.findMany({
          take: 14,
          include: {
            _count: {
              select: { posts: true },
            },
          },
          orderBy: {
            posts: { _count: 'desc' },
          },
        }),
      ]);

    const featuredPost = featuredCandidates[0] || latestPosts[0] || null;
    const secondaryFeatured = featuredCandidates.slice(1);

    return {
      featuredPost,
      secondaryFeatured,
      latestPosts: featuredPost
        ? latestPosts.filter((p) => p.id !== featuredPost.id).slice(0, 6)
        : latestPosts,
      trendingPosts,
      updatedPosts,
      authors,
      popularTags,
      dbConnected: true,
    };
  } catch (err) {
    console.warn('getHomepageData fallback:', err.message);
    return {
      featuredPost: null,
      secondaryFeatured: [],
      latestPosts: [],
      trendingPosts: [],
      updatedPosts: [],
      authors: [],
      popularTags: [],
      dbConnected: false,
    };
  }
}

/**
 * Paginated, filterable article query for /blog, /category/[slug], /tag/[slug], /author/[slug], and /search.
 */
export async function getPaginatedPosts({
  page = 1,
  limit = 9,
  categorySlug,
  tagSlug,
  authorSlug,
  difficulty,
  q,
  sort = 'latest',
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(30, Math.max(1, Number(limit) || 9));

  if (!isDbConfigured()) {
    return { posts: [], total: 0, page: safePage, totalPages: 1, limit: safeLimit };
  }

  try {
    const where = {
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
    };

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }
    if (tagSlug) {
      where.tags = { some: { tag: { slug: tagSlug } } };
    }
    if (authorSlug) {
      where.author = { slug: authorSlug };
    }
    if (difficulty && ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'RESEARCH'].includes(difficulty)) {
      where.difficulty = difficulty;
    }
    if (q && q.trim()) {
      const term = q.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { subtitle: { contains: term, mode: 'insensitive' } },
        { excerpt: { contains: term, mode: 'insensitive' } },
        { contentText: { contains: term, mode: 'insensitive' } },
        { tags: { some: { tag: { name: { contains: term, mode: 'insensitive' } } } } },
      ];
    }

    const orderBy =
      sort === 'popular'
        ? [{ viewCount: 'desc' }, { publishedAt: 'desc' }]
        : sort === 'updated'
        ? [{ contentUpdatedAt: 'desc' }, { publishedAt: 'desc' }]
        : [{ publishedAt: 'desc' }];

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        orderBy,
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        select: POST_CARD_SELECT,
      }),
      prisma.post.count({ where }),
    ]);

    return {
      posts,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    };
  } catch (err) {
    console.warn('getPaginatedPosts fallback:', err.message);
    return { posts: [], total: 0, page: safePage, totalPages: 1, limit: safeLimit };
  }
}

/**
 * Loads a single published article by slug along with approved comments,
 * previous/next navigation, and related posts.
 */
export async function getPostBySlug(slug, { allowUnpublished = false } = {}) {
  if (!isDbConfigured() || !slug) return null;

  try {
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: true,
        category: true,
        featuredImage: true,
        seo: true,
        tags: {
          include: { tag: true },
        },
        gallery: {
          orderBy: { sortOrder: 'asc' },
          include: { mediaAsset: true },
        },
        comments: {
          where: { status: 'APPROVED', parentId: null },
          orderBy: { createdAt: 'desc' },
          include: {
            replies: {
              where: { status: 'APPROVED' },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });

    if (!post) return null;
    if (!allowUnpublished && (post.status !== 'PUBLISHED' || (post.publishedAt && post.publishedAt > new Date()))) {
      return null;
    }

    const tagIds = post.tags.map((t) => t.tagId);

    const [previousPost, nextPost, relatedPosts] = await Promise.all([
      post.publishedAt
        ? prisma.post.findFirst({
            where: {
              status: 'PUBLISHED',
              publishedAt: { lt: post.publishedAt },
            },
            orderBy: { publishedAt: 'desc' },
            select: { slug: true, title: true, category: { select: { name: true } } },
          })
        : null,
      post.publishedAt
        ? prisma.post.findFirst({
            where: {
              status: 'PUBLISHED',
              publishedAt: { gt: post.publishedAt, lte: new Date() },
            },
            orderBy: { publishedAt: 'asc' },
            select: { slug: true, title: true, category: { select: { name: true } } },
          })
        : null,
      prisma.post.findMany({
        where: {
          id: { not: post.id },
          status: 'PUBLISHED',
          publishedAt: { lte: new Date() },
          OR: [
            { categoryId: post.categoryId },
            ...(tagIds.length > 0 ? [{ tags: { some: { tagId: { in: tagIds } } } }] : []),
          ],
        },
        orderBy: [{ viewCount: 'desc' }, { publishedAt: 'desc' }],
        take: 3,
        select: POST_CARD_SELECT,
      }),
    ]);

    return {
      post,
      previousPost,
      nextPost,
      relatedPosts,
    };
  } catch (err) {
    console.warn('getPostBySlug error:', err.message);
    return null;
  }
}

export async function getCategoryBySlug(slug) {
  if (!isDbConfigured()) return null;
  try {
    return await prisma.category.findUnique({
      where: { slug },
      include: {
        children: { where: { isVisible: true }, orderBy: { sortOrder: 'asc' } },
        _count: { select: { posts: { where: { status: 'PUBLISHED' } } } },
      },
    });
  } catch {
    return null;
  }
}

export async function getTagBySlug(slug) {
  if (!isDbConfigured()) return null;
  try {
    return await prisma.tag.findUnique({
      where: { slug },
      include: {
        _count: { select: { posts: true } },
      },
    });
  } catch {
    return null;
  }
}

export async function getAuthorBySlug(slug) {
  if (!isDbConfigured()) return null;
  try {
    return await prisma.authorProfile.findUnique({
      where: { slug },
      include: {
        _count: { select: { posts: { where: { status: 'PUBLISHED' } } } },
      },
    });
  } catch {
    return null;
  }
}
