const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: 'posts:create', description: 'Create new articles and drafts' },
  { key: 'posts:edit', description: 'Edit articles' },
  { key: 'posts:publish', description: 'Publish, schedule, and unpublish articles' },
  { key: 'posts:delete', description: 'Delete articles' },
  { key: 'categories:manage', description: 'Create, edit, and reorder categories and tags' },
  { key: 'media:manage', description: 'Upload, edit alt-text, and delete media assets' },
  { key: 'comments:moderate', description: 'Approve, reject, and review flagged comments' },
  { key: 'seo:manage', description: 'Manage SEO metadata, redirects, and link audits' },
  { key: 'analytics:view', description: 'View visitor analytics and export reports' },
  { key: 'ads:manage', description: 'Manage advertisement placements and scripts' },
  { key: 'newsletter:manage', description: 'Manage subscribers and send campaigns' },
  { key: 'users:manage', description: 'Manage users, roles, and permissions' },
  { key: 'settings:manage', description: 'Modify publication settings and retention' },
  { key: 'logs:view', description: 'Inspect admin audit activity logs' },
];

const ROLES = [
  {
    slug: 'admin',
    name: 'Administrator',
    description: 'Full access to editorial, SEO, security, monetization, and system configuration.',
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.key),
  },
  {
    slug: 'editor',
    name: 'Managing Editor',
    description: 'Full editorial control, SEO management, media, comments, and newsletter campaigns.',
    isSystem: true,
    permissions: [
      'posts:create',
      'posts:edit',
      'posts:publish',
      'posts:delete',
      'categories:manage',
      'media:manage',
      'comments:moderate',
      'seo:manage',
      'analytics:view',
      'newsletter:manage',
    ],
  },
  {
    slug: 'author',
    name: 'Security Researcher / Author',
    description: 'Create and edit own drafts, upload media, and manage article-level SEO.',
    isSystem: true,
    permissions: ['posts:create', 'posts:edit', 'media:manage'],
  },
  {
    slug: 'moderator',
    name: 'Community Moderator',
    description: 'Review and moderate reader comments and content reports.',
    isSystem: true,
    permissions: ['comments:moderate'],
  },
];

const CATEGORIES = [
  {
    slug: 'ethical-hacking',
    name: 'Ethical Hacking',
    description: 'Authorized adversary emulation, reconnaissance methodologies, and defensive takeaways.',
    icon: 'ShieldCheck',
    sortOrder: 1,
  },
  {
    slug: 'web-application-security',
    name: 'Web Application Security',
    description: 'Deep dives into HTTP smuggling, authentication flaws, SSRF, and modern web defenses.',
    icon: 'GlobeLock',
    sortOrder: 2,
  },
  {
    slug: 'bug-bounty',
    name: 'Bug Bounty',
    description: 'Scope triage, recon automation, vulnerability chaining, and responsible disclosure.',
    icon: 'Bug',
    sortOrder: 3,
  },
  {
    slug: 'penetration-testing',
    name: 'Penetration Testing',
    description: 'Internal network assessments, Active Directory hardening, and engagement reporting.',
    icon: 'Terminal',
    sortOrder: 4,
  },
  {
    slug: 'owasp-top-10',
    name: 'OWASP Top 10',
    description: 'Architectural mitigations and code-level remediation for critical web risk categories.',
    icon: 'ListChecks',
    sortOrder: 5,
  },
  {
    slug: 'networking',
    name: 'Networking',
    description: 'Packet inspection, TLS internals, BGP security, segmentation, and traffic analysis.',
    icon: 'Network',
    sortOrder: 6,
  },
  {
    slug: 'linux',
    name: 'Linux',
    description: 'Kernel hardening, eBPF observability, namespaces, capabilities, and host forensics.',
    icon: 'Cpu',
    sortOrder: 7,
  },
  {
    slug: 'malware-analysis',
    name: 'Malware Analysis',
    description: 'Static and dynamic reverse engineering, unpacking, YARA signatures, and behavior profiling.',
    icon: 'Microscope',
    sortOrder: 8,
  },
  {
    slug: 'digital-forensics',
    name: 'Digital Forensics',
    description: 'Memory acquisition, timeline reconstruction, artifact triage, and incident response.',
    icon: 'SearchCheck',
    sortOrder: 9,
  },
  {
    slug: 'cryptography',
    name: 'Cryptography',
    description: 'Applied TLS, key management, post-quantum transitions, and protocol verification.',
    icon: 'KeyRound',
    sortOrder: 10,
  },
  {
    slug: 'cybersecurity-tools',
    name: 'Cybersecurity Tools',
    description: 'Evaluations, custom extensions, and workflows for scanners, proxies, and SIEM stacks.',
    icon: 'Wrench',
    sortOrder: 11,
  },
  {
    slug: 'security-research',
    name: 'Security Research',
    description: 'Original vulnerability disclosures, exploit mitigations, and threat landscape analysis.',
    icon: 'FlaskConical',
    sortOrder: 12,
  },
  {
    slug: 'ctf-write-ups',
    name: 'CTF Write-ups',
    description: 'Step-by-step challenge breakdowns across web, pwn, reverse engineering, and crypto.',
    icon: 'Flag',
    sortOrder: 13,
  },
  {
    slug: 'tutorials-and-guides',
    name: 'Tutorials and Guides',
    description: 'Structured, hands-on engineering guides for securing production systems.',
    icon: 'BookOpen',
    sortOrder: 14,
  },
];

const DEFAULT_AD_SLOTS = [
  {
    slotKey: 'header_banner',
    name: 'Header Leaderboard Banner',
    placementType: 'HEADER_BANNER',
    adProvider: 'ADSENSE',
    minHeightPx: 90,
    isActive: false,
    notes: 'Appears below main navigation on archive pages (728x90 desktop / 320x100 mobile).',
  },
  {
    slotKey: 'sidebar_top',
    name: 'Sidebar Sponsor Placement',
    placementType: 'SIDEBAR',
    adProvider: 'ADSENSE',
    minHeightPx: 250,
    isActive: false,
    notes: '300x250 placement inside article and archive sidebars.',
  },
  {
    slotKey: 'in_article_mid',
    name: 'In-Article Mid-Content Slot',
    placementType: 'IN_ARTICLE',
    adProvider: 'ADSENSE',
    minHeightPx: 120,
    isActive: false,
    notes: 'Inserted non-intrusively after article introduction.',
  },
  {
    slotKey: 'footer_banner',
    name: 'Footer Pre-Navigation Banner',
    placementType: 'FOOTER_BANNER',
    adProvider: 'ADSENSE',
    minHeightPx: 90,
    isActive: false,
    notes: 'Displayed above the global site footer.',
  },
];

async function main() {
  console.log('Seeding ZeroTrace PostgreSQL database...');

  // 1. Upsert Permissions
  const permissionMap = new Map();
  for (const perm of PERMISSIONS) {
    const upserted = await prisma.permission.upsert({
      where: { key: perm.key },
      update: { description: perm.description },
      create: perm,
    });
    permissionMap.set(perm.key, upserted.id);
  }

  // 2. Upsert Roles & RolePermissions
  const roleMap = new Map();
  for (const roleDef of ROLES) {
    const role = await prisma.role.upsert({
      where: { slug: roleDef.slug },
      update: {
        name: roleDef.name,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
      create: {
        slug: roleDef.slug,
        name: roleDef.name,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
    });
    roleMap.set(roleDef.slug, role.id);

    for (const permKey of roleDef.permissions) {
      const permissionId = permissionMap.get(permKey);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId,
        },
      });
    }
  }

  // 3. Upsert Site Settings
  await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      siteName: process.env.NEXT_PUBLIC_SITE_NAME || 'ZeroTrace',
      tagline: 'Independent Cybersecurity Research, Ethical Hacking & Threat Analysis',
      description:
        'Technical security research, vulnerability write-ups, penetration testing methodologies, and defensive engineering.',
      contactEmail: 'editorial@zerotrace.local',
      socialLinksJson: {
        github: 'https://github.com',
        x: 'https://x.com',
        linkedin: 'https://linkedin.com',
      },
      analyticsRetentionDays: 180,
      commentsRequireApproval: true,
    },
  });

  // 4. Upsert 14 Cybersecurity Categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  // 5. Upsert Default Ad Placements
  for (const slot of DEFAULT_AD_SLOTS) {
    await prisma.adPlacement.upsert({
      where: { slotKey: slot.slotKey },
      update: {},
      create: slot,
    });
  }

  // 6. Seed Default Admin User & Author Profile
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@zerotrace.local').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe!StrongPassword2026';
  const adminName = process.env.SEED_ADMIN_NAME || 'Editorial Lead';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      roleId: roleMap.get('admin'),
      isActive: true,
      ...(process.env.SEED_ADMIN_PASSWORD ? { passwordHash } : {}),
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      roleId: roleMap.get('admin'),
      isActive: true,
    },
  });

  const authorProfile = await prisma.authorProfile.upsert({
    where: { slug: 'editorial-lead' },
    update: {
      userId: adminUser.id,
      displayName: adminName,
      avatarUrl: '/images/editorial/author-portrait.webp',
    },
    create: {
      userId: adminUser.id,
      slug: 'editorial-lead',
      displayName: adminName,
      headline: 'Principal Application Security Researcher',
      bio: 'Focuses on web application threat modeling, authentication architecture, Linux kernel hardening, and responsible vulnerability research.',
      avatarUrl: '/images/editorial/author-portrait.webp',
      expertise: ['Web Security', 'OWASP Top 10', 'Linux Hardening', 'Threat Modeling'],
      isFeatured: true,
    },
  });

  // Seed editorial featured media assets
  const mediaSeeds = [
    {
      fileName: 'article-ssrf.webp',
      publicId: 'editorial/article-ssrf',
      url: '/images/editorial/article-ssrf.webp',
      secureUrl: '/images/editorial/article-ssrf.webp',
      altText: 'Dark frosted glass data center corridor representing cloud network boundary isolation',
    },
    {
      fileName: 'article-oauth.webp',
      publicId: 'editorial/article-oauth',
      url: '/images/editorial/article-oauth.webp',
      secureUrl: '/images/editorial/article-oauth.webp',
      altText: 'Hardware security key beside a cryptographic glass prism on brushed slate',
    },
    {
      fileName: 'article-ebpf.webp',
      publicId: 'editorial/article-ebpf',
      url: '/images/editorial/article-ebpf.webp',
      secureUrl: '/images/editorial/article-ebpf.webp',
      altText: 'Security researcher workstation showing dark kernel telemetry waveforms',
    },
  ];

  const mediaMap = new Map();
  for (const m of mediaSeeds) {
    let asset = await prisma.mediaAsset.findFirst({ where: { publicId: m.publicId } });
    if (!asset) {
      asset = await prisma.mediaAsset.create({
        data: {
          ...m,
          storageProvider: 'LOCAL',
          mimeType: 'image/webp',
          format: 'webp',
          width: 1600,
          height: 900,
          uploadedById: adminUser.id,
        },
      });
    }
    mediaMap.set(m.fileName, asset.id);
  }

  // 7. Seed Tags & Starter Editorial Posts (only if no posts exist yet)
  const existingPostCount = await prisma.post.count();
  if (existingPostCount === 0) {
    const tagDefinitions = [
      { slug: 'ssrf', name: 'SSRF' },
      { slug: 'oauth2', name: 'OAuth 2.0' },
      { slug: 'hardening', name: 'Hardening' },
      { slug: 'ebpf', name: 'eBPF' },
      { slug: 'headers', name: 'HTTP Headers' },
      { slug: 'postgres', name: 'PostgreSQL' },
    ];
    const tagMap = new Map();
    for (const t of tagDefinitions) {
      const tag = await prisma.tag.upsert({
        where: { slug: t.slug },
        update: {},
        create: t,
      });
      tagMap.set(t.slug, tag.id);
    }

    const now = new Date();
    const starterPosts = [
      {
        slug: 'defending-against-ssrf-in-cloud-native-architectures',
        title: 'Defending Against SSRF in Cloud-Native Microservice Architectures',
        subtitle: 'Why naive URL allowlists fail and how to enforce egress verification at both DNS and network layers.',
        excerpt:
          'Server-Side Request Forgery remains a critical bridge between external web surfaces and internal cloud metadata endpoints. Here is how to build defense-in-depth egress controls.',
        categorySlug: 'web-application-security',
        difficulty: 'ADVANCED',
        isFeatured: true,
        featuredImageFile: 'article-ssrf.webp',
        readingTimeMinutes: 7,
        wordCount: 1120,
        publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 3),
        tags: ['ssrf', 'hardening'],
        contentHtml: `
<h2 id="understanding-modern-ssrf-vectors">Understanding Modern SSRF Vectors</h2>
<p>Server-Side Request Forgery (SSRF) occurs when an application fetches a remote resource using a user-supplied URL without sufficient validation of the resolved destination. In cloud-native environments, a single unvalidated webhook fetcher or link-preview endpoint can expose instance metadata services (IMDS) or internal administrative APIs.</p>
<h2 id="why-regex-blocklists-break">Why Regex Blocklists Break</h2>
<p>Blocking literal strings such as <code>127.0.0.1</code> or <code>169.254.169.254</code> fails against alternate IP encodings, IPv6-mapped IPv4 addresses (<code>::ffff:127.0.0.1</code>), HTTP redirects, and DNS rebinding attacks where TTL=0 records flip between public and private address spaces.</p>
<h3 id="dns-pinning-and-socket-validation">DNS Pinning and Socket Validation</h3>
<p>Validate the resolved IP address immediately prior to establishing the TCP connection, and disable automatic HTTP redirects or re-validate every redirect hop.</p>
<pre><code class="language-javascript">import dns from 'node:dns/promises';
import net from 'node:net';

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    return (
      parts[0] === 10 ||
      parts[0] === 127 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168)
    );
  }
  return ip === '::1' || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80');
}

export async function assertSafeRemoteUrl(rawUrl) {
  const parsed = new URL(rawUrl);
  if (!['https:', 'http:'].includes(parsed.protocol)) {
    throw new Error('Unsupported protocol');
  }
  const records = await dns.lookup(parsed.hostname, { all: true });
  for (const record of records) {
    if (isPrivateIp(record.address)) {
      throw new Error('Blocked private or link-local IP resolution');
    }
  }
  return parsed;
}</code></pre>
<h2 id="network-egress-enforcement">Network Egress Enforcement</h2>
<p>Application-layer checks should always be paired with Kubernetes <code>NetworkPolicy</code> egress restrictions, IMDSv2 enforcement requiring session tokens, and dedicated isolated egress proxies for outbound webhooks.</p>
        `.trim(),
      },
      {
        slug: 'hardening-oauth2-pkce-flows-against-token-interception',
        title: 'Hardening OAuth 2.0 & PKCE Flows Against Token Interception',
        subtitle: 'Practical threat modeling for redirect URI validation, state entropy, and short-lived refresh token rotation.',
        excerpt:
          'Even when PKCE is enabled, subtle misconfigurations in redirect matching, state binding, and cookie attributes can undermine session integrity.',
        categorySlug: 'owasp-top-10',
        difficulty: 'INTERMEDIATE',
        isFeatured: false,
        featuredImageFile: 'article-oauth.webp',
        readingTimeMinutes: 6,
        wordCount: 890,
        publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 1),
        tags: ['oauth2', 'headers'],
        contentHtml: `
<h2 id="strict-redirect-uri-matching">Strict Redirect URI Matching</h2>
<p>Authorization servers must perform exact string comparison on <code>redirect_uri</code> values rather than prefix or wildcard matching. Loose prefix rules allow open redirectors on trusted subdomains to leak authorization codes via the HTTP <code>Referer</code> header or fragment retention.</p>
<h2 id="binding-state-and-pkce-verifiers">Binding State and PKCE Verifiers</h2>
<p>Always bind both the CSRF <code>state</code> parameter and the PKCE <code>code_verifier</code> to an <code>HttpOnly</code>, <code>SameSite=Lax</code> session cookie generated before initiating the authorization redirect.</p>
<pre><code class="language-bash"># Generate a 256-bit high-entropy PKCE verifier and S256 challenge
openssl rand -base64 32 | tr '+/' '-_' | tr -d '='</code></pre>
<h2 id="refresh-token-reuse-detection">Refresh Token Reuse Detection</h2>
<p>Implement rotating refresh tokens with family-based revocation: if an already-rotated refresh token is replayed, revoke the entire token family and force re-authentication.</p>
        `.trim(),
      },
      {
        slug: 'linux-kernel-observability-with-ebpf-for-incident-response',
        title: 'Linux Process & Syscall Observability with eBPF for Incident Response',
        subtitle: 'Capturing ephemeral container executions and outbound socket events without kernel module risk.',
        excerpt:
          'Traditional auditd rules can introduce heavy overhead under container churn. Learn how CO-RE eBPF probes give incident responders low-overhead telemetry.',
        categorySlug: 'linux',
        difficulty: 'RESEARCH',
        isFeatured: false,
        featuredImageFile: 'article-ebpf.webp',
        readingTimeMinutes: 8,
        wordCount: 1250,
        publishedAt: now,
        tags: ['ebpf', 'hardening'],
        contentHtml: `
<h2 id="why-ebpf-outperforms-legacy-auditing">Why eBPF Outperforms Legacy Auditing</h2>
<p>Modern Linux incident response requires visibility into short-lived processes inside containers that may terminate milliseconds after spawning. eBPF programs attached to tracepoints execute safely in kernel space, verified by the in-kernel static verifier before loading.</p>
<h2 id="tracing-execve-with-bpftrace">Tracing Process Execution Safely</h2>
<p>During live triage, responders can inspect unexpected binary executions directly from <code>/tmp</code> or <code>/dev/shm</code> without altering running workloads.</p>
<pre><code class="language-bash">sudo bpftrace -e 'tracepoint:syscalls:sys_enter_execve {
  printf("%-8d %-16s %s\\n", pid, comm, str(args->filename));
}'</code></pre>
<h2 id="correlating-telemetry-with-container-namespaces">Correlating Telemetry with Container Namespaces</h2>
<p>Always enrich syscall telemetry with cgroup IDs and mount namespace identifiers so alerts map cleanly back to specific pods or systemd units.</p>
        `.trim(),
      },
    ];

    for (const postData of starterPosts) {
      const contentText = postData.contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const post = await prisma.post.create({
        data: {
          slug: postData.slug,
          title: postData.title,
          subtitle: postData.subtitle,
          excerpt: postData.excerpt,
          contentHtml: postData.contentHtml,
          contentText,
          status: 'PUBLISHED',
          difficulty: postData.difficulty,
          publishedAt: postData.publishedAt,
          contentUpdatedAt: postData.publishedAt,
          readingTimeMinutes: postData.readingTimeMinutes,
          wordCount: postData.wordCount,
          isFeatured: postData.isFeatured,
          authorId: authorProfile.id,
          categoryId: categoryMap.get(postData.categorySlug),
          featuredImageId: mediaMap.get(postData.featuredImageFile) || null,
          seo: {
            create: {
              seoTitle: postData.title.slice(0, 60),
              metaDescription: postData.excerpt.slice(0, 155),
              focusKeyword: postData.tags[0] || 'cybersecurity',
              secondaryKeywords: postData.tags,
              schemaType: 'TechArticle',
              auditScore: 88,
            },
          },
        },
      });

      for (const tagSlug of postData.tags) {
        const tagId = tagMap.get(tagSlug);
        if (tagId) {
          await prisma.postTag.create({
            data: { postId: post.id, tagId },
          });
        }
      }
    }
  } else {
    const starterImgMap = {
      'defending-against-ssrf-in-cloud-native-architectures': 'article-ssrf.webp',
      'hardening-oauth2-pkce-flows-against-token-interception': 'article-oauth.webp',
      'linux-kernel-observability-with-ebpf-for-incident-response': 'article-ebpf.webp',
    };
    for (const [postSlug, fileName] of Object.entries(starterImgMap)) {
      const assetId = mediaMap.get(fileName);
      if (assetId) {
        await prisma.post.updateMany({
          where: { slug: postSlug, featuredImageId: null },
          data: { featuredImageId: assetId },
        });
      }
    }
  }

  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
