/**
 * High-Level Multi-Factor ATS Engine.
 * Evaluates a structured CV against a job description across 6 weighted dimensions:
 *   1. Required Skills (35 pts) - exact, implied (IMPLIED_BY), and close family (FAMILIES) matching
 *   2. Preferred / Bonus Skills (10 pts)
 *   3. Skill Evidence in Context (15 pts) - distinguishes skills proven in bullets/summary vs. merely listed
 *   4. Role Title & Experience Alignment (15 pts) - title match, experience/project depth, years check
 *   5. Education & Soft Skills (10 pts)
 *   6. Content Quality & ATS Format (15 pts) - metrics, action verbs, summary, contact completeness
 *
 * Includes a deterministic knockout rule (caps score at 55 when < 50% of required skills match).
 */
import {
  TECH_TERMS,
  SOFT_TERMS,
  GENERIC_TERMS,
  IMPLIED_BY,
  FAMILIES,
  normalize,
  hasTerm,
  findTerms,
  extractKeywords,
  cvSections,
  visibleCvText,
  contextCvText,
  isStopWord,
} from '../utils/keywords.js';
import { localSummary } from './localAI.js';
import { joinList } from '../utils/textTools.js';

const PROPER_CASE = {
  html: 'HTML', css: 'CSS', sql: 'SQL', mysql: 'MySQL', postgresql: 'PostgreSQL', sqlite: 'SQLite',
  mongodb: 'MongoDB', 'node.js': 'Node.js', 'next.js': 'Next.js', 'nuxt': 'Nuxt', 'vue': 'Vue.js',
  'three.js': 'Three.js', 'socket.io': 'Socket.IO', 'rest api': 'REST API', graphql: 'GraphQL',
  grpc: 'gRPC', typescript: 'TypeScript', javascript: 'JavaScript', 'c++': 'C++', 'c#': 'C#',
  '.net': '.NET', php: 'PHP', 'spring boot': 'Spring Boot', aws: 'AWS', gcp: 'GCP',
  'ci/cd': 'CI/CD', 'github actions': 'GitHub Actions', 'ui/ux': 'UI/UX', seo: 'SEO', pwa: 'PWA',
  llm: 'LLM', nlp: 'NLP', rag: 'RAG', iot: 'IoT', oop: 'OOP', 'power bi': 'Power BI',
  'openai api': 'OpenAI API', 'generative ai': 'Generative AI', 'fastapi': 'FastAPI',
  'nestjs': 'NestJS', 'material ui': 'Material UI', 'react native': 'React Native',
  'react query': 'React Query', 'scikit-learn': 'Scikit-learn', 'hugging face': 'Hugging Face',
  bls: 'BLS', acls: 'ACLS', ecg: 'ECG', icu: 'ICU', opd: 'OPD', cme: 'CME',
  'scc online': 'SCC Online', crm: 'CRM', sap: 'SAP', gst: 'GST', 'e-learning': 'E-Learning',
};

export function formatSkill(term = '') {
  const low = String(term).toLowerCase().trim();
  if (PROPER_CASE[low]) return PROPER_CASE[low];
  return low.replace(/(^|\s|\/|-)([a-z])/g, (m, sep, ch) => sep + ch.toUpperCase());
}

const PREF_HEADER = /\b(preferred|nice[- ]to[- ]have|good[- ]to[- ]have|bonus|optional|plus|desired|advantages?|additional)\b/i;
const REQ_HEADER = /\b(required|requirements?|must[- ]have|qualifications?|essential|core|key skills|minimum|what you bring|who you are|responsibilities|skills)\b/i;
const INLINE_PREF = /\b(nice to have|good to have|optional|a plus|is a plus|bonus|preferred|desired)\b/i;

const ACTION_VERBS = /^(achieved|architected|automated|analyzed|analysed|assisted|authored|built|collaborated|completed|conducted|configured|coordinated|created|delivered|deployed|designed|developed|diagnosed|drafted|drove|engineered|enhanced|established|evaluated|executed|facilitated|founded|generated|guided|implemented|improved|increased|integrated|launched|led|maintained|managed|mentored|migrated|monitored|negotiated|optimized|optimised|organized|organised|performed|planned|prepared|presented|produced|programmed|published|reduced|refactored|researched|resolved|reviewed|scaled|shipped|simplified|solved|spearheaded|streamlined|structured|supported|taught|tested|trained|transformed|utilized|wrote)\b/i;
const METRIC_RE = /\d[\d,]*(?:\.\d+)?\s*%|\$\s*\d[\d,]*|\b\d[\d,]*\+?\s*(?:[a-z]+\s+)?(?:users|customers|clients|patients|students|employees|members|requests|ms|seconds|minutes|hours|days|weeks|months|years|x|projects|screens|pages|apis|endpoints|records|cases|tickets|bugs)\b|\b(?:by|from|over|nearly|above|under|up to|more than)\s+\d[\d,]*/i;

/**
 * Splits job description text into Required and Preferred skills using section
 * headers and inline cues, then merges with optional LLM-extracted skills.
 */
function parseJobSkills(jobDescription, aiSkills = { required: [], preferred: [] }) {
  const reqSet = new Set((aiSkills?.required || []).map((s) => normalize(s).trim()).filter(Boolean));
  const prefSet = new Set((aiSkills?.preferred || []).map((s) => normalize(s).trim()).filter(Boolean));

  const lines = String(jobDescription || '').split(/\r?\n+/);
  let mode = 'required';

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const isShortHeading = line.length <= 75 && !/[.!?]$/.test(line);

    if (isShortHeading && PREF_HEADER.test(line)) {
      mode = 'preferred';
    } else if (isShortHeading && REQ_HEADER.test(line)) {
      mode = 'required';
    }

    const lineMode = INLINE_PREF.test(line) ? 'preferred' : mode;
    const normLine = normalize(line);
    const terms = findTerms(normLine, TECH_TERMS);

    for (const t of terms) {
      if (lineMode === 'preferred') {
        if (!reqSet.has(t)) prefSet.add(t);
      } else {
        reqSet.add(t);
        prefSet.delete(t);
      }
    }
  }

  // Ensure no overlap: required wins over preferred.
  for (const r of reqSet) prefSet.delete(r);

  // Extract soft skills & repeated general keywords from full JD.
  const jdNorm = normalize(jobDescription);
  const soft = findTerms(jdNorm, SOFT_TERMS);
  const { general } = extractKeywords(jobDescription);

  return {
    required: [...reqSet],
    preferred: [...prefSet],
    soft,
    general,
  };
}

function evaluateTerm(term, cvVisible) {
  if (hasTerm(cvVisible, term)) {
    return { status: 'exact', weight: 1, have: term };
  }
  const impliedProviders = IMPLIED_BY[term] || [];
  for (const prov of impliedProviders) {
    if (hasTerm(cvVisible, prov)) {
      return { status: 'implied', weight: 1, have: prov };
    }
  }
  for (const fam of FAMILIES) {
    if (!fam.includes(term)) continue;
    for (const sib of fam) {
      if (sib !== term && hasTerm(cvVisible, sib)) {
        return { status: 'partial', weight: 0.5, have: sib };
      }
    }
  }
  return { status: 'missing', weight: 0, have: null };
}

function extractRequiredYears(jd) {
  const matches = [...String(jd || '').matchAll(/(\d{1,2})\s*(?:\+|-\s*\d{1,2}|to\s*\d{1,2})?\s*years?\s+(?:of\s+)?(?:relevant\s+|work\s+|industry\s+|clinical\s+|teaching\s+|legal\s+)?experience/gi)];
  if (!matches.length) return null;
  const nums = matches.map((m) => Number(m[1])).filter((n) => Number.isFinite(n) && n >= 0 && n <= 30);
  return nums.length ? Math.min(...nums) : null;
}

function candidateYears(cv) {
  const declared = Number(cv?.career?.years);
  if (Number.isFinite(declared) && declared > 0) return declared;
  let months = 0;
  const now = new Date();
  for (const x of cv?.experience || []) {
    if (!x.start) continue;
    const [sy, sm = 1] = x.start.split('-').map(Number);
    if (!sy) continue;
    let ey = now.getFullYear();
    let em = now.getMonth() + 1;
    if (!x.current && x.end) {
      const parts = x.end.split('-').map(Number);
      if (parts[0]) { ey = parts[0]; em = parts[1] || 1; }
    }
    const diff = (ey - sy) * 12 + (em - sm) + 1;
    if (diff > 0 && diff < 600) months += diff;
  }
  return +(months / 12).toFixed(1);
}

function roleTokens(text = '') {
  return normalize(text)
    .split(/[^a-z0-9+#.]+/)
    .map((w) => (w === 'analytics' ? 'analyst' : w))
    .filter((w) => w.length >= 2 && !isStopWord(w));
}

export function analyzeATS(cv = {}, targetRole = '', jobDescription = '', aiSkills = { required: [], preferred: [] }) {
  const sections = cvSections(cv);
  const cvVisible = visibleCvText(cv);
  const cvContext = contextCvText(cv);
  const parsed = parseJobSkills(jobDescription, aiSkills);

  const impliedList = [];
  const partialList = [];
  const seenImplied = new Set();
  const seenPartial = new Set();

  const scoreGroup = (terms) => {
    const matched = [];
    const missing = [];
    let gotW = 0;
    let totalW = 0;

    for (const t of terms) {
      const imp = GENERIC_TERMS.has(t) ? 0.5 : 1;
      totalW += imp;
      const ev = evaluateTerm(t, cvVisible);
      gotW += ev.weight * imp;

      if (ev.status === 'exact' || ev.status === 'implied') {
        matched.push(formatSkill(t));
        if (ev.status === 'implied' && !seenImplied.has(t)) {
          seenImplied.add(t);
          impliedList.push({ need: formatSkill(t), have: formatSkill(ev.have) });
        }
      } else {
        missing.push(formatSkill(t));
        if (ev.status === 'partial' && !seenPartial.has(t)) {
          seenPartial.add(t);
          partialList.push({ need: formatSkill(t), have: formatSkill(ev.have) });
        }
      }
    }

    return { matched, missing, gotW, totalW, rawTerms: terms };
  };

  const req = scoreGroup(parsed.required);
  const pref = scoreGroup(parsed.preferred);
  const skillCount = parsed.required.length + parsed.preferred.length;

  // 1) Required Skills (35 pts)
  const reqRatio = req.totalW > 0 ? req.gotW / req.totalW : 1;
  const reqPts = Math.round(reqRatio * 35);

  // 2) Preferred Skills (10 pts)
  const prefRatio = pref.totalW > 0 ? pref.gotW / pref.totalW : reqRatio;
  const prefPts = Math.round(prefRatio * 10);

  // 3) Skill Evidence in Context (15 pts)
  const allMatchedRaw = [...parsed.required, ...parsed.preferred].filter((t) => {
    const ev = evaluateTerm(t, cvVisible);
    return ev.status === 'exact' || ev.status === 'implied';
  });
  let evidencedCount = 0;
  const skillsOnlyListed = [];
  for (const t of allMatchedRaw) {
    const inCtx = hasTerm(cvContext, t) || (IMPLIED_BY[t] || []).some((p) => hasTerm(cvContext, p));
    if (inCtx) evidencedCount += 1;
    else skillsOnlyListed.push(formatSkill(t));
  }
  const evRatio = allMatchedRaw.length > 0 ? evidencedCount / allMatchedRaw.length : 0;
  const evPts = Math.round(evRatio * 15);

  // 4) Role Title & Experience Alignment (15 pts)
  const desiredRole = targetRole?.trim() || cv.career?.targetRole || '';
  const wantTokens = [...new Set(roleTokens(desiredRole))];
  const titleBlob = normalize(`${sections.title} ${sections.summary}`);
  const titleHits = wantTokens.filter((w) => titleBlob.includes(w)).length;
  const roleAligned = wantTokens.length > 0 ? titleHits / wantTokens.length >= 0.5 : Boolean(cv.career?.targetRole?.trim());
  const rolePts = wantTokens.length > 0 ? Math.round((titleHits / wantTokens.length) * 7) : (cv.career?.targetRole ? 4 : 0);

  const allBullets = [...sections.projectBullets, ...sections.experienceBullets];
  const hasWork = (cv.experience || []).some((x) => x.company || x.position);
  const hasProjects = (cv.projects || []).some((p) => p.name);
  const isEarlyCareer = ['Student', 'Fresher'].includes(cv.career?.status);
  const substancePts = hasWork && allBullets.length >= 2
    ? 5
    : (isEarlyCareer && hasProjects && allBullets.length >= 2)
    ? 5
    : (hasWork || hasProjects)
    ? 3
    : 0;

  const jdYears = extractRequiredYears(jobDescription);
  const candYears = candidateYears(cv);
  let yearsPts = 3;
  let yearsOk = true;
  if (jdYears != null && jdYears > 0) {
    if (candYears >= jdYears) { yearsPts = 3; yearsOk = true; }
    else if (candYears >= jdYears - 1) { yearsPts = 2; yearsOk = false; }
    else { yearsPts = 1; yearsOk = false; }
  }
  const roleExpPts = Math.min(15, rolePts + substancePts + yearsPts);

  // 5) Education & Soft Skills (10 pts)
  const hasDegree = (cv.education || []).some((e) => e.degree?.trim() && e.school?.trim());
  const eduPts = hasDegree ? 5 : (cv.education || []).some((e) => e.degree?.trim() || e.school?.trim()) ? 3 : 0;

  const matchedSoft = parsed.soft.filter((s) => hasTerm(cvVisible, s));
  const missingSoft = parsed.soft.filter((s) => !hasTerm(cvVisible, s)).map(formatSkill);
  const softCountInCv = (cv.skills?.soft || []).length;
  const softPts = parsed.soft.length > 0
    ? Math.round((matchedSoft.length / parsed.soft.length) * 5)
    : (softCountInCv >= 2 ? 5 : softCountInCv === 1 ? 3 : 1);
  const eduSoftPts = Math.min(10, eduPts + softPts);

  // 6) Content Quality & ATS Format (15 pts)
  const hasContact = Boolean(cv.basics?.email?.trim() && cv.basics?.phone?.trim());
  const hasLinks = Boolean(cv.basics?.linkedin?.trim() || cv.basics?.github?.trim() || cv.basics?.portfolio?.trim());
  const contactPts = hasContact ? (hasLinks ? 3 : 2) : 0;

  const summaryWords = (cv.summary || '').trim().split(/\s+/).filter(Boolean).length;
  const summaryOk = summaryWords >= 20 && summaryWords <= 110;
  const summaryPts = summaryOk ? 3 : summaryWords > 0 ? 1 : 0;

  const metricBullets = allBullets.filter((b) => METRIC_RE.test(b)).length;
  const metricsOk = metricBullets >= 1;
  const metricsPts = metricBullets >= 2 ? 4 : metricBullets === 1 ? 2 : 0;

  const verbBullets = allBullets.filter((b) => ACTION_VERBS.test(b.trim())).length;
  const verbsOk = allBullets.length > 0 && verbBullets / allBullets.length >= 0.5;
  const verbsPts = allBullets.length === 0 ? 0 : verbsOk ? 3 : verbBullets > 0 ? 2 : 1;

  const totalSkills = (cv.skills?.technical?.length || 0) + (cv.skills?.soft?.length || 0);
  const formatOk = totalSkills >= 4 && allBullets.length >= 2;
  const formatPts = formatOk ? 2 : (totalSkills >= 2 || allBullets.length >= 1) ? 1 : 0;

  const qualityPts = Math.min(15, contactPts + summaryPts + metricsPts + verbsPts + formatPts);

  // Aggregate & Knockout Rule
  const rawTotal = reqPts + prefPts + evPts + roleExpPts + eduSoftPts + qualityPts;
  const knockout = parsed.required.length >= 2 && reqRatio < 0.5;
  const finalScore = Math.min(99, Math.max(0, knockout ? Math.min(55, rawTotal) : rawTotal));
  const grade = finalScore >= 82 ? 'Excellent' : finalScore >= 65 ? 'Good' : finalScore >= 45 ? 'Fair' : 'Low';

  const breakdown = [
    {
      key: 'required',
      label: 'Required Skills Match',
      got: reqPts,
      max: 35,
      detail: parsed.required.length
        ? `${req.matched.length} of ${parsed.required.length} required skills matched${impliedList.length ? ` (incl. ${impliedList.length} implied)` : ''}`
        : 'No hard skills isolated — general relevance applied',
    },
    {
      key: 'preferred',
      label: 'Preferred / Bonus Skills',
      got: prefPts,
      max: 10,
      detail: parsed.preferred.length
        ? `${pref.matched.length} of ${parsed.preferred.length} preferred skills matched`
        : 'No optional skills specified — scaled from core match',
    },
    {
      key: 'evidence',
      label: 'Skill Evidence in Bullets',
      got: evPts,
      max: 15,
      detail: allMatchedRaw.length
        ? `${evidencedCount} of ${allMatchedRaw.length} matched skills proven in summary or bullets`
        : 'Add matched skills into your project or work bullet points',
    },
    {
      key: 'role',
      label: 'Role & Experience Fit',
      got: roleExpPts,
      max: 15,
      detail: jdYears != null
        ? `Role match + ${candYears} yrs vs ${jdYears}+ yrs requested`
        : 'Target role alignment and project/work experience depth',
    },
    {
      key: 'education',
      label: 'Education & Soft Skills',
      got: eduSoftPts,
      max: 10,
      detail: parsed.soft.length
        ? `Education details + ${matchedSoft.length}/${parsed.soft.length} soft skills matched`
        : 'Degree details and soft skill coverage',
    },
    {
      key: 'quality',
      label: 'Impact, Verbs & Format',
      got: qualityPts,
      max: 15,
      detail: `${metricBullets} quantified bullet(s), ${verbBullets}/${allBullets.length || 0} action-verb bullets`,
    },
  ];

  const checks = [
    {
      label: 'Contact details complete (email, phone & links)',
      ok: hasContact && hasLinks,
      pts: 3,
      tip: 'Add email, phone, and at least one professional link (LinkedIn, GitHub, or portfolio).',
    },
    {
      label: 'Concise professional summary (20–110 words)',
      ok: summaryOk,
      pts: 3,
      tip: summaryWords === 0 ? 'Add a 3–5 line professional summary tailored to this role.' : 'Keep your summary tight (around 30–90 words) and role-focused.',
    },
    {
      label: 'Skills proven in experience or project bullets',
      ok: allMatchedRaw.length > 0 && evRatio >= 0.5,
      pts: 8,
      tip: skillsOnlyListed.length
        ? `You listed ${skillsOnlyListed.slice(0, 4).join(', ')} in Skills, but did not mention them in your bullets or summary.`
        : 'Include your core skills inside project/experience bullet points.',
    },
    {
      label: 'Measurable impact & numbers in bullets',
      ok: metricsOk,
      pts: 4,
      tip: 'Add real metrics (users, %, latency ms, time saved, projects delivered) to your strongest bullets.',
    },
    {
      label: 'Bullets start with strong action verbs',
      ok: verbsOk,
      pts: 3,
      tip: 'Start bullets with verbs like Developed, Engineered, Designed, Automated, Reduced, or Led.',
    },
    {
      label: 'Target role aligns with job title',
      ok: roleAligned,
      pts: 5,
      tip: desiredRole ? `Update your Target Role or headline to align closely with "${desiredRole}".` : 'Specify a Target Job role.',
    },
    {
      label: 'Education section completed',
      ok: hasDegree,
      pts: 3,
      tip: 'Include your degree and institution name.',
    },
    ...(jdYears != null && jdYears > 0 ? [{
      label: `Experience meets ${jdYears}+ years requirement`,
      ok: yearsOk,
      pts: 3,
      tip: `The posting asks for ${jdYears}+ years (your CV shows ${candYears} yrs). Emphasize relevant projects or internships to bridge the gap.`,
    }] : []),
  ];

  const suggestions = [];
  if (req.missing.length) {
    suggestions.push(`Add genuine experience with missing required skills: ${req.missing.slice(0, 5).join(', ')}.`);
  }
  if (skillsOnlyListed.length) {
    suggestions.push(`Prove listed skills in action: mention ${skillsOnlyListed.slice(0, 4).join(', ')} inside your Experience or Project bullets.`);
  }
  if (!metricsOk) {
    suggestions.push('Add measurable results (percentages, user counts, speed improvements, or scale) to at least 2 bullet points.');
  }
  if (!summaryOk) {
    suggestions.push('Include a focused 3–5 line summary referencing your target role and top matched skills.');
  }
  if (!verbsOk && allBullets.length > 0) {
    suggestions.push('Rewrite weak bullet openings to start with strong action verbs (e.g., Built, Implemented, Optimized, Led).');
  }
  if (partialList.length) {
    suggestions.push(`Bridge close-match tools: you have ${partialList[0].have}, while the posting asks for ${partialList[0].need}.`);
  }
  if (parsed.general.length) {
    const missingGen = parsed.general.filter((g) => !hasTerm(cvVisible, g));
    if (missingGen.length) {
      suggestions.push(`Incorporate truthful domain phrasing from the posting: ${missingGen.slice(0, 4).join(', ')}.`);
    }
  }

  const matched = [...new Set([...req.matched, ...pref.matched])];
  const missing = [...new Set([...req.missing, ...pref.missing])];

  return {
    score: finalScore,
    grade,
    knockout,
    skillCount,
    breakdown,
    keywords: {
      required: { matched: req.matched, missing: req.missing },
      preferred: { matched: pref.matched, missing: pref.missing },
      partial: partialList,
      implied: impliedList,
    },
    matched,
    missing,
    missingSoft,
    checks,
    suggestions: suggestions.slice(0, 7),
    summary: localSummary(cv, {
      targetRole: desiredRole,
      keywords: [...req.matched, ...pref.matched].slice(0, 6),
    }),
    meta: {
      jdYears,
      candYears,
      evidencedCount,
      matchedCount: allMatchedRaw.length,
      coreMatchPct: parsed.required.length ? Math.round(reqRatio * 100) : null,
      matchedSummary: matched.length ? joinList(matched.slice(0, 5)) : '',
    },
  };
}
