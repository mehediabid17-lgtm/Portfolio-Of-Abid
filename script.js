// ============================================================================
// Portfolio Of Abid — Vanilla JavaScript (JSON-driven)
// ============================================================================
(function () {
  'use strict';
  window.__PORTFOLIO_BOOTING__ = true;

  const IS_FILE_PROTOCOL = window.location.protocol === 'file:';
  const APP_BASE_URL = (() => {
    try {
      const cs = document.currentScript && document.currentScript.src;
      if (cs) return new URL('./', cs).href;
    } catch (_) {}
    try {
      const scriptEl = document.querySelector('script[src*="script.js"]');
      if (scriptEl && scriptEl.src) return new URL('./', scriptEl.src).href;
    } catch (_) {}
    try {
      const href = window.location.href.split('#')[0].split('?')[0];
      return href.endsWith('/') ? href : href.replace(/\/[^/]*$/, '/');
    } catch (_) {
      return './';
    }
  })();

  const APP_BASE_PATH = (() => {
    try {
      return new URL(APP_BASE_URL).pathname || '/';
    } catch (_) {
      return '/';
    }
  })();

  const USE_HASH_ROUTING =
    IS_FILE_PROTOCOL ||
    window.location.pathname.endsWith('/index.html') ||
    window.location.hostname.endsWith('.github.io') ||
    APP_BASE_PATH !== '/';

  let portfolioData = window.__PORTFOLIO_DATA__ || {
    profile: {},
    navLinks: [
      { name: 'Home', href: '/' },
      { name: 'Projects', href: '/projects' },
      { name: 'Experience', href: '/experience' },
      { name: 'Certificates', href: '/certificates' },
      { name: 'Contact', href: '/contact' }
    ],
    education: [],
    experience: [],
    certificates: [],
    projects: [],
    skillCategories: [],
    customMilestones: []
  };
  let appConfig = window.__APP_CONFIG__ || { updatesFeed: { limit: 10 } };

  // --------------------------------------------------------------------------
  // Lucide-compatible SVG Icons
  // --------------------------------------------------------------------------
  const svgAttr =
    'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

  const ICONS = {
    menu: `<svg ${svgAttr}><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
    x: `<svg ${svgAttr}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    chevronRight: `<svg ${svgAttr}><path d="m9 18 6-6-6-6"/></svg>`,
    cpu: `<svg ${svgAttr}><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>`,
    terminal: `<svg ${svgAttr}><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>`,
    code2: `<svg ${svgAttr}><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>`,
    brain: `<svg ${svgAttr}><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>`,
    users: `<svg ${svgAttr}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    briefcase: `<svg ${svgAttr}><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`,
    graduationCap: `<svg ${svgAttr}><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>`,
    target: `<svg ${svgAttr}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    arrowDown: `<svg ${svgAttr}><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`,
    bookOpen: `<svg ${svgAttr}><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>`,
    award: `<svg ${svgAttr}><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></svg>`,
    layers: `<svg ${svgAttr}><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`,
    mail: `<svg ${svgAttr}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    home: `<svg ${svgAttr}><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
    externalLink: `<svg ${svgAttr}><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
    github: `<svg ${svgAttr}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
    mapPin: `<svg ${svgAttr}><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`,
    phone: `<svg ${svgAttr}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    linkedin: `<svg ${svgAttr}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`,
    facebook: `<svg ${svgAttr}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
    messageCircle: `<svg ${svgAttr}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    send: `<svg ${svgAttr}><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>`,
    loader2: `<svg ${svgAttr}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`,
    sun: `<svg ${svgAttr}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    moon: `<svg ${svgAttr}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    clock: `<svg ${svgAttr}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
  };

  // --------------------------------------------------------------------------
  // Portfolio Data & Configuration
  // --------------------------------------------------------------------------
  let PROFILE = portfolioData.profile || {};
  let NAV_LINKS = portfolioData.navLinks || [];
  let EDUCATION = portfolioData.education || [];
  let EXPERIENCE = portfolioData.experience || [];
  let CO_CURRICULAR = portfolioData.certificates || [];
  let PROJECTS = portfolioData.projects || [];
  let BASE_PROJECTS = Array.isArray(portfolioData.projects) ? [...portfolioData.projects] : [];
  let liveGithubRepos = [];
  let SKILL_CATEGORIES = [];
  let TYPEWRITER_WORDS = [];
  let CUSTOM_MILESTONES = [];

  function extractGithubRepoSlug(rawUrl) {
    const match = String(rawUrl || '').match(/github\.com\/([^/]+\/[^/?#]+)/i);
    if (!match || !match[1]) return '';
    return match[1].replace(/\.git$/i, '').toLowerCase();
  }

  function normalizeRepoToken(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '');
  }

  function formatRepoTitle(repoName) {
    return String(repoName || '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .map((word) => {
        if (!word) return '';
        if (word.length <= 3 && word === word.toUpperCase()) return word;
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }

  function formatRepoDateLabel(isoDate) {
    if (!isoDate) return 'GitHub Sync';
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return 'GitHub Sync';
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${months[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()}`;
  }

  function sanitizeHttpUrl(rawUrl) {
    const val = String(rawUrl || '').trim();
    if (!val || val === '#') return '';
    return /^https?:\/\//i.test(val) ? val : '';
  }

  function mergeGithubReposWithProjects(baseProjects, repos, fallbackUsername = '') {
    const curatedList = Array.isArray(baseProjects) ? baseProjects : [];
    const repoList = Array.isArray(repos) ? repos : [];
    if (!repoList.length) {
      return curatedList.map((p) => ({ ...p }));
    }

    const matchedRepoSlugs = new Set();

    const mergedCurated = curatedList.map((project) => {
      const projSlug = extractGithubRepoSlug(project.github);
      const projTitleToken = normalizeRepoToken(project.title);

      const matchedRepo = repoList.find((repo) => {
        const repoSlug = extractGithubRepoSlug(repo.url) || String(repo.fullName || '').toLowerCase();
        if (projSlug && repoSlug === projSlug) return true;
        const repoToken = normalizeRepoToken(repo.name);
        if (repoToken && projTitleToken && (projTitleToken.includes(repoToken) || repoToken.includes(projTitleToken))) {
          return true;
        }
        return false;
      });

      if (!matchedRepo) return { ...project };

      const slug = extractGithubRepoSlug(matchedRepo.url) || String(matchedRepo.fullName || '').toLowerCase();
      if (slug) matchedRepoSlugs.add(slug);

      const currentGithub = sanitizeHttpUrl(project.github);
      const currentLink = sanitizeHttpUrl(project.link);
      const repoHomepage = sanitizeHttpUrl(matchedRepo.homepage);

      return {
        ...project,
        github: currentGithub || matchedRepo.url || '',
        link: currentLink || repoHomepage || '',
        updatedAt: project.updatedAt || matchedRepo.pushedAt || matchedRepo.updatedAt || ''
      };
    });

    const autoSyncedProjects = [];
    for (const repo of repoList) {
      const slug = extractGithubRepoSlug(repo.url) || String(repo.fullName || '').toLowerCase();
      if (slug && matchedRepoSlugs.has(slug)) continue;
      if (!repo.name || !repo.url) continue;

      const owner =
        (slug && slug.split('/')[0]) ||
        fallbackUsername ||
        'mehediabid17-lgtm';

      const techTags = [];
      const seenTech = new Set();
      [
        ...(Array.isArray(repo.languages) ? repo.languages : [repo.language]),
        ...(Array.isArray(repo.frameworks) ? repo.frameworks : []),
        ...(Array.isArray(repo.topics) ? repo.topics : [])
      ].forEach((tag) => {
        const clean = String(tag || '').trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        if (seenTech.has(key)) return;
        seenTech.add(key);
        techTags.push(clean);
      });

      autoSyncedProjects.push({
        title: formatRepoTitle(repo.name),
        date: formatRepoDateLabel(repo.pushedAt || repo.createdAt),
        description:
          (repo.description && String(repo.description).trim()) ||
          `Open-source ${repo.language || 'software'} project synced directly from GitHub.`,
        image: `https://opengraph.githubassets.com/1/${encodeURIComponent(owner)}/${encodeURIComponent(repo.name)}`,
        tech: techTags.length ? techTags.slice(0, 6) : ['GitHub'],
        link: sanitizeHttpUrl(repo.homepage),
        github: repo.url,
        updatedAt: repo.pushedAt || repo.updatedAt || repo.createdAt || '',
        isAutoSynced: true
      });
    }

    return [...autoSyncedProjects, ...mergedCurated];
  }

  function hydrateDataBindings(nextPortfolioData, nextAppConfig) {
    if (nextPortfolioData) portfolioData = nextPortfolioData;
    if (nextAppConfig) appConfig = nextAppConfig;

    PROFILE = portfolioData.profile || {};
    NAV_LINKS = Array.isArray(portfolioData.navLinks) ? portfolioData.navLinks : [];
    EDUCATION = Array.isArray(portfolioData.education) ? portfolioData.education : [];
    EXPERIENCE = Array.isArray(portfolioData.experience) ? portfolioData.experience : [];
    CO_CURRICULAR = Array.isArray(portfolioData.certificates) ? portfolioData.certificates : [];
    BASE_PROJECTS = Array.isArray(portfolioData.projects) ? [...portfolioData.projects] : [];
    PROJECTS = mergeGithubReposWithProjects(BASE_PROJECTS, liveGithubRepos);
    SKILL_CATEGORIES = (portfolioData.skillCategories || []).map((cat) => ({
      ...cat,
      icon: ICONS[cat.iconKey] || ICONS.code2
    }));
    TYPEWRITER_WORDS = Array.isArray(PROFILE.typewriterWords) ? PROFILE.typewriterWords : [];
    CUSTOM_MILESTONES = Array.isArray(portfolioData.customMilestones)
      ? [...portfolioData.customMilestones]
      : [];
  }

  hydrateDataBindings(portfolioData, appConfig);

  // --------------------------------------------------------------------------
  // State & DOM References
  // --------------------------------------------------------------------------
  const navbar = document.getElementById('navbar');
  const desktopNavLinks = document.getElementById('desktop-nav-links');
  const mobileNavLinks = document.getElementById('mobile-nav-links');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const themeToggle = document.getElementById('theme-toggle');
  const pageRoot = document.getElementById('page-root');
  const mouseGlow = document.getElementById('mouse-glow');
  const floatingPackets = document.getElementById('floating-packets');
  const footerConnect = document.getElementById('footer-connect');

  const certModal = document.getElementById('certificate-modal');
  const certModalCard = document.getElementById('cert-modal-card');
  const certModalTitle = document.getElementById('cert-modal-title');
  const certModalImg = document.getElementById('cert-modal-img');
  const certModalLoader = document.getElementById('cert-modal-loader');
  const certModalCloseIcon = document.getElementById('cert-modal-close-icon');
  const certModalCloseBtn = document.getElementById('cert-modal-close-btn');

  let isMobileMenuOpen = false;
  let currentPath = '/';
  let currentTheme = 'day';
  let updatesFilter = 'all';
  let githubRange = 'last';
  let githubSelectedDayText = '';
  let githubDataLoadStarted = false;
  let typewriterTimer = null;
  let bdClockTimer = null;
  let revealObserver = null;
  let lastNavbarScrolled = null;
  let scrollTickPending = false;
  const prefersReducedMotionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  const isTouchOrMobileQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px), (hover: none)')
      : null;
  const hasFinePointerHoverQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: hover) and (pointer: fine)')
      : null;

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveAssetUrl(rawPath) {
    const p = String(rawPath || '').trim();
    if (!p) return '';
    if (/^(?:https?:|data:|blob:|mailto:|tel:|#)/i.test(p)) {
      return p;
    }
    const cleanRel = p.replace(/^\/+/, '');
    try {
      return new URL(cleanRel, APP_BASE_URL).href;
    } catch (_) {
      return cleanRel;
    }
  }

  function normalizePath(path) {
    if (!path || path === '/' || path === '/index.html') return '/';
    let cleaned = String(path).replace(/\/+$/, '');
    const baseNoTrail = APP_BASE_PATH.replace(/\/+$/, '');
    if (baseNoTrail && baseNoTrail !== '/' && cleaned.startsWith(baseNoTrail)) {
      cleaned = cleaned.slice(baseNoTrail.length) || '/';
    }
    if (cleaned === '/index.html') return '/';
    const validRoutes = NAV_LINKS.map((l) => l.href);
    return validRoutes.includes(cleaned) ? cleaned : '/';
  }

  function routeHref(route) {
    const normalized = normalizePath(route);
    if (USE_HASH_ROUTING) {
      return normalized === '/' ? './' : `#${normalized}`;
    }
    return normalized;
  }

  function getInitialPath() {
    if (window.location.hash) {
      const hashRoute = window.location.hash.slice(1);
      if (hashRoute.startsWith('/')) {
        return normalizePath(hashRoute);
      }
    }
    return normalizePath(window.location.pathname);
  }

  // --------------------------------------------------------------------------
  // Day / Night Mode Theme
  // --------------------------------------------------------------------------
  function applyTheme(theme) {
    currentTheme = theme === 'night' ? 'night' : 'day';
    document.documentElement.setAttribute('data-theme', currentTheme);

    const themeMeta = document.getElementById('theme-color-meta');
    if (themeMeta) {
      themeMeta.setAttribute('content', currentTheme === 'day' ? '#f8fafc' : '#0b0e14');
    }

    try {
      window.localStorage.setItem('portfolio-theme-v3', currentTheme);
    } catch (_) {
      // Ignore storage errors in restricted environments
    }

    if (themeToggle) {
      const isDay = currentTheme === 'day';
      const label = isDay ? 'Night' : 'Day';
      const actionLabel = isDay ? 'Switch to Night Mode' : 'Switch to Day Mode';
      themeToggle.innerHTML = `${isDay ? ICONS.moon : ICONS.sun}<span>${label}</span>`;
      themeToggle.setAttribute('aria-label', actionLabel);
      themeToggle.setAttribute('title', actionLabel);
      themeToggle.setAttribute('aria-pressed', String(isDay));
    }
  }

  function initTheme() {
    let savedTheme = 'day';
    try {
      const stored = window.localStorage.getItem('portfolio-theme-v3');
      if (stored === 'day' || stored === 'night') {
        savedTheme = stored;
      }
    } catch (_) {
      savedTheme = 'day';
    }
    applyTheme(savedTheme);

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        applyTheme(currentTheme === 'day' ? 'night' : 'day');
      });
    }
  }

  // --------------------------------------------------------------------------
  // Ambient Background Initialization
  // --------------------------------------------------------------------------
  function initFloatingPackets() {
    if (!floatingPackets) return;
    if (
      (isTouchOrMobileQuery && isTouchOrMobileQuery.matches) ||
      (prefersReducedMotionQuery && prefersReducedMotionQuery.matches)
    ) {
      floatingPackets.innerHTML = '';
      return;
    }

    let html = '';

    for (let i = 0; i < 5; i++) {
      const left = (Math.random() * 100).toFixed(2);
      const duration = (15 + Math.random() * 15).toFixed(2);
      const delay = (Math.random() * 10).toFixed(2);
      html += `<div class="data-packet" style="left:${left}%;animation-duration:${duration}s;animation-delay:${delay}s;"></div>`;
    }

    const terms = ['DATA', 'ML', 'AI'];
    terms.forEach((term, i) => {
      const left = (Math.random() * 100).toFixed(2);
      const top = (Math.random() * 100).toFixed(2);
      const duration = (8 + Math.random() * 8).toFixed(2);
      const delay = i * 4;
      html += `<div class="tech-term" style="left:${left}%;top:${top}%;animation-duration:${duration}s;animation-delay:${delay}s;">${term}</div>`;
    });

    floatingPackets.innerHTML = html;
  }

  function initMouseGlow() {
    if (!mouseGlow) return;
    if (
      !hasFinePointerHoverQuery ||
      !hasFinePointerHoverQuery.matches ||
      (prefersReducedMotionQuery && prefersReducedMotionQuery.matches)
    ) {
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let hasMoved = false;
    let rafId = null;

    function tick() {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) {
        currentX = targetX;
        currentY = targetY;
        mouseGlow.style.transform = `translate3d(${currentX - 300}px, ${currentY - 300}px, 0)`;
        rafId = null;
        return;
      }

      currentX += dx * 0.14;
      currentY += dy * 0.14;
      mouseGlow.style.transform = `translate3d(${currentX - 300}px, ${currentY - 300}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!hasMoved) {
          hasMoved = true;
          currentX = targetX;
          currentY = targetY;
          mouseGlow.style.transform = `translate3d(${currentX - 300}px, ${currentY - 300}px, 0)`;
          return;
        }
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { passive: true }
    );
  }

  // --------------------------------------------------------------------------
  // Navbar & Mobile Menu
  // --------------------------------------------------------------------------
  function updateNavbarScrollState() {
    if (!navbar) return;
    const isScrolled = window.scrollY > 20 || currentPath !== '/';
    if (isScrolled === lastNavbarScrolled) return;
    lastNavbarScrolled = isScrolled;
    navbar.classList.toggle('scrolled', isScrolled);
  }

  function updateMobileMenuDom() {
    if (mobileMenuToggle) {
      mobileMenuToggle.innerHTML = isMobileMenuOpen ? ICONS.x : ICONS.menu;
      mobileMenuToggle.setAttribute('aria-expanded', String(isMobileMenuOpen));
    }

    if (mobileMenu) {
      mobileMenu.classList.toggle('open', isMobileMenuOpen);
    }
  }

  function renderNavbar() {
    if (desktopNavLinks) {
      desktopNavLinks.innerHTML = NAV_LINKS.map((link) => {
        const isActive = currentPath === link.href;
        return `
          <a href="${escapeHtml(routeHref(link.href))}" data-route="${escapeHtml(link.href)}" class="nav-link ${isActive ? 'active' : ''}">
            ${escapeHtml(link.name)}
            ${isActive ? '<span class="nav-link-underline"></span>' : ''}
          </a>
        `;
      }).join('');
    }

    if (mobileNavLinks) {
      mobileNavLinks.innerHTML =
        NAV_LINKS.map((link) => {
          const isActive = currentPath === link.href;
          return `
            <a href="${escapeHtml(routeHref(link.href))}" data-route="${escapeHtml(link.href)}" class="mobile-nav-link ${isActive ? 'active' : ''}">
              ${escapeHtml(link.name)}
            </a>
          `;
        }).join('') +
        `
          <a
            href="${escapeHtml(PROFILE.cvUrl || 'https://drive.google.com/file/d/1av2uOGhOnMayS2xQPic2vAB0hcpmdG3h/view?usp=sharing')}"
            target="_blank"
            rel="noopener noreferrer"
            class="mobile-cv-btn"
          >
            CV
          </a>
        `;
    }

    updateMobileMenuDom();
  }

  function setMobileMenu(open) {
    isMobileMenuOpen = Boolean(open);
    updateMobileMenuDom();
  }

  // --------------------------------------------------------------------------
  // Home & Shared Page Sections
  // --------------------------------------------------------------------------

  const TIMELINE_MONTHS = {
    january: 0,
    jan: 0,
    february: 1,
    feb: 1,
    march: 2,
    mar: 2,
    april: 3,
    apr: 3,
    may: 4,
    june: 5,
    jun: 5,
    july: 6,
    jul: 6,
    august: 7,
    aug: 7,
    september: 8,
    sep: 8,
    sept: 8,
    october: 9,
    oct: 9,
    november: 10,
    nov: 10,
    december: 11,
    dec: 11
  };

  function parseMilestoneSortScore(dateStr, updatedAt, priorityOffset = 0) {
    const text = String(dateStr || '').trim();
    const lower = text.toLowerCase();

    const yearMatches = text.match(/\b(20\d{2})\b/g);
    const maxYear = yearMatches ? Math.max(...yearMatches.map((y) => Number(y))) : null;

    let month = null;
    for (const [name, idx] of Object.entries(TIMELINE_MONTHS)) {
      if (new RegExp(`\\b${name}\\b`, 'i').test(lower)) {
        month = idx;
        break;
      }
    }

    const isOngoing = /\b(present|updating|in progress|running|ongoing)\b/i.test(lower);
    const isRange = /20\d{2}\s*-\s*20\d{2}/.test(lower);

    let derivedUtc = 0;
    if (maxYear !== null) {
      let resolvedMonth = month !== null ? month : 5;
      let dayBias = 15;
      if (isOngoing) {
        dayBias = 28;
        resolvedMonth = month !== null ? Math.min(10, Math.max(month + 8, 9)) : 8;
      } else if (isRange && maxYear === 2026 && month === null) {
        resolvedMonth = 1;
      }
      derivedUtc = Date.UTC(maxYear, resolvedMonth, dayBias);
    } else if (isOngoing) {
      derivedUtc = Date.UTC(2026, 10, 16);
    }

    let finalUtc = derivedUtc;
    if (updatedAt) {
      const parsed = Date.parse(updatedAt);
      if (!Number.isNaN(parsed)) {
        finalUtc = Math.max(derivedUtc, parsed);
      }
    }

    return finalUtc * 1000 + priorityOffset;
  }

  function getLatestUpdatesFeed(limit = 10) {
    const projectItems = PROJECTS.map((item, idx) => ({
      id: `project-${idx}`,
      category: 'Project',
      categoryRoute: '/projects',
      categoryLabel: 'Projects',
      title: item.title,
      subtitle: item.tech.join(' · '),
      dateLabel: item.date || 'Project',
      description: item.description,
      liveUrl: item.link && item.link !== '#' ? item.link : '',
      githubUrl: item.github && item.github !== '#' ? item.github : '',
      certUrl: '',
      sortScore: parseMilestoneSortScore(item.date, item.updatedAt, 900 - idx)
    })).sort((a, b) => b.sortScore - a.sortScore);

    const experienceItems = EXPERIENCE.map((item, idx) => ({
      id: `exp-${idx}`,
      category: 'Experience',
      categoryRoute: '/experience',
      categoryLabel: 'Experience',
      title: item.role,
      subtitle: item.company,
      dateLabel: item.duration,
      description: item.description,
      liveUrl: '',
      githubUrl: '',
      certUrl: item.certificate || '',
      sortScore: parseMilestoneSortScore(item.duration, item.updatedAt, 850 - idx)
    })).sort((a, b) => b.sortScore - a.sortScore);

    const certificateItems = CO_CURRICULAR.map((item, idx) => ({
      id: `cert-${idx}`,
      category: 'Certificate',
      categoryRoute: '/certificates',
      categoryLabel: 'Certificates',
      title: item.title,
      subtitle: item.organization,
      dateLabel: item.year,
      description: item.description,
      liveUrl: '',
      githubUrl: '',
      certUrl: item.certificate || '',
      sortScore: parseMilestoneSortScore(item.year, item.updatedAt, 800 - idx)
    })).sort((a, b) => b.sortScore - a.sortScore);

    const customItems = CUSTOM_MILESTONES.map((item, idx) => {
      const cat = item.category || 'Milestone';
      const routeMap = {
        Project: '/projects',
        Experience: '/experience',
        Certificate: '/certificates'
      };
      const labelMap = {
        Project: 'Projects',
        Experience: 'Experience',
        Certificate: 'Certificates'
      };
      return {
        id: `custom-${idx}`,
        category: cat,
        categoryRoute: item.route || routeMap[cat] || '/',
        categoryLabel: labelMap[cat] || 'Journey',
        title: item.title,
        subtitle: item.subtitle || 'Milestone Update',
        dateLabel: item.date || 'New',
        description: item.description || '',
        liveUrl: item.liveUrl || '',
        githubUrl: item.githubUrl || '',
        certUrl: item.certUrl || '',
        sortScore: parseMilestoneSortScore(item.date, item.updatedAt, 999 + (CUSTOM_MILESTONES.length - idx))
      };
    }).sort((a, b) => b.sortScore - a.sortScore);

    // Ensure configured minimum key projects + balanced mix of work experiences & certificates + any custom milestones
    const feedConfig = appConfig.updatesFeed || {};
    const targetLimit = limit || feedConfig.limit || 10;
    const minProjects = typeof feedConfig.minProjects === 'number' ? feedConfig.minProjects : 3;
    const selectedProjects = projectItems.slice(0, minProjects);
    const remainingSlots = Math.max(0, targetLimit - selectedProjects.length);

    const pickedCustom = customItems.slice(0, remainingSlots);
    const slotsAfterCustom = Math.max(0, remainingSlots - pickedCustom.length);

    const minExp = typeof feedConfig.minExperiences === 'number' ? feedConfig.minExperiences : 3;
    const minCert = typeof feedConfig.minCertificates === 'number' ? feedConfig.minCertificates : 3;
    const minExpCount = Math.min(minExp, experienceItems.length, slotsAfterCustom);
    const minCertCount = Math.min(minCert, certificateItems.length, Math.max(0, slotsAfterCustom - minExpCount));

    const pickedExp = experienceItems.slice(0, minExpCount);
    const pickedCert = certificateItems.slice(0, minCertCount);

    const overflowPool = [
      ...projectItems.slice(minProjects),
      ...experienceItems.slice(minExpCount),
      ...certificateItems.slice(minCertCount)
    ].sort((a, b) => b.sortScore - a.sortScore);

    const extraNeeded = Math.max(0, slotsAfterCustom - pickedExp.length - pickedCert.length);
    const pickedExtra = overflowPool.slice(0, extraNeeded);

    return [
      ...pickedCustom,
      ...selectedProjects,
      ...pickedExp,
      ...pickedCert,
      ...pickedExtra
    ]
      .sort((a, b) => b.sortScore - a.sortScore)
      .slice(0, targetLimit);
  }

  function estimateMilestoneReadTime(item) {
    if (item && item.readingTime) return String(item.readingTime);
    const text = [item?.title, item?.subtitle, item?.description, item?.category]
      .filter(Boolean)
      .join(' ')
      .trim();
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 45));
    return `${minutes} min read`;
  }

  function renderHomeLatestUpdatesSection() {
    const feed = getLatestUpdatesFeed((appConfig.updatesFeed && appConfig.updatesFeed.limit) || 10);
    const counts = {
      all: feed.length,
      Project: feed.filter((item) => item.category === 'Project').length,
      Experience: feed.filter((item) => item.category === 'Experience').length,
      Certificate: feed.filter((item) => item.category === 'Certificate').length
    };

    const visibleItems =
      updatesFilter === 'all'
        ? feed
        : feed.filter((item) => item.category === updatesFilter);

    const filterButtons = [
      { id: 'all', label: `All (${counts.all})` },
      { id: 'Project', label: `Projects (${counts.Project})` },
      { id: 'Experience', label: `Experience (${counts.Experience})` },
      { id: 'Certificate', label: `Certificates (${counts.Certificate})` }
    ];

    return `
      <section id="latest-updates-section" class="updates-section">
        <div class="container-xl">
          <div class="section-header-center updates-header">
            <span class="updates-kicker">Timeline &amp; Activity</span>
            <h2 class="page-title">Latest Updates: <span class="text-violet-500">News &amp; Milestones</span></h2>

            <div class="updates-filters" role="group" aria-label="Filter latest updates">
              ${filterButtons
                .map(
                  (btn) => `
                <button
                  type="button"
                  class="updates-filter-btn${updatesFilter === btn.id ? ' active' : ''}"
                  data-updates-filter="${btn.id}"
                  aria-pressed="${updatesFilter === btn.id ? 'true' : 'false'}"
                >
                  ${escapeHtml(btn.label)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="updates-timeline">
            ${visibleItems
              .map((item, idx) => {
                const nodeModifier =
                  item.category === 'Project'
                    ? 'is-project'
                    : item.category === 'Experience'
                    ? 'is-experience'
                    : 'is-certificate';
                const sideClass = idx % 2 === 0 ? 'is-left' : 'is-right';
                const markerNum = String(idx + 1).padStart(2, '0');
                const readTime = estimateMilestoneReadTime(item);
                const isNewestOverall = Boolean(feed[0] && item.id === feed[0].id);

                return `
                  <article class="updates-item ${sideClass} reveal-up" style="transition-delay: ${Math.min(idx * 20, 80)}ms">
                    <div class="updates-rail-col" aria-hidden="true">
                      <span class="updates-node ${nodeModifier}">${escapeHtml(markerNum)}</span>
                    </div>

                    <div class="updates-opposite">
                      <span class="updates-opposite-date">${escapeHtml(item.dateLabel)}</span>
                      <span class="updates-opposite-read">${ICONS.clock}<span>${escapeHtml(readTime)}</span></span>
                    </div>

                    <div class="warp-card updates-card">
                      <div class="updates-meta">
                        ${isNewestOverall ? '<span class="updates-latest-label">Latest</span><span class="updates-sep" aria-hidden="true">&middot;</span>' : ''}
                        <span class="updates-meta-cat ${nodeModifier}">${escapeHtml(item.category)}</span>
                        <span class="updates-sep" aria-hidden="true">&middot;</span>
                        <span class="updates-meta-org">${escapeHtml(item.subtitle)}</span>
                      </div>

                      <h3 class="updates-card-title">${escapeHtml(item.title)}</h3>
                      <p class="updates-card-desc">${escapeHtml(item.description)}</p>

                      <div class="updates-card-actions">
                        ${
                          item.certUrl
                            ? `<button type="button" class="updates-action-btn" data-cert-url="${escapeHtml(resolveAssetUrl(item.certUrl))}" data-cert-title="${escapeHtml(item.title)}">View Certificate ${ICONS.externalLink}</button>`
                            : ''
                        }
                        ${
                          item.liveUrl
                            ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener noreferrer" class="updates-action-link">Live Demo ${ICONS.externalLink}</a>`
                            : ''
                        }
                        ${
                          item.githubUrl
                            ? `<a href="${escapeHtml(item.githubUrl)}" target="_blank" rel="noopener noreferrer" class="updates-action-link updates-action-muted">Source ${ICONS.github}</a>`
                            : ''
                        }
                        <a href="${escapeHtml(routeHref(item.categoryRoute))}" data-route="${escapeHtml(item.categoryRoute)}" class="updates-action-route">
                          Explore ${escapeHtml(item.categoryLabel)} ${ICONS.chevronRight}
                        </a>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  function refreshLatestUpdatesSection(makeVisibleImmediately = false) {
    const existing = document.getElementById('latest-updates-section');
    if (!existing) return;
    existing.outerHTML = renderHomeLatestUpdatesSection();
    if (makeVisibleImmediately) {
      document
        .querySelectorAll('#latest-updates-section .reveal-up')
        .forEach((el) => el.classList.add('is-visible'));
    } else {
      initObservers();
    }
  }

  window.PortfolioUpdates = {
    add(milestone) {
      if (!milestone || !milestone.title) return getLatestUpdatesFeed(10);
      CUSTOM_MILESTONES.unshift({
        ...milestone,
        updatedAt: milestone.updatedAt || new Date().toISOString()
      });
      if (currentPath === '/') {
        refreshLatestUpdatesSection(true);
      }
      return getLatestUpdatesFeed(10);
    },
    getFeed() {
      return getLatestUpdatesFeed(10);
    }
  };

  function renderHomeSkillsSection() {
    return `
      <section class="home-skills-section">
        <div class="container-xl">
          <div class="section-header-center">
            <h2 class="page-title">Expertise</h2>
            <p class="page-subtitle">Technical stack and statistical tools in my environment.</p>
          </div>

          <div class="skills-grid">
            ${SKILL_CATEGORIES.map(
              (cat) => `
              <div class="warp-card skill-card reveal-up">
                <div class="skill-card-head">
                  <div class="skill-icon-box">
                    ${cat.icon}
                  </div>
                  <h3 class="skill-cat-title">${escapeHtml(cat.title)}</h3>
                </div>
                <div class="skill-list">
                  ${cat.skills
                    .map(
                      (skill) => `
                    <div>
                      <div class="skill-row-head">
                        <span class="skill-name">${escapeHtml(skill.name)}</span>
                        <span class="skill-pct">${skill.level}%</span>
                      </div>
                      <div class="skill-track">
                        <div class="skill-bar" style="width: ${skill.level}%" data-level="${skill.level}"></div>
                      </div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
            ).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function getInstitutionLogoSvg(logoKey) {
    if (logoKey === 'diu') {
      return `
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="diu-crest-grad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="55%" stop-color="#2563eb" />
              <stop offset="100%" stop-color="#10b981" />
            </linearGradient>
          </defs>
          <path d="M24 4L40 10V22.5C40 32.8 33.1 40.7 24 44C14.9 40.7 8 32.8 8 22.5V10L24 4Z" fill="url(#diu-crest-grad)" fill-opacity="0.16" stroke="url(#diu-crest-grad)" stroke-width="2" stroke-linejoin="round" />
          <path d="M16 17.5C18.5 16 21.5 16 24 17.5C26.5 16 29.5 16 32 17.5V25.5C29.5 24 26.5 24 24 25.5C21.5 24 18.5 24 16 25.5V17.5Z" stroke="#60a5fa" stroke-width="1.6" stroke-linejoin="round" />
          <line x1="24" y1="17.5" x2="24" y2="25.5" stroke="#60a5fa" stroke-width="1.6" />
          <text x="24" y="36.2" text-anchor="middle" fill="currentColor" font-size="8.2" font-weight="800" font-family="ui-sans-serif, system-ui, sans-serif" letter-spacing="0.8">DIU</text>
        </svg>
      `;
    }
    if (logoKey === 'nhmsc') {
      return `
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="nhmsc-crest-grad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="100%" stop-color="#0284c7" />
            </linearGradient>
          </defs>
          <path d="M24 4L40 10V22.5C40 32.8 33.1 40.7 24 44C14.9 40.7 8 32.8 8 22.5V10L24 4Z" fill="url(#nhmsc-crest-grad)" fill-opacity="0.16" stroke="url(#nhmsc-crest-grad)" stroke-width="2" stroke-linejoin="round" />
          <path d="M24 11.5L32.5 15.8L24 20.1L15.5 15.8L24 11.5Z" stroke="var(--color-accent, #0284c7)" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M18.5 17.8V22.2C18.5 23.8 21 25 24 25C27 25 29.5 23.8 29.5 22.2V17.8" stroke="var(--color-accent, #0284c7)" stroke-width="1.6" stroke-linecap="round" />
          <text x="24" y="36" text-anchor="middle" fill="currentColor" font-size="6.4" font-weight="800" font-family="ui-sans-serif, system-ui, sans-serif" letter-spacing="0.35">NHMSC</text>
        </svg>
      `;
    }
    return ICONS.graduationCap;
  }

  function renderHomeEducationAndVisionSection() {
    return `
      <section id="education-section" class="edu-vision-section">
        <div class="container-xl edu-vision-grid">
          <div class="edu-col">
            <div class="edu-vision-head">
              <span class="updates-kicker">Academic Background</span>
              <h2 class="page-title">Education</h2>
            </div>

            <div class="edu-timeline">
              ${EDUCATION.map((item, idx) => {
                const accent = item.accent || (idx === 0 ? 'violet' : idx === 1 ? 'blue' : 'emerald');
                const isInProgress = /running|progress|present/i.test(String(item.status || item.year || ''));
                const statusLabel = item.status || (isInProgress ? 'In progress' : 'Completed');
                const statusModifier = isInProgress ? 'is-progress' : 'is-completed';
                const levelTag = item.level ? `${item.level} · ${item.year}` : item.year;
                const logoUrl = item.logo ? resolveAssetUrl(item.logo) : '';

                return `
                  <article class="edu-timeline-item reveal-up" style="transition-delay: ${Math.min(idx * 45, 140)}ms">
                    <div class="edu-rail-col" aria-hidden="true">
                      <span class="edu-node is-${escapeHtml(accent)}"></span>
                    </div>

                    <div class="warp-card edu-timeline-card">
                      <div class="edu-card-logo is-${escapeHtml(accent)}${logoUrl ? ' has-photo' : ''}">
                        ${
                          logoUrl
                            ? `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(item.institution)} logo" width="54" height="54" loading="lazy" decoding="async" onerror="this.style.display='none'" />`
                            : getInstitutionLogoSvg(item.logoKey)
                        }
                      </div>

                      <div class="edu-card-main">
                        <span class="edu-card-meta is-${escapeHtml(accent)}">${escapeHtml(levelTag)}</span>
                        <h3 class="edu-card-degree">${escapeHtml(item.degree)}</h3>
                        <p class="edu-card-institution">${escapeHtml(item.institution)}</p>
                      </div>

                      <div class="edu-card-status-wrap">
                        <span class="edu-card-status ${statusModifier}">${escapeHtml(statusLabel)}</span>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </div>

          <div class="vision-col">
            <div class="edu-vision-head">
              <span class="updates-kicker">Future Direction</span>
              <h2 class="page-title">My Vision</h2>
            </div>

            <div class="warp-card vision-card reveal-up">
              <div class="vision-glow-tr"></div>
              <div class="vision-glow-bl"></div>

              <div class="vision-flex">
                <div class="vision-icon-box">
                  ${ICONS.target}
                </div>
                <div>
                  <p class="vision-quote">
                    &ldquo;${escapeHtml(
                      PROFILE.visionQuote ||
                        'My vision is to become a highly skilled software engineer and data science professional with expertise in machine learning and artificial intelligence. I aim to combine my technical proficiency with analytical thinking to design intelligent, data-driven solutions that solve real-world problems. By leveraging the power of AI and modern software development, I strive to create innovative systems that enhance efficiency, improve decision-making, and contribute to technological advancement. I am committed to continuous learning and growth, with the goal of making a meaningful impact in the evolving world of data and intelligent technologies.'
                    )}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // --------------------------------------------------------------------------
  // Home GitHub Contributions Section
  // --------------------------------------------------------------------------
  const DEFAULT_GITHUB_ACTIVE_DAYS = [
    { date: '2025-11-16', count: 1, level: 1 },
    { date: '2026-01-07', count: 4, level: 2 },
    { date: '2026-04-08', count: 6, level: 3 },
    { date: '2026-04-10', count: 9, level: 4 },
    { date: '2026-04-11', count: 11, level: 4 },
    { date: '2026-04-12', count: 3, level: 2 },
    { date: '2026-04-19', count: 1, level: 1 },
    { date: '2026-04-28', count: 1, level: 1 },
    { date: '2026-04-29', count: 1, level: 1 },
    { date: '2026-04-30', count: 2, level: 1 },
    { date: '2026-05-01', count: 1, level: 1 },
    { date: '2026-11-17', count: 7, level: 3 },
    { date: '2026-11-18', count: 3, level: 2 },
    { date: '2026-11-19', count: 5, level: 2 },
    { date: '2026-11-20', count: 5, level: 2 }
  ];

  const DEFAULT_GITHUB_REPOS = [
    {
      name: 'happy-6th-Anniversary',
      url: 'https://github.com/mehediabid17-lgtm/happy-6th-Anniversary',
      homepage: 'https://happy-6th-anniversary-zeta.vercel.app',
      language: 'TypeScript',
      pushedAt: '2026-12-15'
    },
    {
      name: 'LabFix---University-Lab-Maintenance',
      url: 'https://github.com/mehediabid17-lgtm/LabFix---University-Lab-Maintenance',
      homepage: 'https://labfix-1.ai.studio/',
      language: 'JavaScript',
      pushedAt: '2026-12-13'
    },
    {
      name: 'Portfolio-Of-Abid',
      url: 'https://github.com/mehediabid17-lgtm/Portfolio-Of-Abid',
      homepage: 'https://portfolioofabid.vercel.app',
      language: 'JavaScript',
      pushedAt: '2026-12-05'
    },
    {
      name: 'Agrapathik-Website',
      url: 'https://github.com/mehediabid17-lgtm/Agrapathik-Website',
      homepage: 'https://prantokarmokar365.github.io/Agrapathik-Website/',
      language: 'HTML',
      pushedAt: '2026-07-20'
    },
    {
      name: 'Banking_Transaction_Management_System',
      url: 'https://github.com/mehediabid17-lgtm/Banking_Transaction_Management_System',
      language: 'C',
      pushedAt: '2026-01-07'
    }
  ];

  const GH_MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function extractGithubUsername() {
    const socials = Array.isArray(PROFILE.socials) ? PROFILE.socials : [];
    const gh = socials.find((s) => String(s.name || '').toLowerCase() === 'github');
    if (gh && gh.url) {
      const match = String(gh.url).match(/github\.com\/([^/?#]+)/i);
      if (match && match[1]) return match[1];
    }
    return 'mehediabid17-lgtm';
  }

  function buildFullYearRangeDays(startIso, endIso, activeList) {
    const byDate = new Map();
    for (let i = 0; i < activeList.length; i += 1) {
      const item = activeList[i];
      if (item && item.date) {
        byDate.set(item.date, {
          date: item.date,
          count: Number(item.count) || 0,
          level: Math.max(0, Math.min(4, Number(item.level) || 0))
        });
      }
    }

    const startMs = Date.parse(`${startIso}T00:00:00Z`);
    const endMs = Date.parse(`${endIso}T00:00:00Z`);
    const out = [];
    for (let ms = startMs; ms <= endMs; ms += 86400000) {
      const iso = new Date(ms).toISOString().slice(0, 10);
      out.push(byDate.get(iso) || { date: iso, count: 0, level: 0 });
    }
    return out;
  }

  let githubActivityState = {
    username: extractGithubUsername(),
    isLive: false,
    totalsByYear: { '2025': 1, '2026': 59 },
    contributions: buildFullYearRangeDays('2025-01-01', '2026-12-31', DEFAULT_GITHUB_ACTIVE_DAYS),
    profile: {
      login: 'mehediabid17-lgtm',
      htmlUrl: 'https://github.com/mehediabid17-lgtm',
      publicRepos: 2,
      followers: 1
    },
    repos: DEFAULT_GITHUB_REPOS
  };

  function formatIsoDateLabel(isoDate) {
    const parts = String(isoDate || '').split('-');
    if (parts.length !== 3) return isoDate;
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    return `${GH_MONTH_SHORT[month] || ''} ${day}, ${year}`;
  }

  function formatContributionReadout(day) {
    if (!day || !day.date) return 'Hover or tap any square to inspect daily commits';
    const label = formatIsoDateLabel(day.date);
    if (!day.count) return `No contributions on ${label}`;
    return `${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${label}`;
  }

  function getGithubHeatmapSnapshot(rangeKey) {
    const allList = Array.isArray(githubActivityState.contributions)
      ? githubActivityState.contributions
      : [];

    const byDate = new Map();
    for (let i = 0; i < allList.length; i += 1) {
      const c = allList[i];
      if (c && c.date) {
        byDate.set(c.date, {
          date: c.date,
          count: Number(c.count) || 0,
          level: Math.max(0, Math.min(4, Number(c.level) || 0))
        });
      }
    }

    const bdToday = (() => {
      try {
        const now = new Date(Date.now() + 6 * 3600000);
        return now.toISOString().slice(0, 10);
      } catch (_) {
        return '2026-11-20';
      }
    })();

    const sortedDates = [...byDate.keys()].sort();
    const latestActiveOrToday = (() => {
      let maxDate = bdToday;
      for (const item of byDate.values()) {
        if (item.count > 0 && item.date > maxDate) maxDate = item.date;
      }
      if (sortedDates.length > 0 && sortedDates[sortedDates.length - 1] < maxDate) {
        return sortedDates[sortedDates.length - 1];
      }
      return maxDate;
    })();

    let rangeStartIso;
    let rangeEndIso;

    if (rangeKey === 'last') {
      const endMs = Date.parse(`${latestActiveOrToday}T00:00:00Z`);
      const endWeekday = new Date(endMs).getUTCDay();
      const startMs = endMs - (52 * 7 + endWeekday) * 86400000;
      rangeStartIso = new Date(startMs).toISOString().slice(0, 10);
      rangeEndIso = latestActiveOrToday;
    } else {
      rangeStartIso = `${rangeKey}-01-01`;
      rangeEndIso = `${rangeKey}-12-31`;
    }

    const days = [];
    const startMs = Date.parse(`${rangeStartIso}T00:00:00Z`);
    const endMs = Date.parse(`${rangeEndIso}T00:00:00Z`);
    for (let ms = startMs; ms <= endMs; ms += 86400000) {
      const iso = new Date(ms).toISOString().slice(0, 10);
      days.push(byDate.get(iso) || { date: iso, count: 0, level: 0 });
    }

    const firstWeekday = days.length ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0;
    const lastWeekday = days.length ? new Date(`${days[days.length - 1].date}T00:00:00Z`).getUTCDay() : 6;
    const gridCells = [];
    for (let i = 0; i < firstWeekday; i += 1) gridCells.push(null);
    for (let i = 0; i < days.length; i += 1) gridCells.push(days[i]);
    for (let i = lastWeekday + 1; i < 7; i += 1) gridCells.push(null);

    const weekCount = Math.ceil(gridCells.length / 7);
    const monthMarks = [];
    let lastLabeledMonth = -1;
    for (let w = 0; w < weekCount; w += 1) {
      const colDays = gridCells.slice(w * 7, w * 7 + 7).filter(Boolean);
      if (!colDays.length) continue;
      const firstOfMonthCell = colDays.find((d) => d.date.endsWith('-01'));
      const refCell = firstOfMonthCell || (w === 0 ? colDays[0] : null);
      if (refCell) {
        const mIdx = Number(refCell.date.slice(5, 7)) - 1;
        if (mIdx !== lastLabeledMonth) {
          if (!monthMarks.length || w - monthMarks[monthMarks.length - 1].weekIndex >= 2) {
            monthMarks.push({ weekIndex: w, label: GH_MONTH_SHORT[mIdx] || '' });
            lastLabeledMonth = mIdx;
          }
        }
      }
    }

    let total = 0;
    let activeDays = 0;
    let bestDay = null;
    let longestStreak = 0;
    let runningStreak = 0;

    for (let i = 0; i < days.length; i += 1) {
      const d = days[i];
      total += d.count;
      if (d.count > 0) {
        activeDays += 1;
        runningStreak += 1;
        if (runningStreak > longestStreak) longestStreak = runningStreak;
        if (!bestDay || d.count > bestDay.count || (d.count === bestDay.count && d.date > bestDay.date)) {
          bestDay = d;
        }
      } else {
        runningStreak = 0;
      }
    }

    let currentStreak = 0;
    if (days.length > 0) {
      let anchorIdx = days.length - 1;
      for (let i = days.length - 1; i >= 0; i -= 1) {
        if (days[i].date <= latestActiveOrToday) {
          anchorIdx = i;
          break;
        }
      }
      const tailHasActivity =
        days[anchorIdx].count > 0 || (anchorIdx > 0 && days[anchorIdx - 1].count > 0);
      if (tailHasActivity) {
        let idx = days[anchorIdx].count > 0 ? anchorIdx : anchorIdx - 1;
        while (idx >= 0 && days[idx].count > 0) {
          currentStreak += 1;
          idx -= 1;
        }
      }
    }

    return {
      rangeKey,
      days,
      gridCells,
      weekCount,
      monthMarks,
      total,
      activeDays,
      currentStreak,
      longestStreak,
      bestDay
    };
  }

  function renderHomeGithubContributionsSection() {
    const username = extractGithubUsername();
    const profileUrl =
      (githubActivityState.profile && githubActivityState.profile.htmlUrl) ||
      `https://github.com/${username}`;
    const publicRepos =
      (githubActivityState.profile && githubActivityState.profile.publicRepos) ||
      (githubActivityState.repos && githubActivityState.repos.length) ||
      2;

    const availableYears = Object.keys(githubActivityState.totalsByYear || {})
      .filter((y) => /^\d{4}$/.test(y))
      .sort((a, b) => Number(b) - Number(a));
    if (!availableYears.length) {
      availableYears.push('2026', '2025');
    }

    const activeRange =
      githubRange === 'last' || availableYears.includes(githubRange) ? githubRange : 'last';
    const snapshot = getGithubHeatmapSnapshot(activeRange);
    const rangeButtons = [
      { id: 'last', label: 'Last Year' },
      ...availableYears.map((yr) => ({ id: yr, label: yr }))
    ];

    const rangeSummaryLabel =
      activeRange === 'last'
        ? `${snapshot.total} contributions in the last 12 months`
        : `${snapshot.total} contributions in ${activeRange}`;

    const readoutText =
      githubSelectedDayText ||
      (snapshot.bestDay
        ? `Peak activity: ${formatContributionReadout(snapshot.bestDay)}`
        : 'Hover or tap any square to inspect commits');

    const repos = Array.isArray(githubActivityState.repos) ? githubActivityState.repos.slice(0, 3) : [];

    return `
      <section id="github-contributions-section" class="github-contrib-section">
        <div class="container-xl">
          <div class="section-header-center github-contrib-header">
            <span class="updates-kicker">Open Source Activity</span>
            <h2 class="page-title">GitHub <span class="text-violet-500">Contributions</span></h2>
            <p class="page-subtitle">Consistent commits, code experiments, and open-source repositories on GitHub.</p>
          </div>

          <div class="warp-card github-contrib-card reveal-up">
            <div class="github-contrib-top">
              <div class="github-identity">
                <a
                  href="${escapeHtml(profileUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="github-avatar-link"
                  aria-label="Visit ${escapeHtml(username)} on GitHub"
                >
                  ${ICONS.github}
                </a>
                <div class="github-identity-copy">
                  <div class="github-handle-row">
                    <a
                      href="${escapeHtml(profileUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="github-handle-link"
                    >
                      @${escapeHtml(username)}
                    </a>
                    <span class="updates-sep" aria-hidden="true">&middot;</span>
                    <span class="github-repo-count">${escapeHtml(String(publicRepos))} Public Repos</span>
                  </div>
                  <p class="github-range-summary">${escapeHtml(rangeSummaryLabel)}</p>
                </div>
              </div>

              <div class="github-top-controls">
                <div class="github-range-tabs" role="group" aria-label="Select GitHub contribution timeframe">
                  ${rangeButtons
                    .map(
                      (btn) => `
                    <button
                      type="button"
                      class="github-range-btn${activeRange === btn.id ? ' active' : ''}"
                      data-github-range="${escapeHtml(btn.id)}"
                      aria-pressed="${activeRange === btn.id ? 'true' : 'false'}"
                    >
                      ${escapeHtml(btn.label)}
                    </button>
                  `
                    )
                    .join('')}
                </div>

                <a
                  href="${escapeHtml(profileUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="github-profile-btn"
                >
                  <span>GitHub</span>
                  ${ICONS.externalLink}
                </a>
              </div>
            </div>

            <div class="github-stats-row">
              <div class="github-stat-item">
                <span class="github-stat-label">Total Contributions</span>
                <span class="github-stat-value">${escapeHtml(String(snapshot.total))}</span>
              </div>
              <div class="github-stat-item">
                <span class="github-stat-label">Best Day</span>
                <span class="github-stat-value">${snapshot.bestDay ? escapeHtml(`${snapshot.bestDay.count} commits`) : '0 commits'}</span>
              </div>
            </div>

            <div class="github-heatmap-wrap">
              <div class="github-heatmap-scroll" id="github-heatmap-scroll">
                <div class="github-heatmap-canvas" style="--gh-weeks: ${snapshot.weekCount};">
                  <div class="github-heatmap-months" aria-hidden="true">
                    ${snapshot.monthMarks
                      .map(
                        (mark) => `
                      <span class="github-month-label" style="grid-column: ${mark.weekIndex + 1};">${escapeHtml(mark.label)}</span>
                    `
                      )
                      .join('')}
                  </div>

                  <div class="github-heatmap-body">
                    <div class="github-weekdays" aria-hidden="true">
                      <span></span>
                      <span>Mon</span>
                      <span></span>
                      <span>Wed</span>
                      <span></span>
                      <span>Fri</span>
                      <span></span>
                    </div>

                    <div class="github-heatmap-grid" role="grid" aria-label="GitHub contribution calendar">
                      ${snapshot.gridCells
                        .map((cell) => {
                          if (!cell) {
                            return '<span class="github-cell is-empty-pad" aria-hidden="true"></span>';
                          }
                          const desc = formatContributionReadout(cell);
                          return `<button type="button" class="github-cell" data-level="${cell.level}" data-contrib-date="${escapeHtml(cell.date)}" data-contrib-count="${cell.count}" title="${escapeHtml(desc)}" aria-label="${escapeHtml(desc)}"></button>`;
                        })
                        .join('')}
                    </div>
                  </div>
                </div>
              </div>

              <div class="github-heatmap-footer">
                <p id="github-contrib-readout" class="github-contrib-readout">${escapeHtml(readoutText)}</p>

                <div class="github-legend" aria-label="Contribution intensity legend">
                  <span>Less</span>
                  <span class="github-cell github-legend-swatch" data-level="0" aria-hidden="true"></span>
                  <span class="github-cell github-legend-swatch" data-level="1" aria-hidden="true"></span>
                  <span class="github-cell github-legend-swatch" data-level="2" aria-hidden="true"></span>
                  <span class="github-cell github-legend-swatch" data-level="3" aria-hidden="true"></span>
                  <span class="github-cell github-legend-swatch" data-level="4" aria-hidden="true"></span>
                  <span>More</span>
                </div>
              </div>
            </div>

            ${
              repos.length
                ? `
              <div class="github-repos-row">
                <span class="github-repos-heading">Recent Repositories</span>
                <div class="github-repos-list">
                  ${repos
                    .map(
                      (repo) => `
                    <a
                      href="${escapeHtml(repo.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="github-repo-link"
                    >
                      <span class="github-repo-name">${escapeHtml(repo.name)}</span>
                      ${
                        repo.language
                          ? `<span class="updates-sep" aria-hidden="true">&middot;</span><span class="github-repo-lang">${escapeHtml(repo.language)}</span>`
                          : ''
                      }
                      ${ICONS.externalLink}
                    </a>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }
          </div>
        </div>
      </section>
    `;
  }

  function scrollGithubHeatmapToRecent() {
    const scroller = document.getElementById('github-heatmap-scroll');
    if (!scroller) return;
    if (scroller.scrollWidth > scroller.clientWidth + 4) {
      scroller.scrollLeft = scroller.scrollWidth;
    }
  }

  function refreshGithubContributionsSection(makeVisibleImmediately = false) {
    const existing = document.getElementById('github-contributions-section');
    if (!existing) return;
    existing.outerHTML = renderHomeGithubContributionsSection();
    if (makeVisibleImmediately) {
      document
        .querySelectorAll('#github-contributions-section .reveal-up')
        .forEach((el) => el.classList.add('is-visible'));
    } else {
      initObservers();
    }
    window.requestAnimationFrame(scrollGithubHeatmapToRecent);
  }

  function getProjectsDigest(projectsList) {
    return (Array.isArray(projectsList) ? projectsList : [])
      .map((p) => `${p.title || ''}|${p.github || ''}|${p.link || ''}|${(p.tech || []).join(',')}`)
      .join('||');
  }

  function refreshExploreJourneySection(makeVisibleImmediately = false) {
    const existing = document.getElementById('explore-journey-section');
    if (!existing) return;
    existing.outerHTML = renderExploreJourney();
    if (makeVisibleImmediately) {
      document
        .querySelectorAll('#explore-journey-section .reveal-up')
        .forEach((el) => el.classList.add('is-visible'));
    } else {
      initObservers();
    }
  }

  function getGithubStateDigest(state) {
    if (!state) return '';
    const active = (Array.isArray(state.contributions) ? state.contributions : [])
      .filter((c) => c && c.count > 0)
      .map((c) => `${c.date}:${c.count}`)
      .join(',');
    const repos = (Array.isArray(state.repos) ? state.repos : [])
      .map((r) => `${r.name || ''}|${r.url || ''}|${r.homepage || ''}|${r.language || ''}|${r.pushedAt || ''}`)
      .join(',');
    const publicRepos = (state.profile && state.profile.publicRepos) || 0;
    const years = state.totalsByYear ? JSON.stringify(state.totalsByYear) : '';
    return `${state.username || ''}|${publicRepos}|${years}|${repos}|${active}`;
  }

  function applyGithubBundle(bundle) {
    if (!bundle) return;
    const hasContribs = Array.isArray(bundle.contributions) && bundle.contributions.length > 0;
    const hasRepos = Array.isArray(bundle.repos) && bundle.repos.length > 0;
    if (!hasContribs && !hasRepos) return;

    const sortedContributions = hasContribs
      ? [...bundle.contributions].sort((a, b) =>
          String(a.date || '').localeCompare(String(b.date || ''))
        )
      : githubActivityState.contributions;

    const nextRepos = hasRepos ? bundle.repos : githubActivityState.repos;
    const resolvedUsername = bundle.username || extractGithubUsername();

    const nextState = {
      username: resolvedUsername,
      isLive: true,
      totalsByYear: bundle.totalsByYear || githubActivityState.totalsByYear,
      contributions: sortedContributions,
      profile: bundle.profile || githubActivityState.profile,
      repos: nextRepos
    };

    const prevProjectsDigest = getProjectsDigest(PROJECTS);
    if (hasRepos) {
      liveGithubRepos = nextRepos;
      PROJECTS = mergeGithubReposWithProjects(BASE_PROJECTS, liveGithubRepos, resolvedUsername);
    }
    const projectsChanged = getProjectsDigest(PROJECTS) !== prevProjectsDigest;
    const contribChanged = getGithubStateDigest(nextState) !== getGithubStateDigest(githubActivityState);

    githubActivityState = nextState;

    if (currentPath === '/') {
      if (contribChanged) {
        refreshGithubContributionsSection(true);
      }
      if (projectsChanged) {
        refreshLatestUpdatesSection(true);
        refreshExploreJourneySection(true);
      }
    } else if (projectsChanged) {
      if (currentPath === '/projects') {
        renderCurrentPage();
      } else {
        refreshExploreJourneySection(true);
      }
    }
  }

  function syncLiveGithubContributions() {
    if (githubDataLoadStarted || typeof window.fetch !== 'function') return;
    githubDataLoadStarted = true;

    const username = extractGithubUsername();
    const cacheKey = `portfolio-gh-v4-${username}`;
    try {
      const cachedRaw = window.sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.ts && cached.data) {
          applyGithubBundle(cached.data);
          if (Date.now() - cached.ts < 45 * 1000) {
            return;
          }
        }
      }
    } catch (_) {}

    const saveToCache = (data) => {
      try {
        window.sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
      } catch (_) {}
    };

    const fetchDirectGithub = () =>
      Promise.allSettled([
        fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`).then((r) =>
          r.ok ? r.json() : null
        ),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`).then((r) =>
          r.ok ? r.json() : null
        ),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&type=owner`).then((r) =>
          r.ok ? r.json() : null
        )
      ]).then(([contribRes, userRes, reposRes]) => {
        const contribJson = contribRes.status === 'fulfilled' ? contribRes.value : null;
        const userJson = userRes.status === 'fulfilled' ? userRes.value : null;
        const reposJson = reposRes.status === 'fulfilled' ? reposRes.value : null;
        const hasContribs = Boolean(contribJson && Array.isArray(contribJson.contributions) && contribJson.contributions.length);
        const hasRepos = Boolean(Array.isArray(reposJson) && reposJson.length);
        if (!hasContribs && !hasRepos) {
          return null;
        }
        return {
          username,
          totalsByYear: (contribJson && contribJson.total) || {},
          contributions: hasContribs ? contribJson.contributions : [],
          profile: userJson
            ? {
                login: userJson.login || username,
                htmlUrl: userJson.html_url || `https://github.com/${username}`,
                publicRepos: Number(userJson.public_repos) || 0,
                followers: Number(userJson.followers) || 0
              }
            : null,
          repos: hasRepos
            ? reposJson
                .filter((r) => !r.archived && !r.disabled)
                .map((r) => ({
                  name: r.name,
                  fullName: r.full_name || `${username}/${r.name}`,
                  url: r.html_url,
                  homepage: r.homepage ? String(r.homepage).trim() : '',
                  description: r.description || '',
                  language: r.language || '',
                  topics: Array.isArray(r.topics) ? r.topics : [],
                  stars: Number(r.stargazers_count) || 0,
                  fork: Boolean(r.fork),
                  createdAt: r.created_at || '',
                  pushedAt: r.pushed_at || r.updated_at || '',
                  updatedAt: r.updated_at || r.pushed_at || ''
                }))
            : []
        };
      });

    const initialPromise = !IS_FILE_PROTOCOL
      ? fetch(`/api/github-contributions?user=${encodeURIComponent(username)}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      : Promise.resolve(null);

    initialPromise
      .then((bundle) => {
        const serverHasData =
          bundle &&
          ((Array.isArray(bundle.contributions) && bundle.contributions.length > 0) ||
            (Array.isArray(bundle.repos) && bundle.repos.length > 0));
        if (serverHasData && Array.isArray(bundle.repos) && bundle.repos.length > 0) {
          return bundle;
        }
        return fetchDirectGithub().then((direct) => {
          if (!direct) return bundle;
          return {
            username,
            totalsByYear:
              direct.totalsByYear && Object.keys(direct.totalsByYear).length
                ? direct.totalsByYear
                : (bundle && bundle.totalsByYear) || {},
            contributions:
              direct.contributions && direct.contributions.length
                ? direct.contributions
                : (bundle && bundle.contributions) || [],
            profile: direct.profile || (bundle && bundle.profile) || null,
            repos: direct.repos && direct.repos.length ? direct.repos : (bundle && bundle.repos) || []
          };
        });
      })
      .then((bundle) => {
        if (
          bundle &&
          ((Array.isArray(bundle.contributions) && bundle.contributions.length) ||
            (Array.isArray(bundle.repos) && bundle.repos.length))
        ) {
          saveToCache(bundle);
          applyGithubBundle(bundle);
        }
      })
      .catch(() => {});
  }

  function renderExploreJourney() {
    const featuredCertificate =
      CO_CURRICULAR.find((item) => item.title === 'Code Trap') || CO_CURRICULAR[0];
    const certificatePreviews = [
      featuredCertificate,
      ...CO_CURRICULAR.filter((item) => item !== featuredCertificate).slice(0, 2)
    ].filter(Boolean);

    const featuredProject =
      PROJECTS.find((item) => item.title === 'Agrapathik Social Organization Website') || PROJECTS[0];
    const projectPreviews = [
      featuredProject,
      ...PROJECTS.filter((item) => item !== featuredProject).slice(0, 2)
    ].filter(Boolean);

    const envelopeCategories = [
      {
        name: 'Projects',
        href: '/projects',
        accent: 'emerald',
        icon: ICONS.layers,
        summary: `${PROJECTS.length} Builds · Code & Web`,
        previews: projectPreviews.map((item) => ({
          title: item.title,
          meta: item.date || 'Featured',
          sub: Array.isArray(item.tech) ? item.tech.slice(0, 3).join(' · ') : '',
          image: item.image
        }))
      },
      {
        name: 'Experience',
        href: '/experience',
        accent: 'blue',
        icon: ICONS.briefcase,
        summary: `${EXPERIENCE.length} Roles · Leadership & Tech`,
        previews: EXPERIENCE.slice(0, 3).map((item) => ({
          title: item.role,
          meta: item.duration,
          sub: item.company,
          image: item.certificate
        }))
      },
      {
        name: 'Certificates',
        href: '/certificates',
        accent: 'amber',
        icon: ICONS.award,
        summary: `${CO_CURRICULAR.length} Verified Credentials`,
        previews: certificatePreviews.map((item) => ({
          title: item.title,
          meta: item.year,
          sub: item.organization,
          image: item.certificate
        }))
      }
    ].filter((cat) => normalizePath(cat.href) !== normalizePath(currentPath));

    return `
      <section id="explore-journey-section" class="explore-section">
        <div class="container-xl">
          <div class="section-header-center">
            <h2 class="explore-title">Explore My Journey</h2>
            <p class="explore-sub">
              Click any envelope to explore the full archive of my experiences, certificates, and builds.
            </p>
          </div>

          <div class="envelope-grid">
            ${envelopeCategories
              .map((cat) => {
                // Reverse order in DOM so index 2 renders at the back/top and index 0 renders at the front/bottom
                const stackedPreviews = [
                  cat.previews[2] ? { ...cat.previews[2], tier: 'back' } : null,
                  cat.previews[1] ? { ...cat.previews[1], tier: 'mid' } : null,
                  cat.previews[0] ? { ...cat.previews[0], tier: 'front' } : null
                ].filter(Boolean);

                return `
              <a
                href="${escapeHtml(routeHref(cat.href))}"
                data-route="${escapeHtml(cat.href)}"
                class="envelope-card envelope-accent-${cat.accent} reveal-up"
                aria-label="Check all the ${escapeHtml(cat.name)}"
              >
                <div class="envelope-stage">
                  <div class="envelope-shell">
                    <!-- Open Top Flap -->
                    <div class="envelope-flap" aria-hidden="true">
                      <svg class="envelope-flap-svg" viewBox="0 0 400 184" preserveAspectRatio="none">
                        <path
                          class="envelope-flap-fill"
                          d="M 1 183 L 180 17 Q 200 2 220 17 L 399 183 Z"
                          vector-effect="non-scaling-stroke"
                        />
                      </svg>
                    </div>

                    <!-- Recessed Inner Envelope Cavity -->
                    <div class="envelope-cavity" aria-hidden="true"></div>

                    <!-- Peeking Preview Items Inside Envelope -->
                    <div class="envelope-sheets">
                      ${stackedPreviews
                        .map((preview) =>
                          preview.image
                            ? `
                        <div class="envelope-sheet envelope-sheet--visual envelope-sheet--${preview.tier}">
                          <div class="envelope-sheet-fallback">
                            <span class="envelope-sheet-title">${escapeHtml(preview.title)}</span>
                          </div>
                          <img
                            class="envelope-sheet-img"
                            src="${escapeHtml(resolveAssetUrl(preview.image))}"
                            alt="${escapeHtml(preview.title)}"
                            referrerpolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            onerror="this.style.display='none'"
                          />
                          <div class="envelope-sheet-caption">
                            <span class="envelope-sheet-caption-title">${escapeHtml(preview.title)}</span>
                            <span class="envelope-sheet-caption-meta">${escapeHtml(preview.meta)}</span>
                          </div>
                        </div>
                      `
                            : `
                        <div class="envelope-sheet envelope-sheet--${preview.tier}">
                          <div class="envelope-sheet-row">
                            <span class="envelope-sheet-title">${escapeHtml(preview.title)}</span>
                            <span class="envelope-sheet-meta">${escapeHtml(preview.meta)}</span>
                          </div>
                          ${
                            preview.tier === 'front' && preview.sub
                              ? `<p class="envelope-sheet-sub">${escapeHtml(preview.sub)}</p>`
                              : ''
                          }
                        </div>
                      `
                        )
                        .join('')}
                    </div>

                    <!-- Front Envelope Pocket (Mail Cover) -->
                    <div class="envelope-pocket">
                      <svg class="envelope-pocket-svg" viewBox="0 0 400 190" preserveAspectRatio="none" aria-hidden="true">
                        <path
                          class="envelope-pocket-fill"
                          d="M 1 1 L 186 33 Q 200 36 214 33 L 399 1 L 399 172 Q 399 189 382 189 L 18 189 Q 1 189 1 172 Z"
                          vector-effect="non-scaling-stroke"
                        />
                        <path
                          class="envelope-pocket-crease"
                          d="M 1 2 L 154 114 M 399 2 L 246 114 M 14 188 L 154 114 Q 200 94 246 114 L 386 188"
                          fill="none"
                          vector-effect="non-scaling-stroke"
                        />
                      </svg>

                      <div class="envelope-pocket-content">
                        <div class="envelope-seal" aria-hidden="true">
                          ${cat.icon}
                        </div>
                        <p class="envelope-meta-line">${escapeHtml(cat.summary)}</p>
                        <div class="envelope-front-cta">
                          <span class="envelope-front-label">Check all the ${escapeHtml(cat.name)}</span>
                          <span class="envelope-front-arrow" aria-hidden="true">${ICONS.chevronRight}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  // --------------------------------------------------------------------------
  // Page Renderers
  // --------------------------------------------------------------------------
  function renderHomePage() {
    const bdClock = getBangladeshTimeParts();
    return `
      <div class="page-wrapper">
        <!-- Hero Section -->
        <section class="hero-section">
          <div class="hero-glow-1"></div>
          <div class="hero-glow-2"></div>

          <div class="hero-floating-icons">
            <div class="hero-float-cpu">${ICONS.cpu}</div>
            <div class="hero-float-terminal">${ICONS.terminal}</div>
            <div class="hero-float-code">${ICONS.code2}</div>
          </div>

          <div class="container-xl hero-grid">
            <div class="hero-copy">
              <div>
                <span class="hero-badge">${escapeHtml(PROFILE.badge)}</span>
              </div>

              <h1 class="hero-title">
                Hi, I'm
                <span class="hero-name-gradient">${escapeHtml(PROFILE.fullName)}</span>
              </h1>

              <div class="hero-typewriter-wrap">
                I am a <span class="text-white"><span id="typewriter-text"></span><span class="typewriter-cursor">|</span></span>
              </div>

              <div class="hero-bd-clock" aria-label="Current Bangladesh Time (GMT+6)">
                <div class="hero-bd-clock-primary">
                  <span class="hero-bd-clock-icon" aria-hidden="true">${ICONS.clock}</span>
                  <time id="bd-clock-time" class="hero-bd-clock-time">${escapeHtml(bdClock.time)}</time>
                  <span class="hero-bd-clock-offset">GMT+6</span>
                </div>
                <span class="hero-bd-clock-divider" aria-hidden="true"></span>
                <div class="hero-bd-clock-meta">
                  <span class="hero-bd-clock-dot" aria-hidden="true"></span>
                  <span class="hero-bd-clock-zone">Dhaka, BD</span>
                  <span class="hero-bd-clock-sep" aria-hidden="true">&middot;</span>
                  <span id="bd-clock-date" class="hero-bd-clock-date">${escapeHtml(bdClock.date)}</span>
                </div>
              </div>

              <div class="hero-actions">
                <a href="${escapeHtml(routeHref('/projects'))}" data-route="/projects" class="hero-btn-primary">
                  View Projects
                  ${ICONS.chevronRight}
                </a>
                <a href="${escapeHtml(routeHref('/contact'))}" data-route="/contact" class="hero-btn-secondary">
                  Contact Me
                </a>
              </div>
            </div>

            <div class="hero-image-col">
              <div class="hero-image-frame-wrap">
                <div class="hero-image-pulse"></div>
                <div class="hero-image-card">
                  <picture>
                    <source
                      srcset="${escapeHtml(resolveAssetUrl('images/hero-abid-640.webp'))} 640w, ${escapeHtml(resolveAssetUrl('images/hero-abid.webp'))} 1200w"
                      sizes="(max-width: 767px) 92vw, (max-width: 1023px) 42vw, 592px"
                      type="image/webp"
                    />
                    <img
                      src="${escapeHtml(resolveAssetUrl(PROFILE.heroImage))}"
                      alt="${escapeHtml(PROFILE.fullName)}"
                      width="1536"
                      height="1024"
                      loading="eager"
                      fetchpriority="high"
                      decoding="async"
                    />
                  </picture>
                </div>
              </div>
            </div>
          </div>

          <div class="scroll-indicator">
            <span class="scroll-indicator-label">Scroll to explore</span>
            ${ICONS.arrowDown}
          </div>
        </section>

        <!-- About Section -->
        <section class="about-section">
          <div class="container-xl">
            <div class="about-grid">
              <div class="about-image-wrap reveal-left">
                <div class="about-image-card">
                  <img
                    src="https://lh3.googleusercontent.com/d/1bKCgrClSnZ740vDgDpjWALJKmc0wW8Hl"
                    alt="Mehedi Hasan Abid"
                    width="800"
                    height="800"
                    referrerpolicy="no-referrer"
                    loading="lazy"
                    fetchpriority="low"
                    decoding="async"
                    onerror="this.style.opacity='0'"
                  />
                </div>
                <div class="about-deco-br"></div>
                <div class="about-deco-tl"></div>
              </div>

              <div class="reveal-right">
                <h2 class="about-heading">About Me</h2>
                <p class="about-text">
                  I am a <span class="highlight">Software Engineering student</span> at <span class="highlight">Daffodil International University</span> with a track record of academic excellence, including a <span class="highlight">perfect 5.00 GPA</span> in my SSC and HSC. Currently serving as the <span class="highlight">Chief Executive Officer (CEO) of Agrapathik</span>, I blend executive leadership with a deep technical curiosity. My vision is to evolve into a <span class="highlight">Data Science professional</span> specializing in <span class="highlight">Machine Learning and AI</span>. I am dedicated to designing intelligent, data-driven solutions that solve real-world problems and enhance efficiency through innovative system architecture.
                </p>

                <div class="about-cards-grid">
                  <div class="warp-card about-mini-card">
                    <div class="about-mini-icon bg-violet-soft text-violet-400">
                      ${ICONS.briefcase}
                    </div>
                    <div>
                      <h4 class="about-mini-title">Focus</h4>
                      <p class="about-mini-desc">Machine Learning &amp; Analytics</p>
                    </div>
                  </div>

                  <div class="warp-card about-mini-card">
                    <div class="about-mini-icon bg-blue-soft text-blue-400">
                      ${ICONS.graduationCap}
                    </div>
                    <div>
                      <h4 class="about-mini-title">Education</h4>
                      <p class="about-mini-desc">Data Science &amp; SWE Student</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        ${renderHomeEducationAndVisionSection()}

        ${renderHomeLatestUpdatesSection()}

        ${renderHomeSkillsSection()}

        ${renderHomeGithubContributionsSection()}

        ${renderExploreJourney()}
      </div>
    `;
  }

  function renderExperiencePage() {
    return `
      <div class="page-wrapper">
        <section class="page-section">
          <div class="container-xl">
            <div class="section-header-center">
              <h2 class="page-title">Experience</h2>
              <p class="page-subtitle">Professional history and roles executed in the field.</p>
            </div>

            <div class="stack-16">
              ${EXPERIENCE.map(
                (item) => `
                <div class="warp-card exp-card reveal-up">
                  <div>
                    <span class="item-year-blue">${escapeHtml(item.duration)}</span>
                    <h3 class="item-title-3xl">${escapeHtml(item.role)}</h3>
                    <p class="item-org-xl">${escapeHtml(item.company)}</p>
                    <p class="item-desc-lg">${escapeHtml(item.description)}</p>
                  </div>
                  ${
                    item.certificate
                      ? `
                    <div>
                      <div
                        class="exp-cert-box"
                        data-cert-url="${escapeHtml(resolveAssetUrl(item.certificate))}"
                        data-cert-title="${escapeHtml(item.role)}"
                        role="button"
                        tabindex="0"
                      >
                        <img
                          src="${escapeHtml(resolveAssetUrl(item.certificate))}"
                          alt="${escapeHtml(item.role)} Certificate"
                          referrerpolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          onerror="this.style.opacity='0'"
                        />
                        <div class="exp-cert-overlay">
                          <span class="exp-cert-pill">
                            View Certificate ${ICONS.externalLink}
                          </span>
                        </div>
                      </div>
                    </div>
                  `
                      : ''
                  }
                </div>
              `
              ).join('')}
            </div>
          </div>
        </section>
        ${renderExploreJourney()}
      </div>
    `;
  }

  function renderCertificatesPage() {
    return `
      <div class="page-wrapper">
        <section class="page-section">
          <div class="container-xl">
            <div class="section-header-center">
              <h2 class="page-title">Certificates</h2>
              <p class="page-subtitle">Activities and leadership roles beyond the curriculum.</p>
            </div>

            <div class="cert-grid">
              ${CO_CURRICULAR.map(
                (item) => `
                <div class="warp-card cert-card reveal-up">
                  <div
                    class="cert-thumb-box"
                    data-cert-url="${escapeHtml(resolveAssetUrl(item.certificate))}"
                    data-cert-title="${escapeHtml(item.title)}"
                    role="button"
                    tabindex="0"
                  >
                    <img
                      src="${escapeHtml(resolveAssetUrl(item.certificate))}"
                      alt="${escapeHtml(item.title)} Certificate"
                      referrerpolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onerror="this.style.opacity='0'"
                    />
                    <div class="cert-overlay">
                      <span class="cert-pill warp-glow">
                        View Certificate ${ICONS.externalLink}
                      </span>
                    </div>
                  </div>
                  <div class="cert-content">
                    <span class="item-year-violet">${escapeHtml(item.year)}</span>
                    <h3 class="cert-title">${escapeHtml(item.title)}</h3>
                    <p class="cert-org">${escapeHtml(item.organization)}</p>
                    <p class="cert-desc">${escapeHtml(item.description)}</p>
                  </div>
                </div>
              `
              ).join('')}
            </div>
          </div>
        </section>
        ${renderExploreJourney()}
      </div>
    `;
  }

  function renderProjectsPage() {
    return `
      <div class="page-wrapper">
        <section class="page-section">
          <div class="container-xl">
            <div class="section-header-center">
              <h2 class="page-title">Data Projects</h2>
              <p class="page-subtitle-projects">
                A selection of my work in data analysis, machine learning, and statistical modeling.
              </p>
            </div>

            <div class="projects-grid">
              ${PROJECTS.map(
                (project) => `
                <div class="warp-card project-card reveal-up">
                  <div class="project-thumb">
                    <img
                      src="${escapeHtml(resolveAssetUrl(project.image))}"
                      alt="${escapeHtml(project.title)}"
                      referrerpolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onerror="this.style.opacity='0'"
                    />
                  </div>
                  <div class="project-body">
                    <div class="project-tech-list">
                      ${project.tech
                        .map((t) => `<span class="project-tech-tag">${escapeHtml(t)}</span>`)
                        .join('')}
                    </div>
                    ${
                      project.date
                        ? `<span class="item-year-violet project-date">${escapeHtml(project.date)}</span>`
                        : ''
                    }
                    <h3 class="project-title">${escapeHtml(project.title)}</h3>
                    <p class="project-desc">${escapeHtml(project.description)}</p>
                    <div class="project-links">
                      ${
                        project.link && project.link !== '#'
                          ? `<a href="${escapeHtml(project.link)}" target="_blank" rel="noopener noreferrer" class="project-link-demo">Live Demo ${ICONS.externalLink}</a>`
                          : ''
                      }
                      ${
                        project.github && project.github !== '#'
                          ? `<a href="${escapeHtml(project.github)}" target="_blank" rel="noopener noreferrer" class="project-link-source">Source ${ICONS.github}</a>`
                          : ''
                      }
                    </div>
                  </div>
                </div>
              `
              ).join('')}
            </div>
          </div>
        </section>
        ${renderExploreJourney()}
      </div>
    `;
  }


  function renderContactPage() {
    const socialIconMap = {
      github: ICONS.github,
      linkedin: ICONS.linkedin,
      facebook: ICONS.facebook,
      whatsapp: ICONS.messageCircle
    };
    const socials = (PROFILE.socials || []).map((s) => ({
      icon: socialIconMap[s.name] || ICONS.externalLink,
      href: s.url
    }));

    return `
      <div class="page-wrapper">
        <section class="page-section">
          <div class="container-xl">
            <div class="contact-grid">
              <div class="reveal-left">
                <h2 class="contact-heading">Connect</h2>
                <p class="contact-sub">
                  I'm always open to new opportunities and collaborations. Feel free to reach out via any of the channels below.
                </p>

                <div class="contact-channels">
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=mehedihasanabid17@gmail.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="warp-card contact-channel-card violet"
                  >
                    <div class="contact-channel-icon violet">
                      ${ICONS.mail}
                    </div>
                    <div>
                      <p class="contact-channel-label">Email</p>
                      <p class="contact-channel-val">mehedihasanabid17@gmail.com</p>
                    </div>
                  </a>

                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Uttara+Sector+6+Dhaka-1230+Bangladesh"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="warp-card contact-channel-card blue"
                  >
                    <div class="contact-channel-icon blue">
                      ${ICONS.mapPin}
                    </div>
                    <div>
                      <p class="contact-channel-label">Location</p>
                      <p class="contact-channel-val">Uttara Sector 6, Dhaka-1230, Bangladesh</p>
                    </div>
                  </a>

                  <a href="tel:01905032251" class="warp-card contact-channel-card emerald">
                    <div class="contact-channel-icon emerald">
                      ${ICONS.phone}
                    </div>
                    <div>
                      <p class="contact-channel-label">Phone</p>
                      <p class="contact-channel-val">01905032251</p>
                    </div>
                  </a>
                </div>

                <div class="contact-socials">
                  ${socials
                    .map(
                      (social) => `
                    <a
                      href="${social.href}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="social-btn"
                    >
                      ${social.icon}
                    </a>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <div class="warp-card contact-form-card reveal-right">
                <form id="contact-form" class="contact-form">
                  <div class="contact-form-row">
                    <div class="form-field">
                      <label class="form-label" for="contact-name">Name</label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        required
                        placeholder="Enter name..."
                        class="form-input"
                      />
                    </div>
                    <div class="form-field">
                      <label class="form-label" for="contact-email">Email</label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        required
                        placeholder="Enter email..."
                        class="form-input"
                      />
                    </div>
                  </div>

                  <div class="form-field">
                    <label class="form-label" for="contact-message">Message</label>
                    <textarea
                      id="contact-message"
                      rows="5"
                      name="message"
                      required
                      placeholder="Type message here..."
                      class="form-input form-textarea"
                    ></textarea>
                  </div>

                  <button type="submit" class="form-submit-btn warp-glow">
                    Send Message ${ICONS.send}
                  </button>

                  <p class="form-note">
                    This will open your email app to send the message directly.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
        ${renderExploreJourney()}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // Typewriter Effect
  // --------------------------------------------------------------------------
  function stopTypewriter() {
    if (typewriterTimer !== null) {
      window.clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
  }

  function startTypewriter() {
    stopTypewriter();
    const target = document.getElementById('typewriter-text');
    if (!target || !TYPEWRITER_WORDS.length || document.hidden) return;

    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function step() {
      if (document.hidden) {
        typewriterTimer = null;
        return;
      }

      const currentEl = document.getElementById('typewriter-text');
      if (!currentEl || !TYPEWRITER_WORDS.length) return;

      const currentWord = String(TYPEWRITER_WORDS[wordIndex] || '');
      if (!currentWord) return;

      if (!isDeleting) {
        charIndex += 1;
        currentEl.textContent = currentWord.slice(0, charIndex);

        if (charIndex === currentWord.length) {
          isDeleting = true;
          typewriterTimer = window.setTimeout(step, 1000);
          return;
        }
        typewriterTimer = window.setTimeout(step, 70);
      } else {
        charIndex -= 1;
        currentEl.textContent = currentWord.slice(0, charIndex);

        if (charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % TYPEWRITER_WORDS.length;
          typewriterTimer = window.setTimeout(step, 200);
          return;
        }
        typewriterTimer = window.setTimeout(step, 50);
      }
    }

    step();
  }

  // --------------------------------------------------------------------------
  // Live Bangladesh Time Clock (Asia/Dhaka, UTC+6)
  // --------------------------------------------------------------------------
  const bdTimeFormatter =
    typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function'
      ? new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        })
      : null;

  const bdDateFormatter =
    typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function'
      ? new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Dhaka',
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        })
      : null;

  function getBangladeshTimeParts() {
    const now = new Date();
    if (bdTimeFormatter && bdDateFormatter) {
      try {
        return {
          time: bdTimeFormatter.format(now),
          date: bdDateFormatter.format(now)
        };
      } catch (_) {}
    }
    const utcPlus6 = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const hours24 = utcPlus6.getUTCHours();
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = String(hours24 % 12 || 12).padStart(2, '0');
    const mins = String(utcPlus6.getUTCMinutes()).padStart(2, '0');
    const secs = String(utcPlus6.getUTCSeconds()).padStart(2, '0');
    return {
      time: `${hours12}:${mins}:${secs} ${ampm}`,
      date: `${days[utcPlus6.getUTCDay()]}, ${months[utcPlus6.getUTCMonth()]} ${utcPlus6.getUTCDate()}`
    };
  }

  function updateBdClockDom() {
    const timeEl = document.getElementById('bd-clock-time');
    const dateEl = document.getElementById('bd-clock-date');
    if (!timeEl) return false;
    const parts = getBangladeshTimeParts();
    if (timeEl.textContent !== parts.time) {
      timeEl.textContent = parts.time;
    }
    if (dateEl && dateEl.textContent !== parts.date) {
      dateEl.textContent = parts.date;
    }
    return true;
  }

  function stopBdClock() {
    if (bdClockTimer !== null) {
      window.clearTimeout(bdClockTimer);
      bdClockTimer = null;
    }
  }

  function startBdClock() {
    stopBdClock();
    if (!updateBdClockDom()) return;

    function tick() {
      if (!document.getElementById('bd-clock-time')) {
        stopBdClock();
        return;
      }
      if (!document.hidden) {
        updateBdClockDom();
      }
      const delay = 1000 - (Date.now() % 1000) + 12;
      bdClockTimer = window.setTimeout(tick, delay);
    }

    const initialDelay = 1000 - (Date.now() % 1000) + 12;
    bdClockTimer = window.setTimeout(tick, initialDelay);
  }

  // --------------------------------------------------------------------------
  // Scroll Reveal & Skill Bars Observer
  // --------------------------------------------------------------------------
  let revealCheckTimer = null;
  let resizeRevealTimer = null;
  let pendingRevealNodes = [];

  function checkPendingReveals() {
    if (!pendingRevealNodes.length) return;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const remaining = [];
    for (let i = 0; i < pendingRevealNodes.length; i += 1) {
      const el = pendingRevealNodes[i];
      if (!el || !el.isConnected || el.classList.contains('is-visible')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh + 140 && rect.bottom >= -140) {
        el.classList.add('is-visible');
        if (revealObserver) revealObserver.unobserve(el);
      } else {
        remaining.push(el);
      }
    }
    pendingRevealNodes = remaining;
  }

  function initObservers() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (revealCheckTimer !== null) {
      window.clearTimeout(revealCheckTimer);
      revealCheckTimer = null;
    }

    const revealElements = document.querySelectorAll(
      '.reveal-up, .reveal-left, .reveal-right, .reveal-scale'
    );
    const skillBars = document.querySelectorAll('.skill-bar');
    pendingRevealNodes = [...revealElements, ...skillBars];

    if (!('IntersectionObserver' in window)) {
      pendingRevealNodes.forEach((el) => el.classList.add('is-visible'));
      pendingRevealNodes = [];
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-visible');
          observer.unobserve(el);
        });
      },
      { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
    );

    pendingRevealNodes.forEach((el) => revealObserver.observe(el));

    window.requestAnimationFrame(checkPendingReveals);
    revealCheckTimer = window.setTimeout(checkPendingReveals, 250);
  }

  // --------------------------------------------------------------------------
  // Certificate Modal
  // --------------------------------------------------------------------------
  let certModalRequestToken = 0;
  let certModalClearTimer = null;

  function openCertificateModal(url, title) {
    if (!certModal || !certModalImg || !certModalTitle || !certModalLoader) return;

    if (certModalClearTimer !== null) {
      window.clearTimeout(certModalClearTimer);
      certModalClearTimer = null;
    }

    const resolvedUrl = resolveAssetUrl(url);
    const token = ++certModalRequestToken;
    certModalImg.dataset.reqToken = String(token);
    certModalTitle.textContent = title || '';

    if (certModalImg.getAttribute('src') !== resolvedUrl) {
      certModalImg.removeAttribute('src');
    }

    certModalLoader.classList.remove('hidden');
    certModalImg.classList.add('is-loading');
    certModalImg.alt = title || 'Certificate';
    certModalImg.src = resolvedUrl;

    if (certModalImg.complete && certModalImg.naturalWidth > 0) {
      certModalLoader.classList.add('hidden');
      certModalImg.classList.remove('is-loading');
    }

    certModal.classList.add('open');
    certModal.setAttribute('aria-hidden', 'false');
    if (certModalCloseIcon) {
      certModalCloseIcon.focus();
    }
  }

  function closeCertificateModal() {
    if (!certModal) return;
    certModalRequestToken += 1;
    certModal.classList.remove('open');
    certModal.setAttribute('aria-hidden', 'true');
    if (certModalImg) {
      if (certModalClearTimer !== null) {
        window.clearTimeout(certModalClearTimer);
      }
      certModalClearTimer = window.setTimeout(() => {
        certModalClearTimer = null;
        if (!certModal.classList.contains('open')) {
          certModalImg.removeAttribute('src');
        }
      }, 220);
    }
  }

  function initCertificateModal() {
    if (certModalCloseIcon) {
      certModalCloseIcon.innerHTML = ICONS.x;
      certModalCloseIcon.addEventListener('click', closeCertificateModal);
    }
    if (certModalCloseBtn) {
      certModalCloseBtn.addEventListener('click', closeCertificateModal);
    }
    if (certModalLoader) {
      certModalLoader.innerHTML = ICONS.loader2;
    }
    if (certModalImg) {
      const doneLoading = () => {
        if (certModalImg.dataset.reqToken !== String(certModalRequestToken)) {
          return;
        }
        certModalLoader.classList.add('hidden');
        certModalImg.classList.remove('is-loading');
      };
      certModalImg.addEventListener('load', doneLoading);
      certModalImg.addEventListener('error', doneLoading);
    }
    if (certModal) {
      certModal.addEventListener('click', closeCertificateModal);
    }
    if (certModalCard) {
      certModalCard.addEventListener('click', (e) => e.stopPropagation());
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && certModal && certModal.classList.contains('open')) {
        closeCertificateModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Contact Form Handler
  // --------------------------------------------------------------------------
  function bindContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const message = String(formData.get('message') || '').trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      const mailtoUrl = `mailto:mehedihasanabid17@gmail.com?subject=${subject}&body=${body}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=mehedihasanabid17@gmail.com&su=${subject}&body=${body}`;

      const tempLink = document.createElement('a');
      tempLink.href = gmailUrl;
      tempLink.target = '_blank';
      tempLink.rel = 'noopener noreferrer';
      tempLink.style.display = 'none';
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);

      const noteEl = form.querySelector('.form-note');
      if (noteEl) {
        noteEl.innerHTML = `Opening Gmail compose &mdash; or <a href="${escapeHtml(mailtoUrl)}" class="text-violet-400">open your default mail app</a>.`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // Router & Page Lifecycle
  // --------------------------------------------------------------------------
  function renderCurrentPage() {
    if (!pageRoot) return;
    stopTypewriter();
    stopBdClock();

    let html = '';
    switch (currentPath) {
      case '/experience':
        html = renderExperiencePage();
        break;
      case '/certificates':
        html = renderCertificatesPage();
        break;
      case '/projects':
        html = renderProjectsPage();
        break;
      case '/contact':
        html = renderContactPage();
        break;
      case '/':
      default:
        html = renderHomePage();
        break;
    }

    pageRoot.innerHTML = html;
    renderNavbar();
    updateNavbarScrollState();
    initObservers();

    if (currentPath === '/') {
      startTypewriter();
      startBdClock();
      window.requestAnimationFrame(scrollGithubHeatmapToRecent);
    } else if (currentPath === '/contact') {
      bindContactForm();
    }
  }

  function scrollToPageTopInstant() {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (_) {
      window.scrollTo(0, 0);
    }
  }

  function navigateTo(targetPath, pushHistory = true) {
    const nextPath = normalizePath(targetPath);
    if (isMobileMenuOpen) {
      isMobileMenuOpen = false;
    }

    if (pushHistory) {
      if (USE_HASH_ROUTING) {
        const targetHash = nextPath === '/' ? '#/' : `#${nextPath}`;
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
      } else if (window.location.pathname !== nextPath) {
        try {
          window.history.pushState({ path: nextPath }, '', nextPath);
        } catch (_) {
          // Ignore pushState restrictions in sandboxed/in-app contexts
        }
      }
    }

    currentPath = nextPath;
    scrollToPageTopInstant();
    renderCurrentPage();
  }

  // --------------------------------------------------------------------------
  // Global Event Delegation & Bootstrap
  // --------------------------------------------------------------------------
  function syncStaticRouteHrefs() {
    document.querySelectorAll('a[data-route]').forEach((anchor) => {
      const route = anchor.getAttribute('data-route');
      if (route) {
        anchor.setAttribute('href', routeHref(route));
      }
    });
  }

  function renderFooterConnect() {
    if (!footerConnect) return;

    const phone = String(PROFILE.phone || '').trim();
    const phoneHref = `tel:${phone.replace(/[^+\d]/g, '')}`;
    const email = String(PROFILE.email || '').trim();
    const footerSocialConfigs = [
      { key: 'facebook', label: 'Facebook', icon: ICONS.facebook },
      { key: 'linkedin', label: 'LinkedIn', icon: ICONS.linkedin },
      { key: 'whatsapp', label: 'WhatsApp', icon: ICONS.messageCircle }
    ];

    const socialLinks = footerSocialConfigs
      .map((cfg) => {
        const match = (PROFILE.socials || []).find((s) => s.name === cfg.key);
        return match ? { ...cfg, url: match.url } : null;
      })
      .filter(Boolean);

    footerConnect.innerHTML = `
      ${
        phone
          ? `<a href="${escapeHtml(phoneHref)}" class="footer-phone-link" aria-label="Call ${escapeHtml(phone)}">
              ${ICONS.phone}
              <span>${escapeHtml(phone)}</span>
            </a>`
          : ''
      }
      <div class="footer-socials" aria-label="Social and email links">
        ${socialLinks
          .map(
            (social) => `
          <a
            href="${escapeHtml(social.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-social-btn"
            aria-label="${escapeHtml(social.label)}"
            title="${escapeHtml(social.label)}"
          >
            ${social.icon}
          </a>
        `
          )
          .join('')}
        ${
          email
            ? `<a
                href="mailto:${escapeHtml(email)}"
                class="footer-social-btn"
                aria-label="Email ${escapeHtml(email)}"
                title="${escapeHtml(email)}"
              >
                ${ICONS.mail}
              </a>`
            : ''
        }
      </div>
      <a href="${escapeHtml(routeHref('/contact'))}" data-route="/contact" class="footer-contact-btn">
        ${ICONS.mail}
        <span>Contact</span>
      </a>
    `;
  }

  function syncLiveJsonData() {
    if (IS_FILE_PROTOCOL || typeof window.fetch !== 'function') return;
    const prevSnapshot = JSON.stringify({ portfolioData, appConfig });
    Promise.all([
      fetch(resolveAssetUrl('portfolio-data.json')).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(resolveAssetUrl('config.json')).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]).then(([freshPortfolio, freshConfig]) => {
      if (!freshPortfolio && !freshConfig) return;
      const nextPortfolio = freshPortfolio || portfolioData;
      const nextConfig = freshConfig || appConfig;
      const nextSnapshot = JSON.stringify({ portfolioData: nextPortfolio, appConfig: nextConfig });
      if (nextSnapshot !== prevSnapshot) {
        hydrateDataBindings(nextPortfolio, nextConfig);
        safeRun(renderFooterConnect);
        renderCurrentPage();
      }
    }).catch(() => {});
  }

  function safeRun(fn) {
    try {
      fn();
    } catch (_) {
      // Non-critical enhancement error must never block page render
    }
  }

  function init() {
    safeRun(syncStaticRouteHrefs);
    safeRun(renderFooterConnect);
    safeRun(initTheme);
    safeRun(initFloatingPackets);
    safeRun(initMouseGlow);
    safeRun(initCertificateModal);

    if (mobileMenuToggle) {
      mobileMenuToggle.addEventListener('click', () => {
        setMobileMenu(!isMobileMenuOpen);
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        if (scrollTickPending) return;
        scrollTickPending = true;
        window.requestAnimationFrame(() => {
          scrollTickPending = false;
          updateNavbarScrollState();
        });
      },
      { passive: true }
    );

    window.addEventListener(
      'resize',
      () => {
        if (resizeRevealTimer !== null) {
          window.clearTimeout(resizeRevealTimer);
        }
        resizeRevealTimer = window.setTimeout(() => {
          resizeRevealTimer = null;
          checkPendingReveals();
        }, 150);
      },
      { passive: true }
    );

    window.addEventListener('pageshow', (e) => {
      scrollTickPending = false;
      updateNavbarScrollState();
      checkPendingReveals();
      if (e.persisted) {
        initObservers();
        if (currentPath === '/') {
          startTypewriter();
          startBdClock();
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopTypewriter();
        stopBdClock();
      } else if (currentPath === '/') {
        startBdClock();
        startTypewriter();
      }
    });

    window.addEventListener('popstate', () => {
      currentPath = getInitialPath();
      isMobileMenuOpen = false;
      scrollToPageTopInstant();
      renderCurrentPage();
    });

    window.addEventListener('hashchange', () => {
      if (USE_HASH_ROUTING || window.location.hash.startsWith('#/')) {
        currentPath = getInitialPath();
        isMobileMenuOpen = false;
        scrollToPageTopInstant();
        renderCurrentPage();
      }
    });

    // Delegate route link/card clicks, updates filter tabs, and certificate modal clicks
    document.addEventListener('click', (e) => {
      const updatesFilterBtn = e.target.closest('[data-updates-filter]');
      if (updatesFilterBtn) {
        const nextFilter = updatesFilterBtn.getAttribute('data-updates-filter') || 'all';
        if (nextFilter !== updatesFilter) {
          updatesFilter = nextFilter;
          refreshLatestUpdatesSection(true);
        }
        return;
      }

      const githubRangeBtn = e.target.closest('[data-github-range]');
      if (githubRangeBtn) {
        const nextRange = githubRangeBtn.getAttribute('data-github-range') || 'last';
        if (nextRange !== githubRange) {
          githubRange = nextRange;
          githubSelectedDayText = '';
          refreshGithubContributionsSection(true);
        }
        return;
      }

      const contribCell = e.target.closest('[data-contrib-date]');
      if (contribCell) {
        const label = contribCell.getAttribute('aria-label') || '';
        const readoutEl = document.getElementById('github-contrib-readout');
        if (label) {
          githubSelectedDayText = label;
          if (readoutEl) readoutEl.textContent = label;
        }
        return;
      }

      const routeTrigger = e.target.closest('[data-route]');
      if (routeTrigger) {
        if (routeTrigger.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) {
          return;
        }
        e.preventDefault();
        navigateTo(routeTrigger.getAttribute('data-route'), true);
        return;
      }

      const certTrigger = e.target.closest('[data-cert-url]');
      if (certTrigger) {
        const url = certTrigger.getAttribute('data-cert-url');
        const title = certTrigger.getAttribute('data-cert-title') || '';
        if (url) {
          openCertificateModal(url, title);
        }
      }
    });

    const handleContribHoverOrFocus = (e) => {
      const contribCell = e.target && e.target.closest ? e.target.closest('[data-contrib-date]') : null;
      if (!contribCell) return;
      const label = contribCell.getAttribute('aria-label') || '';
      const readoutEl = document.getElementById('github-contrib-readout');
      if (label && readoutEl) {
        readoutEl.textContent = label;
      }
    };

    document.addEventListener('mouseover', handleContribHoverOrFocus, { passive: true });
    document.addEventListener('focusin', handleContribHoverOrFocus);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const routeTrigger = e.target.closest('[data-route]');
        if (routeTrigger && routeTrigger.tagName !== 'A') {
          e.preventDefault();
          navigateTo(routeTrigger.getAttribute('data-route'), true);
          return;
        }

        const certTrigger = e.target.closest('[data-cert-url]');
        if (certTrigger) {
          e.preventDefault();
          const url = certTrigger.getAttribute('data-cert-url');
          const title = certTrigger.getAttribute('data-cert-title') || '';
          if (url) {
            openCertificateModal(url, title);
          }
        }
      }
    });

    currentPath = getInitialPath();
    renderCurrentPage();
    window.__PORTFOLIO_BOOTED__ = true;

    const runDeferredSyncs = () => {
      safeRun(syncLiveJsonData);
      safeRun(syncLiveGithubContributions);
    };

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(runDeferredSyncs, { timeout: 1200 });
    } else {
      window.setTimeout(runDeferredSyncs, 250);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
