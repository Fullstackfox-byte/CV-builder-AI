/**
 * Live Company Job & Requirement Lookup Service.
 * Queries official public company job endpoints (Google Careers, Amazon Jobs) and
 * public unauthenticated ATS job board JSON APIs (Greenhouse, Lever, Ashby,
 * SmartRecruiters, Remotive, Arbeitnow, Himalayas, Jobicy), plus optional Web Search APIs
 * (Tavily / Serper / Brave when SEARCH_API_KEY is configured in .env).
 *
 * Strictly source-backed: never invents job descriptions or company requirements.
 */
import { normalize } from '../utils/keywords.js';

const TIMEOUT_MS = 7500;

function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export function htmlToPlainText(html = '') {
  if (!html) return '';
  let text = decodeHtmlEntities(html);
  if (/<[a-z][\s\S]*>/i.test(text) === false && /&lt;[a-z]/i.test(text)) {
    text = decodeHtmlEntities(text);
  }
  return text
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function candidateSlugs(companyName) {
  const clean = String(companyName || '').trim().toLowerCase();
  const compact = clean.replace(/[^a-z0-9]/g, '');
  const hyphen = clean.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const stripped = clean
    .replace(/\b(inc|llc|ltd|corp|corporation|technologies|technology|labs|hq|solutions|pvt)\b/gi, '')
    .trim()
    .replace(/[^a-z0-9]/g, '');
  return [...new Set([compact, hyphen, stripped].filter((s) => s.length >= 2))];
}

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Accept: 'application/json', ...(opts.headers || {}) },
  });
  if (!res.ok) return null;
  return res.json().catch(() => null);
}

async function queryGoogleCareers(role) {
  const q = encodeURIComponent(role || 'software');
  const res = await fetch(`https://www.google.com/about/careers/applications/jobs/results/?q=${q}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Accept: 'text/html' },
  });
  if (!res.ok) return [];
  const html = await res.text();
  const m = html.match(/AF_initDataCallback\(\{key:\s*'ds:1'[\s\S]*?data:([\s\S]*?),\s*sideChannel:/);
  if (!m) return [];
  let parsed;
  try {
    parsed = JSON.parse(m[1]);
  } catch {
    return [];
  }
  const rows = Array.isArray(parsed?.[0]) ? parsed[0] : [];
  return rows
    .filter((j) => Array.isArray(j) && j[0] && j[1])
    .slice(0, 20)
    .map((j) => {
      const id = String(j[0]);
      const title = String(j[1]);
      const loc = Array.isArray(j[9]?.[0]) ? j[9][0][0] : '';
      const about = htmlToPlainText(j[10]?.[1] || '');
      const resp = htmlToPlainText(j[3]?.[1] || '');
      const quals = htmlToPlainText(j[4]?.[1] || '');
      const desc = [about, resp ? `Responsibilities:\n${resp}` : '', quals]
        .filter(Boolean)
        .join('\n\n')
        .trim();
      return {
        id: `google:${id}`,
        provider: 'Google Careers',
        company: j[7] || 'Google',
        title,
        department: '',
        location: loc || 'Multiple Locations',
        url: `https://www.google.com/about/careers/applications/jobs/results/${encodeURIComponent(id)}`,
        postedAt: null,
        description: desc,
      };
    })
    .filter((j) => j.description.length > 50);
}

async function queryAmazonJobs(role) {
  const q = encodeURIComponent(role || 'software');
  const data = await fetchJson(`https://www.amazon.jobs/en/search.json?base_query=${q}&offset=0&result_limit=15`);
  if (!Array.isArray(data?.jobs)) return [];
  return data.jobs
    .map((j) => {
      const desc = [
        htmlToPlainText(j.description || ''),
        j.basic_qualifications ? `Required Qualifications:\n${htmlToPlainText(j.basic_qualifications)}` : '',
        j.preferred_qualifications ? `Preferred Qualifications:\n${htmlToPlainText(j.preferred_qualifications)}` : '',
      ]
        .filter(Boolean)
        .join('\n\n')
        .trim();
      return {
        id: `amazon:${j.id_icims || j.id}`,
        provider: 'Amazon Jobs',
        company: j.company_name || 'Amazon',
        title: j.title || '',
        department: j.job_category || '',
        location: j.normalized_location || j.location || '',
        url: j.job_path ? `https://www.amazon.jobs${j.job_path}` : 'https://www.amazon.jobs',
        postedAt: j.posted_date || null,
        description: desc,
      };
    })
    .filter((j) => j.title && j.description.length > 50);
}

async function queryGreenhouse(slug) {
  const data = await fetchJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs?content=true`);
  if (!Array.isArray(data?.jobs) || !data.jobs.length) return [];
  return data.jobs.map((j) => ({
    id: `gh:${slug}:${j.id}`,
    provider: 'Greenhouse',
    company: j.company_name || slug,
    title: j.title || '',
    department: j.departments?.[0]?.name || '',
    location: j.location?.name || '',
    url: j.absolute_url || '',
    postedAt: j.updated_at || j.first_published || null,
    description: htmlToPlainText(j.content || ''),
  }));
}

async function queryAshby(slug) {
  const data = await fetchJson(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}`);
  if (!Array.isArray(data?.jobs) || !data.jobs.length) return [];
  return data.jobs.map((j) => ({
    id: `ashby:${slug}:${j.id}`,
    provider: 'Ashby',
    company: slug,
    title: j.title || '',
    department: j.department || j.team || '',
    location: j.location || (j.isRemote ? 'Remote' : ''),
    url: j.jobUrl || j.applyUrl || '',
    postedAt: j.publishedAt || null,
    description: j.descriptionPlain?.trim() || htmlToPlainText(j.descriptionHtml || ''),
  }));
}

async function queryLever(slug) {
  const data = await fetchJson(`https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json&limit=40`);
  if (!Array.isArray(data) || !data.length) return [];
  return data.map((j) => {
    const sections = (j.lists || [])
      .map((l) => `${l.text || ''}\n${htmlToPlainText(l.content || '')}`)
      .join('\n\n');
    const fullText = [j.descriptionPlain || htmlToPlainText(j.description || ''), sections, j.additionalPlain || '']
      .filter(Boolean)
      .join('\n\n')
      .trim();
    return {
      id: `lever:${slug}:${j.id}`,
      provider: 'Lever',
      company: slug,
      title: j.text || '',
      department: j.categories?.department || j.categories?.team || '',
      location: j.categories?.location || j.country || '',
      url: j.hostedUrl || j.applyUrl || '',
      postedAt: j.createdAt ? new Date(j.createdAt).toISOString() : null,
      description: fullText,
    };
  });
}

async function querySmartRecruiters(slug, role) {
  const capSlug = slug.charAt(0).toUpperCase() + slug.slice(1);
  const q = encodeURIComponent(role || '');
  const data = await fetchJson(`https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(capSlug)}/postings?limit=20&q=${q}`);
  if (!Array.isArray(data?.content) || !data.content.length) return [];
  const top = data.content.slice(0, 6);
  const details = await Promise.all(
    top.map(async (item) => {
      const d = await fetchJson(`https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(capSlug)}/postings/${encodeURIComponent(item.id)}`);
      const secs = d?.jobAd?.sections || {};
      const desc = Object.values(secs)
        .map((s) => `${s.title || ''}\n${htmlToPlainText(s.text || '')}`)
        .join('\n\n')
        .trim();
      return {
        id: `sr:${capSlug}:${item.id}`,
        provider: 'SmartRecruiters',
        company: item.company?.name || capSlug,
        title: item.name || '',
        department: item.department?.label || '',
        location: [item.location?.city, item.location?.country].filter(Boolean).join(', '),
        url: d?.applyUrl || `https://jobs.smartrecruiters.com/${capSlug}/${item.id}`,
        postedAt: item.releasedDate || null,
        description: desc,
      };
    })
  );
  return details.filter((j) => j.description.length > 40);
}

async function queryRemotive(companyName) {
  const data = await fetchJson(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(companyName)}&limit=15`);
  if (!Array.isArray(data?.jobs)) return [];
  const target = companyName.toLowerCase().trim();
  return data.jobs
    .filter((j) => (j.company_name || '').toLowerCase().includes(target))
    .map((j) => ({
      id: `remotive:${j.id}`,
      provider: 'Remotive',
      company: j.company_name || companyName,
      title: j.title || '',
      department: j.category || '',
      location: j.candidate_required_location || 'Remote',
      url: j.url || '',
      postedAt: j.publication_date || null,
      description: htmlToPlainText(j.description || ''),
    }));
}

async function queryArbeitnow(companyName) {
  const data = await fetchJson('https://www.arbeitnow.com/api/job-board-api');
  if (!Array.isArray(data?.data)) return [];
  const target = companyName.toLowerCase().trim();
  return data.data
    .filter((j) => (j.company_name || '').toLowerCase().includes(target))
    .slice(0, 10)
    .map((j) => ({
      id: `arbeitnow:${j.slug}`,
      provider: 'Arbeitnow',
      company: j.company_name || companyName,
      title: j.title || '',
      department: (j.tags || []).join(', '),
      location: j.location || (j.remote ? 'Remote' : ''),
      url: j.url || '',
      postedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : null,
      description: htmlToPlainText(j.description || ''),
    }));
}

async function queryHimalayas(companyName) {
  const data = await fetchJson('https://himalayas.app/jobs/api?limit=50');
  if (!Array.isArray(data?.jobs)) return [];
  const target = companyName.toLowerCase().trim();
  return data.jobs
    .filter((j) => (j.companyName || '').toLowerCase().includes(target))
    .slice(0, 10)
    .map((j) => ({
      id: `himalayas:${j.guid || j.title}`,
      provider: 'Himalayas',
      company: j.companyName || companyName,
      title: j.title || '',
      department: (j.categories || []).join(', '),
      location: (j.locationRestrictions || []).join(', ') || 'Remote',
      url: j.applicationLink || j.guid || '',
      postedAt: j.pubDate ? new Date(j.pubDate * 1000).toISOString() : null,
      description: htmlToPlainText(j.description || j.excerpt || ''),
    }));
}

async function queryJobicy(companyName) {
  const data = await fetchJson('https://jobicy.com/api/v2/remote-jobs?count=50');
  if (!Array.isArray(data?.jobs)) return [];
  const target = companyName.toLowerCase().trim();
  return data.jobs
    .filter((j) => (j.companyName || '').toLowerCase().includes(target))
    .slice(0, 10)
    .map((j) => ({
      id: `jobicy:${j.id}`,
      provider: 'Jobicy',
      company: j.companyName || companyName,
      title: j.jobTitle || '',
      department: (j.jobIndustry || []).join(', '),
      location: j.jobGeo || 'Remote',
      url: j.url || '',
      postedAt: j.pubDate || null,
      description: htmlToPlainText(j.jobDescription || j.jobExcerpt || ''),
    }));
}

async function queryWebSearchAPI(companyName, targetRole) {
  const key = process.env.SEARCH_API_KEY?.trim();
  if (!key) return [];
  const provider = String(process.env.SEARCH_PROVIDER || 'tavily').trim().toLowerCase();
  const query = `${companyName} ${targetRole} job description requirements skills`;

  if (provider === 'tavily') {
    const data = await fetchJson('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: key, query, search_depth: 'advanced', max_results: 5, include_raw_content: false }),
    });
    if (!Array.isArray(data?.results)) return [];
    const combined = data.results.map((r) => `${r.title || ''}\n${r.content || ''}`).join('\n\n').trim();
    if (combined.length < 80) return [];
    return [{
      id: `tavily:${Date.now()}`,
      provider: 'Web Search (Tavily)',
      company: companyName,
      title: `${targetRole} at ${companyName}`,
      department: 'Web Search Aggregation',
      location: 'Public Web Results',
      url: data.results[0]?.url || '',
      postedAt: null,
      description: combined,
      sources: data.results.slice(0, 4).map((r) => ({ title: r.title, url: r.url })),
    }];
  }

  if (provider === 'serper') {
    const data = await fetchJson('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-KEY': key },
      body: JSON.stringify({ q: query, num: 5 }),
    });
    if (!Array.isArray(data?.organic)) return [];
    const combined = data.organic.map((r) => `${r.title || ''}\n${r.snippet || ''}`).join('\n\n').trim();
    if (combined.length < 80) return [];
    return [{
      id: `serper:${Date.now()}`,
      provider: 'Web Search (Serper)',
      company: companyName,
      title: `${targetRole} at ${companyName}`,
      department: 'Web Search Aggregation',
      location: 'Public Web Results',
      url: data.organic[0]?.link || '',
      postedAt: null,
      description: combined,
      sources: data.organic.slice(0, 4).map((r) => ({ title: r.title, url: r.link })),
    }];
  }

  if (provider === 'brave') {
    const data = await fetchJson(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`, {
      headers: { 'X-Subscription-Token': key },
    });
    const results = data?.web?.results;
    if (!Array.isArray(results)) return [];
    const combined = results.map((r) => `${r.title || ''}\n${r.description || ''}`).join('\n\n').trim();
    if (combined.length < 80) return [];
    return [{
      id: `brave:${Date.now()}`,
      provider: 'Web Search (Brave)',
      company: companyName,
      title: `${targetRole} at ${companyName}`,
      department: 'Web Search Aggregation',
      location: 'Public Web Results',
      url: results[0]?.url || '',
      postedAt: null,
      description: combined,
      sources: results.slice(0, 4).map((r) => ({ title: r.title, url: r.url })),
    }];
  }

  return [];
}

const ROLE_SYNONYMS = {
  frontend: ['front-end', 'front end', 'ui', 'react', 'web'],
  backend: ['back-end', 'back end', 'api', 'server', 'distributed', 'platform'],
  fullstack: ['full-stack', 'full stack', 'software'],
  developer: ['engineer', 'programmer', 'swe'],
  engineer: ['developer', 'swe', 'architect'],
  analytics: ['analyst', 'bi', 'business intelligence', 'insights'],
  analyst: ['analytics', 'bi', 'business intelligence'],
  data: ['analytics', 'analyst', 'scientist', 'science', 'bi'],
  ml: ['machine learning', 'ai', 'data scientist'],
  ai: ['artificial intelligence', 'machine learning', 'llm'],
  qa: ['quality assurance', 'test', 'sdet'],
  devops: ['sre', 'infrastructure', 'cloud', 'platform'],
  pm: ['product manager', 'product'],
  intern: ['internship', 'university', 'new grad', 'junior'],
};

function expandRoleTokens(role) {
  const base = normalize(role)
    .split(/[^a-z0-9+#.]+/)
    .filter((w) => w.length >= 2);
  const expanded = new Set(base);
  for (const w of base) {
    (ROLE_SYNONYMS[w] || []).forEach((s) => expanded.add(s));
  }
  return { base, expanded: [...expanded] };
}

function rankJobRelevance(job, targetRole) {
  const title = normalize(job.title);
  const dept = normalize(job.department);
  const { base, expanded } = expandRoleTokens(targetRole);
  if (!base.length) return 1;

  let score = 0;
  const fullRole = normalize(targetRole);
  if (title === fullRole) score += 100;
  else if (title.includes(fullRole)) score += 60;

  let baseHits = 0;
  for (const t of base) {
    if (title.includes(t)) { score += 20; baseHits += 1; }
    else if (dept.includes(t)) score += 6;
  }
  for (const s of expanded) {
    if (!base.includes(s) && title.includes(s)) score += 10;
  }
  if ((job.description || '').length >= 250) score += 5;
  if (baseHits === 0 && score < 15) score -= 5;
  return score;
}

/**
 * Searches official company portals, public ATS boards, and optional Search API
 * for real open postings at `companyName` matching `targetRole`.
 */
export async function findCompanyJob({ companyName, targetRole, jobId } = {}) {
  const company = String(companyName || '').trim();
  const role = String(targetRole || '').trim();
  const lowCompany = company.toLowerCase();
  const slugs = candidateSlugs(company);
  const searchedSources = [];
  const boardTasks = [];

  if (/\b(google|alphabet)\b/.test(lowCompany)) {
    searchedSources.push('Google Careers');
    boardTasks.push(queryGoogleCareers(role));
  }
  if (/\b(amazon|aws)\b/.test(lowCompany)) {
    searchedSources.push('Amazon Jobs');
    boardTasks.push(queryAmazonJobs(role));
  }

  for (const slug of slugs.slice(0, 2)) {
    searchedSources.push(`Greenhouse (${slug})`, `Ashby (${slug})`, `Lever (${slug})`);
    boardTasks.push(queryGreenhouse(slug), queryAshby(slug), queryLever(slug));
  }
  if (slugs[0]) {
    searchedSources.push(`SmartRecruiters (${slugs[0]})`);
    boardTasks.push(querySmartRecruiters(slugs[0], role));
  }

  searchedSources.push('Remotive', 'Arbeitnow', 'Himalayas', 'Jobicy');
  boardTasks.push(
    queryRemotive(company),
    queryArbeitnow(company),
    queryHimalayas(company),
    queryJobicy(company)
  );

  if (process.env.SEARCH_API_KEY?.trim()) {
    searchedSources.push(`Web Search (${process.env.SEARCH_PROVIDER || 'tavily'})`);
    boardTasks.push(queryWebSearchAPI(company, role));
  }

  const settled = await Promise.allSettled(boardTasks);
  const jobs = settled
    .filter((r) => r.status === 'fulfilled' && Array.isArray(r.value))
    .flatMap((r) => r.value)
    .filter((j) => j.title && (j.description || '').length >= 60);

  if (!jobs.length) {
    return {
      found: false,
      companyName: company,
      targetRole: role,
      searchedSources: [...new Set(searchedSources)],
      hasSearchApi: Boolean(process.env.SEARCH_API_KEY?.trim()),
    };
  }

  const unique = [...new Map(jobs.map((j) => [`${j.provider}|${j.title.toLowerCase()}|${j.location}`, j])).values()];
  const ranked = unique
    .map((j) => ({ ...j, _rel: rankJobRelevance(j, role) }))
    .sort((a, b) => b._rel - a._rel);

  const chosen = (jobId && ranked.find((j) => j.id === jobId)) || ranked[0];
  const others = ranked
    .filter((j) => j.id !== chosen.id)
    .slice(0, 6)
    .map(({ id, title, location, department, url, provider }) => ({ id, title, location, department, url, provider }));

  return {
    found: true,
    companyName: chosen.company || company,
    provider: chosen.provider,
    matchedJob: {
      id: chosen.id,
      title: chosen.title,
      location: chosen.location,
      department: chosen.department,
      url: chosen.url,
      postedAt: chosen.postedAt,
      sources: chosen.sources || null,
      descriptionExcerpt: chosen.description.slice(0, 600).trim() + (chosen.description.length > 600 ? '...' : ''),
    },
    fullDescription: chosen.description.slice(0, 12000),
    otherJobs: others,
    totalOpenRolesFound: ranked.length,
  };
}
