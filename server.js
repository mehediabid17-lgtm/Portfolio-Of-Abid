import express from 'express';
import compression from 'compression';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadJsonFile(relativePath) {
  const fullPath = path.resolve(__dirname, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

const appConfig = loadJsonFile('config.json');
const portfolioData = loadJsonFile('portfolio-data.json');

function getConfiguredGithubUsername() {
  const socials = (portfolioData.profile && portfolioData.profile.socials) || [];
  const gh = socials.find((s) => String(s.name || '').toLowerCase() === 'github');
  if (gh && gh.url) {
    const match = String(gh.url).match(/github\.com\/([^/?#]+)/i);
    if (match && match[1]) return match[1];
  }
  return 'mehediabid17-lgtm';
}

const GITHUB_CACHE_TTL_MS = 60 * 1000;
const githubCache = new Map();

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/');
}

function parseGithubContributionsHtml(html) {
  const contributions = [];
  const rowRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g;
  const seen = new Set();
  let match;
  while ((match = rowRegex.exec(html)) !== null) {
    const date = match[1];
    const level = Number(match[2]) || 0;
    if (seen.has(date)) continue;
    seen.add(date);
    contributions.push({ date, count: level > 0 ? level : 0, level });
  }
  contributions.sort((a, b) => a.date.localeCompare(b.date));
  return contributions;
}

function parseGithubRepositoriesHtml(html, username) {
  const repos = [];
  const items = html.match(/<li[^>]*itemprop="owns"[\s\S]*?<\/li>/g) || [];
  for (const block of items) {
    const nameMatch = block.match(/itemprop="name codeRepository"[^>]*>([\s\S]*?)<\/a>/);
    const hrefMatch =
      block.match(/itemprop="name codeRepository"[^>]*href="([^"]+)"/) ||
      block.match(/href="(\/[^"]+\/[^"]+)"[^>]*itemprop="name codeRepository"/);
    const name = decodeHtmlEntities(nameMatch ? nameMatch[1].replace(/<[^>]+>/g, '').trim() : '');
    if (!name) continue;

    const rawHref = hrefMatch ? hrefMatch[1].trim() : `/${username}/${name}`;
    const url = rawHref.startsWith('http') ? rawHref : `https://github.com${rawHref}`;
    const descMatch = block.match(/itemprop="description"[^>]*>([\s\S]*?)<\/p>/);
    const langMatch = block.match(/itemprop="programmingLanguage"[^>]*>([\s\S]*?)<\/span>/);
    const timeMatch = block.match(/relative-time[^>]*datetime="([^"]+)"/);
    const isFork = /forked from/i.test(block);

    const lang = langMatch ? decodeHtmlEntities(langMatch[1].replace(/<[^>]+>/g, '').trim()) : '';

    repos.push({
      name,
      fullName: `${username}/${name}`,
      url,
      homepage: '',
      description: descMatch ? decodeHtmlEntities(descMatch[1].replace(/<[^>]+>/g, '').trim()) : '',
      language: lang,
      languages: lang ? [lang] : [],
      frameworks: [],
      topics: [],
      stars: 0,
      fork: isFork,
      createdAt: '',
      pushedAt: timeMatch ? timeMatch[1].trim() : '',
      updatedAt: timeMatch ? timeMatch[1].trim() : '',
    });
  }

  const counterMatch = html.match(/Repositories[\s\S]{0,250}?class="Counter"[^>]*>(\d+)</i);
  const publicRepos = counterMatch ? Number(counterMatch[1]) || repos.length : repos.length;
  return { repos, publicRepos };
}

async function enrichRepoFromGithubHtml(repo) {
  try {
    const res = await fetch(repo.url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return repo;
    const html = await res.text();
    const aboutMatch = html.match(/"sidebarAboutData":(\{[\s\S]*?\}),"showInsights"/);
    if (aboutMatch) {
      try {
        const about = JSON.parse(`${aboutMatch[1]}}`);
        return {
          ...repo,
          homepage: about.website ? String(about.website).trim() : repo.homepage,
          description:
            about.description && !repo.description
              ? String(about.description).trim()
              : repo.description,
          topics: Array.isArray(about.topics)
            ? about.topics.map((t) => String(t && (t.name || t)).trim()).filter(Boolean)
            : repo.topics,
          stars: typeof about.stargazerCount === 'number' ? about.stargazerCount : repo.stars,
        };
      } catch (_) {
        // Fallback regex if sidebarAboutData JSON structure differs
      }
    }
    const websiteMatch = html.match(/"sidebarAboutData":\{[^}]*"website":"([^"]+)"/);
    if (websiteMatch && websiteMatch[1]) {
      return { ...repo, homepage: websiteMatch[1].trim() };
    }
  } catch (_) {
    // Non-critical enrichment error
  }
  return repo;
}

const PKG_TECH_MAP = {
  express: 'Express.js',
  fastify: 'Fastify',
  mysql2: 'MySQL',
  mysql: 'MySQL',
  pg: 'PostgreSQL',
  postgres: 'PostgreSQL',
  mongoose: 'MongoDB',
  mongodb: 'MongoDB',
  sqlite3: 'SQLite',
  'better-sqlite3': 'SQLite',
  react: 'React',
  next: 'Next.js',
  vue: 'Vue.js',
  svelte: 'Svelte',
  vite: 'Vite',
  tailwindcss: 'Tailwind CSS',
  typescript: 'TypeScript',
  firebase: 'Firebase',
  'firebase-admin': 'Firebase',
  prisma: 'Prisma',
  '@prisma/client': 'Prisma',
  'drizzle-orm': 'Drizzle ORM',
  'socket.io': 'Socket.IO',
};

const PY_TECH_MAP = {
  flask: 'Flask',
  django: 'Django',
  fastapi: 'FastAPI',
  pandas: 'Pandas',
  numpy: 'NumPy',
  'scikit-learn': 'Scikit-Learn',
  tensorflow: 'TensorFlow',
  torch: 'PyTorch',
  matplotlib: 'Matplotlib',
};

async function enrichRepoStackFromGithub(repo, apiHeaders, skipApiLanguages = false) {
  const fullName = repo.fullName || '';
  if (!fullName) return repo;

  const languages = Array.isArray(repo.languages) && repo.languages.length
    ? [...repo.languages]
    : repo.language
      ? [repo.language]
      : [];
  const frameworks = Array.isArray(repo.frameworks) ? [...repo.frameworks] : [];

  try {
    const [langRes, pkgRes, reqRes] = await Promise.allSettled([
      skipApiLanguages
        ? Promise.resolve(null)
        : fetch(`https://api.github.com/repos/${fullName}/languages`, {
            headers: apiHeaders,
            signal: AbortSignal.timeout(3500),
          }),
      fetch(`https://raw.githubusercontent.com/${fullName}/HEAD/package.json`, {
        headers: { 'User-Agent': 'Portfolio-Of-Abid/1.0' },
        signal: AbortSignal.timeout(3500),
      }),
      fetch(`https://raw.githubusercontent.com/${fullName}/HEAD/requirements.txt`, {
        headers: { 'User-Agent': 'Portfolio-Of-Abid/1.0' },
        signal: AbortSignal.timeout(3500),
      }),
    ]);

    if (langRes.status === 'fulfilled' && langRes.value && langRes.value.ok) {
      const langMap = await langRes.value.json();
      if (langMap && typeof langMap === 'object') {
        const sortedLangs = Object.entries(langMap)
          .sort((a, b) => Number(b[1]) - Number(a[1]))
          .map(([lang]) => lang);
        if (sortedLangs.length) {
          languages.splice(0, languages.length, ...sortedLangs);
        }
      }
    }

    if (pkgRes.status === 'fulfilled' && pkgRes.value.ok) {
      try {
        const pkg = await pkgRes.value.json();
        const deps = {
          ...(pkg && pkg.dependencies ? pkg.dependencies : {}),
          ...(pkg && pkg.devDependencies ? pkg.devDependencies : {}),
        };
        const depNames = Object.keys(deps).map((k) => k.toLowerCase());
        if (depNames.some((d) => ['express', 'fastify', 'mysql2', 'pg', 'mongoose', 'compression'].includes(d))) {
          frameworks.push('Node.js');
        }
        for (const dep of depNames) {
          if (PKG_TECH_MAP[dep] && !frameworks.includes(PKG_TECH_MAP[dep])) {
            frameworks.push(PKG_TECH_MAP[dep]);
          }
        }
      } catch (_) {
        // Ignore malformed package.json
      }
    }

    if (reqRes.status === 'fulfilled' && reqRes.value.ok) {
      try {
        const reqText = await reqRes.value.text();
        const lines = reqText.split(/\r?\n/);
        for (const line of lines) {
          const pkgName = line.split(/[=<>!~[\s#]/)[0].trim().toLowerCase();
          if (PY_TECH_MAP[pkgName] && !frameworks.includes(PY_TECH_MAP[pkgName])) {
            frameworks.push(PY_TECH_MAP[pkgName]);
          }
        }
      } catch (_) {
        // Ignore malformed requirements.txt
      }
    }
  } catch (_) {
    // Non-critical stack enrichment
  }

  return {
    ...repo,
    languages,
    frameworks,
  };
}

async function fetchLiveGithubBundle(username, forceRefresh = false) {
  const cached = githubCache.get(username);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < GITHUB_CACHE_TTL_MS) {
    return cached.data;
  }

  const apiHeaders = {
    'User-Agent': 'Portfolio-Of-Abid/1.0',
    Accept: 'application/vnd.github+json',
  };
  if (process.env.GITHUB_TOKEN) {
    apiHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const [contribRes, userRes, reposRes] = await Promise.allSettled([
    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`, {
      headers: { 'User-Agent': 'Portfolio-Of-Abid/1.0', Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: apiHeaders,
      signal: AbortSignal.timeout(6000),
    }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&type=owner`,
      {
        headers: apiHeaders,
        signal: AbortSignal.timeout(6000),
      }
    ),
  ]);

  let totalsByYear = {};
  let contributions = [];

  if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
    const contribJson = await contribRes.value.json();
    totalsByYear = contribJson.total || {};
    contributions = Array.isArray(contribJson.contributions) ? contribJson.contributions : [];
  } else {
    try {
      const htmlRes = await fetch(
        `https://github.com/users/${encodeURIComponent(username)}/contributions`,
        { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) }
      );
      if (htmlRes.ok) {
        const htmlText = await htmlRes.text();
        contributions = parseGithubContributionsHtml(htmlText);
      }
    } catch (_) {
      // Fall through cleanly
    }
  }

  let profile = null;
  if (userRes.status === 'fulfilled' && userRes.value.ok) {
    const userJson = await userRes.value.json();
    profile = {
      login: userJson.login || username,
      name: userJson.name || username,
      avatarUrl: userJson.avatar_url || '',
      htmlUrl: userJson.html_url || `https://github.com/${username}`,
      publicRepos: Number(userJson.public_repos) || 0,
      followers: Number(userJson.followers) || 0,
      following: Number(userJson.following) || 0,
    };
  }

  let usedHtmlFallback = false;
  let repos = [];
  if (reposRes.status === 'fulfilled' && reposRes.value.ok) {
    const reposJson = await reposRes.value.json();
    if (Array.isArray(reposJson)) {
      repos = reposJson
        .filter((r) => !r.archived && !r.disabled)
        .map((r) => ({
          name: r.name,
          fullName: r.full_name || `${username}/${r.name}`,
          url: r.html_url,
          homepage: r.homepage ? String(r.homepage).trim() : '',
          description: r.description || '',
          language: r.language || '',
          languages: r.language ? [r.language] : [],
          frameworks: [],
          topics: Array.isArray(r.topics) ? r.topics : [],
          stars: Number(r.stargazers_count) || 0,
          fork: Boolean(r.fork),
          createdAt: r.created_at || '',
          pushedAt: r.pushed_at || r.updated_at || '',
          updatedAt: r.updated_at || r.pushed_at || '',
        }));
    }
  } else {
    usedHtmlFallback = true;
    try {
      const reposHtmlRes = await fetch(
        `https://github.com/${encodeURIComponent(username)}?tab=repositories`,
        { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(6000) }
      );
      if (reposHtmlRes.ok) {
        const htmlText = await reposHtmlRes.text();
        const parsed = parseGithubRepositoriesHtml(htmlText, username);
        if (parsed.repos.length > 0) {
          const headRepos = parsed.repos.slice(0, 12);
          const tailRepos = parsed.repos.slice(12);
          const enriched = await Promise.all(headRepos.map(enrichRepoFromGithubHtml));
          repos = [...enriched, ...tailRepos];
          if (!profile) {
            profile = {
              login: username,
              name: username,
              avatarUrl: '',
              htmlUrl: `https://github.com/${username}`,
              publicRepos: parsed.publicRepos,
              followers: 0,
              following: 0,
            };
          }
        }
      }
    } catch (_) {
      // Fall through cleanly
    }
  }

  if (repos.length > 0) {
    const headRepos = repos.slice(0, 10);
    const tailRepos = repos.slice(10);
    const enrichedStacks = await Promise.all(
      headRepos.map((repo) => enrichRepoStackFromGithub(repo, apiHeaders, usedHtmlFallback))
    );
    repos = [...enrichedStacks, ...tailRepos];
  }

  const payload = {
    username,
    fetchedAt: new Date().toISOString(),
    totalsByYear,
    contributions,
    profile,
    repos,
  };

  if (contributions.length > 0 || repos.length > 0) {
    githubCache.set(username, { fetchedAt: Date.now(), data: payload });
  }

  return payload;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || appConfig.server.defaultPort || 3000;
  const HOST = appConfig.server.host || '0.0.0.0';

  app.use(compression({ threshold: 512 }));

  app.get('/api/portfolio', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(portfolioData);
  });

  app.get('/api/config', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({
      updatesFeed: appConfig.updatesFeed,
    });
  });

  app.get('/api/github-contributions', async (req, res) => {
    const requested = String(req.query.user || '').trim();
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const username = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(requested)
      ? requested
      : getConfiguredGithubUsername();
    try {
      const bundle = await fetchLiveGithubBundle(username, forceRefresh);
      res.setHeader('Cache-Control', forceRefresh ? 'no-cache' : 'public, max-age=120');
      res.json(bundle);
    } catch (err) {
      res.status(502).json({ error: 'Unable to fetch GitHub activity right now' });
    }
  });

  app.get('/api/github-projects', async (req, res) => {
    const requested = String(req.query.user || '').trim();
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const username = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(requested)
      ? requested
      : getConfiguredGithubUsername();
    try {
      const bundle = await fetchLiveGithubBundle(username, forceRefresh);
      res.setHeader('Cache-Control', forceRefresh ? 'no-cache' : 'public, max-age=120');
      res.json({
        username: bundle.username,
        fetchedAt: bundle.fetchedAt,
        repos: bundle.repos || [],
      });
    } catch (err) {
      res.status(502).json({ error: 'Unable to fetch GitHub projects right now' });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  const NO_STORE_HTML_HEADERS = {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  };

  function isStaticAssetRequest(reqPath) {
    return (
      reqPath.startsWith('/assets/') ||
      reqPath.startsWith('/images/') ||
      reqPath.startsWith('/api/') ||
      /\.(?:js|mjs|css|map|json|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot)$/i.test(reqPath)
    );
  }

  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      req.path.length > 1 &&
      req.path.endsWith('/') &&
      !isStaticAssetRequest(req.path)
    ) {
      const cleanPath = req.path.replace(/\/+$/, '') || '/';
      const queryIndex = req.originalUrl.indexOf('?');
      const query = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
      return res.redirect(302, cleanPath + query);
    }
    return next();
  });

  function mountProductionStatic() {
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          } else if (/\.[a-f0-9]{8,}\.(?:js|css)$/i.test(filePath) || /-[A-Za-z0-9_-]{6,}\.(?:js|css)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(?:webp|png|jpe?g|svg|ico)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );

    app.get('*', (req, res) => {
      if (isStaticAssetRequest(req.path)) {
        return res.status(404).end();
      }
      res.set(NO_STORE_HTML_HEADERS);
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  if (!isProduction) {
    app.use('/images', express.static(path.resolve(__dirname, 'images'), { maxAge: '1d' }));
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR !== 'true',
        },
        appType: 'spa',
      });
      app.use((req, res, next) => {
        if (req.method === 'GET' && !isStaticAssetRequest(req.path)) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
        next();
      });
      app.use(vite.middlewares);
    } catch (viteErr) {
      if (fs.existsSync(distDir)) {
        mountProductionStatic();
      } else {
        throw viteErr;
      }
    }
  } else {
    mountProductionStatic();
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });

  // Prevent intermittent 502/connection-reset behind Cloud Run / reverse proxies on mobile
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  server.requestTimeout = 30000;
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
