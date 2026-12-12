// Keyword vocabulary + helpers for ATS-style matching.
export const TECH_TERMS = [
  // --- web / software ---
  'javascript', 'typescript', 'react', 'react native', 'next.js', 'vue', 'nuxt', 'angular', 'svelte', 'node.js', 'express', 'nestjs', 'mongodb', 'mongoose',
  'prisma', 'sql', 'mysql', 'postgresql', 'sqlite', 'oracle', 'firebase', 'supabase', 'dynamodb', 'redis', 'elasticsearch', 'graphql', 'grpc', 'rest api',
  'html', 'css', 'sass', 'tailwind', 'bootstrap', 'material ui', 'shadcn', 'framer motion', 'redux', 'zustand', 'react query', 'axios', 'jquery',
  'python', 'django', 'flask', 'fastapi', 'java', 'spring boot', 'c++', 'c#', '.net', 'c programming', 'golang', 'rust', 'php', 'laravel', 'kotlin', 'swift',
  'flutter', 'android', 'ios', 'electron', 'docker', 'kubernetes', 'terraform', 'nginx', 'aws', 'azure', 'gcp', 'vercel', 'netlify', 'heroku', 'serverless',
  'git', 'github', 'gitlab', 'github actions', 'ci/cd', 'jenkins', 'linux', 'bash', 'agile', 'scrum', 'jira', 'figma', 'ui/ux', 'wireframing', 'postman',
  'unity', 'unreal engine', 'godot', 'arduino', 'raspberry pi', 'iot', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn',
  'pandas', 'numpy', 'matplotlib', 'data analysis', 'data analytics', 'data visualization', 'power bi', 'tableau', 'looker', 'bigquery', 'snowflake', 'spark', 'apache spark', 'airflow', 'dbt', 'etl', 'data warehouse', 'statistics', 'a/b testing', 'google analytics', 'excel', 'llm', 'generative ai', 'prompt engineering',
  'langchain', 'rag', 'openai api', 'hugging face', 'selenium', 'automation', 'playwright', 'cypress', 'jest', 'vitest', 'mocha', 'unit testing', 'testing',
  'microservices', 'websockets', 'socket.io', 'webrtc', 'kafka', 'rabbitmq', 'oauth', 'jwt', 'authentication', 'api', 'responsive design', 'accessibility',
  'seo', 'pwa', 'webpack', 'vite', 'babel', 'eslint', 'storybook', 'three.js', 'opengl', 'nlp', 'computer vision', 'opencv', 'blockchain', 'solidity',
  'devops', 'cybersecurity', 'networking', 'data structures', 'algorithms', 'oop', 'system design', 'design patterns', 'performance optimization',
  // --- medical / nursing ---
  'patient care', 'patient assessment', 'clinical examination', 'clinical research', 'diagnosis', 'treatment plan', 'care plan', 'medication administration',
  'vital signs', 'iv cannulation', 'catheterization', 'wound care', 'infection control', 'triage', 'icu', 'opd', 'emergency medicine', 'surgery', 'pharmacology',
  'bls', 'acls', 'ecg', 'ultrasound', 'ventilator', 'electronic medical records', 'electronic health records', 'evidence-based medicine', 'medical ethics',
  'public health', 'patient education', 'telemedicine', 'cme', 'rounds', 'discharge planning', 'patient safety',
  // --- legal ---
  'legal research', 'legal drafting', 'drafting', 'pleadings', 'litigation', 'contracts', 'contract review', 'due diligence', 'compliance', 'arbitration',
  'mediation', 'case law', 'intellectual property', 'corporate law', 'criminal law', 'civil law', 'constitutional law', 'westlaw', 'lexisnexis', 'manupatra',
  'scc online', 'advocacy', 'negotiation', 'moot court', 'legal opinion', 'client counselling', 'court procedure',
  // --- teaching ---
  'lesson planning', 'curriculum', 'classroom management', 'assessment', 'pedagogy', 'e-learning', 'google classroom', 'student engagement', 'differentiated instruction',
  // --- business / commerce ---
  'budgeting', 'accounting', 'financial analysis', 'financial reporting', 'tally', 'sap', 'crm', 'market research', 'digital marketing', 'sales', 'recruitment',
  'payroll', 'supply chain', 'project management', 'stakeholder management', 'forecasting', 'taxation', 'gst', 'auditing', 'powerpoint',
];

// Soft skills: scored separately with a lower weight.
export const SOFT_TERMS = [
  'communication', 'teamwork', 'leadership', 'problem solving', 'time management', 'critical thinking', 'collaboration', 'adaptability',
  'attention to detail', 'interpersonal', 'decision making', 'creativity', 'empathy', 'multitasking', 'conflict resolution', 'work ethic',
  'self-motivated', 'mentoring', 'public speaking', 'emotional intelligence', 'ownership', 'fast learner',
];

// Very broad words: they still count, but only half, because almost every posting has them.
export const GENERIC_TERMS = new Set(['api', 'testing', 'automation', 'assessment', 'drafting', 'sales', 'excel', 'authentication', 'networking']);

// Words that appear in almost every posting and say nothing about the actual job.
const STOP = new Set((
  'with that this have will from your their they them been were what when where which about into more than also able ' +
  'using use used including etc such other over under across within like need needs make made new our you are the and for ' +
  'not but can all any has had its who how why per via well very just only each both some most much many being would could ' +
  'shall should must may might while there these those here then thus plus ' +
  'work working works team teams role roles job jobs year years experience experienced strong good great excellent ability abilities ' +
  'skills skill knowledge required require requires requirement requirements preferred responsibilities responsibility duties looking ' +
  'candidate candidates join company companies organization organisation opportunity opportunities position positions apply applicant ' +
  'applicants hiring hire salary benefits location office remote hybrid onsite full-time part-time fulltime parttime internship intern ' +
  'interns fresher freshers minimum maximum bonus degree bachelor bachelors master masters graduate graduates qualification qualifications ' +
  'equivalent related relevant field fields understanding familiarity familiar proficiency proficient hands-on expertise expert exposure ' +
  'basic advanced solid deep good-to-have nice-to-have must-have ideal ideally passionate passion motivated eager willing ' +
  'build building builds built help helps helping develop develops developing developed development create creating ' +
  'support supporting maintain maintaining ensure ensuring manage managing deliver delivering provide providing ' +
  'developer developers engineer engineers engineering software application applications app apps solution solutions system systems ' +
  'product products platform platforms project projects technology technologies tool tools environment environments service services ' +
  'feature features code coding program programming business client clients customer customers user users data quality ' +
  'process processes level levels member members stakeholders world industry high scalable modern best practices practice'
).split(/\s+/).filter(Boolean));
export const isStopWord = (w = '') => STOP.has(String(w).toLowerCase().trim());

/* ---------- Aliases: every variant on the left is rewritten to the canonical term on the right ----------
   Applied to BOTH the job description and the CV, so "Mongo DB" in a CV matches "MongoDB" in a JD. */
const ALIASES = {
  'node.js': ['node js', 'nodejs', 'node'],
  react: ['react.js', 'reactjs', 'react js'],
  vue: ['vue.js', 'vuejs', 'vue js'],
  nuxt: ['nuxt.js', 'nuxtjs'],
  express: ['express.js', 'expressjs', 'express js'],
  nestjs: ['nest.js', 'nest js'],
  'next.js': ['next js', 'nextjs'],
  golang: ['go lang', 'go-lang'],
  mongodb: ['mongo db', 'mongo'],
  postgresql: ['postgres', 'postgre sql', 'postgre', 'psql'],
  mysql: ['my sql'],
  'rest api': ['restful api', 'restful', 'rest-api', 'rest apis', 'restful service', 'rest service'],
  'unit testing': ['unit test', 'unit tested'],
  microservices: ['microservice', 'micro services', 'micro service', 'micro-services', 'micro-service'],
  websockets: ['websocket', 'web socket', 'web sockets', 'web-socket', 'web-sockets'],
  'socket.io': ['socketio', 'socket io'],
  'three.js': ['threejs', 'three js'],
  tailwind: ['tailwindcss', 'tailwind css'],
  'material ui': ['material-ui', 'mui'],
  'react query': ['tanstack query', 'react-query'],
  typescript: ['type script'],
  javascript: ['java script', 'es6', 'ecmascript'],
  'ci/cd': ['ci cd', 'cicd', 'ci-cd', 'continuous integration', 'continuous deployment'],
  'github actions': ['github action'],
  kubernetes: ['k8s'],
  gcp: ['google cloud platform', 'google cloud'],
  aws: ['amazon web services'],
  azure: ['microsoft azure'],
  nlp: ['natural language processing'],
  llm: ['llms', 'large language model'],
  'generative ai': ['genai', 'gen ai', 'gen-ai'],
  'scikit-learn': ['sklearn', 'scikit learn'],
  'ui/ux': ['ui ux', 'ux/ui', 'ui-ux', 'ux ui'],
  bash: ['shell scripting', 'bash scripting'],
  oop: ['object oriented programming', 'object-oriented programming', 'oops'],
  'c++': ['cpp'],
  'c#': ['c sharp', 'csharp'],
  '.net': ['dotnet', 'asp.net'],
  'spring boot': ['springboot', 'spring-boot'],
  'power bi': ['powerbi'],
  'unreal engine': ['unreal'],
  'data structures': ['data structure', 'dsa'],
  'electronic health records': ['ehr'],
  'electronic medical records': ['emr'],
  authentication: ['auth', 'login system'],
  // --- soft skills ---
  'problem solving': ['problem-solving', 'solving problems', 'problem solver'],
  teamwork: ['team work', 'team-work', 'team player', 'team-player'],
  'time management': ['time-management', 'manage time'],
  'critical thinking': ['critical-thinking', 'critical thinker'],
  'attention to detail': ['detail oriented', 'detail-oriented', 'eye for detail'],
  'decision making': ['decision-making'],
  collaboration: ['collaborative', 'collaborate', 'collaborated'],
  adaptability: ['adaptable'],
  multitasking: ['multi-tasking', 'multi tasking', 'multitask'],
  'self-motivated': ['self motivated', 'self-starter', 'self starter'],
  'public speaking': ['public-speaking'],
  communication: ['communicator', 'communication skills'],
  'fast learner': ['quick learner', 'learn quickly'],
};

/* ---------- Skill knowledge for "smart" matching ----------
   IMPLIED_BY: having the right side proves the left side ("Express" on a CV proves "Node.js").
   FAMILIES: close cousins get HALF credit ("MySQL" when the job asks for "PostgreSQL"). */
export const IMPLIED_BY = {
  'node.js': ['express', 'nestjs'],
  react: ['next.js', 'redux', 'react query'],
  javascript: ['typescript', 'react', 'vue', 'angular', 'node.js', 'jquery'],
  css: ['tailwind', 'sass', 'bootstrap'],
  html: ['react', 'vue', 'angular'],
  mongodb: ['mongoose'],
  sql: ['mysql', 'postgresql', 'sqlite', 'oracle'],
  git: ['github', 'gitlab'],
  'ci/cd': ['github actions', 'jenkins'],
  'rest api': ['express', 'fastapi', 'spring boot'],
  python: ['django', 'flask', 'fastapi', 'pandas'],
  'machine learning': ['tensorflow', 'pytorch', 'scikit-learn', 'keras'],
  'unit testing': ['jest', 'vitest', 'mocha'],
  testing: ['jest', 'vitest', 'mocha', 'cypress', 'playwright', 'selenium', 'unit testing'],
  api: ['rest api', 'graphql'],
  gcp: ['bigquery', 'looker'],
  'data analytics': ['data analysis', 'bigquery', 'tableau', 'power bi', 'looker'],
  'data analysis': ['data analytics'],
};
export const FAMILIES = [
  ['mysql', 'postgresql', 'sqlite', 'oracle', 'sql', 'bigquery', 'snowflake'],
  ['data analysis', 'data analytics', 'data visualization', 'statistics'],
  ['mongodb', 'firebase', 'dynamodb', 'supabase'],
  ['react', 'vue', 'angular', 'svelte'],
  ['next.js', 'nuxt'],
  ['tailwind', 'bootstrap', 'material ui', 'sass', 'shadcn'],
  ['aws', 'azure', 'gcp'],
  ['vercel', 'netlify', 'heroku'],
  ['docker', 'kubernetes'],
  ['jenkins', 'github actions', 'ci/cd'],
  ['jest', 'vitest', 'mocha', 'cypress', 'playwright', 'selenium'],
  ['django', 'flask', 'fastapi'],
  ['express', 'nestjs'],
  ['redux', 'zustand'],
  ['tensorflow', 'pytorch', 'keras'],
  ['power bi', 'tableau'],
  ['flutter', 'react native'],
  ['kotlin', 'android'],
  ['git', 'github', 'gitlab'],
  ['websockets', 'socket.io', 'webrtc'],
  ['kafka', 'rabbitmq'],
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const B_START = '(?<![a-z0-9+#]|[a-z0-9]\\.)'; // not glued to a word, not right after "xyz."
const B_END = '(?![a-z0-9+#]|\\.[a-z0-9])'; // not glued to a word, not followed by ".js" etc.

const ALIAS_RULES = Object.entries(ALIASES)
  .flatMap(([canon, list]) => list.map((a) => [a, canon]))
  .sort((a, b) => b[0].length - a[0].length)
  .map(([a, canon]) => [new RegExp(`${B_START}${esc(a)}(?:e?s)?${B_END}`, 'g'), canon]);

export const normalize = (t = '') => {
  let s = String(t).toLowerCase().replace(/[\u2010-\u2015]/g, '-').replace(/\s+/g, ' ');
  for (const [re, canon] of ALIAS_RULES) s = s.replace(re, canon);
  return s;
};

const NO_SINGULAR = new Set(['aws', 'css', 'sass', 'redis', 'kubernetes', 'pandas', 'jenkins', 'rounds', 'sales', 'analytics', 'ios', 'contracts', 'github actions']);

function termPattern(term) {
  const last = term.slice(-1);
  if (!/[a-z]/.test(last)) return esc(term);
  if (last === 's' && term.length > 5 && !/(ss|us|is)$/.test(term) && !NO_SINGULAR.has(term)) {
    return `${esc(term.slice(0, -1))}s?`;
  }
  if (last === 's') return esc(term);
  return `${esc(term)}(?:e?s)?`;
}

const patternCache = new Map();
function termRegex(term, flags = 'i') {
  const key = `${flags}|${String(term).toLowerCase()}`;
  let re = patternCache.get(key);
  if (!re) {
    re = new RegExp(`${B_START}${termPattern(String(term).toLowerCase())}${B_END}`, flags);
    patternCache.set(key, re);
  }
  re.lastIndex = 0;
  return re;
}

export function hasTerm(blob, term) {
  if (!blob || !term) return false;
  return termRegex(term).test(blob);
}

export function countTerm(blob, term) {
  if (!blob || !term) return 0;
  return (String(blob).match(termRegex(term, 'gi')) || []).length;
}

/* ---------- No double counting ----------
   Longest terms are matched first and masked out: "React Native" -> react native (not + react). */
const longestFirst = (list) => [...new Set(list)].sort((a, b) => b.length - a.length);
const VOCABS = new Map([[TECH_TERMS, longestFirst(TECH_TERMS)], [SOFT_TERMS, longestFirst(SOFT_TERMS)]]);
const MASK = ' \u0000 ';

export function findTerms(text, vocab = TECH_TERMS) {
  const ordered = VOCABS.get(vocab) || longestFirst(vocab);
  let rest = text;
  const found = [];
  for (const t of ordered) {
    if (!hasTerm(rest, t)) continue;
    found.push(t);
    rest = rest.replace(termRegex(t, 'gi'), MASK);
  }
  return vocab.filter((t) => found.includes(t));
}

const stem = (w) => (w.length > 5 && /[^s]s$/.test(w) ? w.slice(0, -1) : w);

export function extractKeywords(jd) {
  const text = normalize(jd);
  const tech = findTerms(text, TECH_TERMS);
  const soft = findTerms(text, SOFT_TERMS);
  const known = [...tech, ...soft].join(' | ');

  const counts = new Map();
  (text.match(/[a-z][a-z-]{4,}/g) || []).forEach((raw) => {
    const w = raw.replace(/-+$/, '');
    if (w.length < 5 || STOP.has(w) || STOP.has(stem(w)) || known.includes(stem(w))) return;
    const k = stem(w);
    const cur = counts.get(k) || { word: w, n: 0 };
    cur.n += 1;
    if (w.length < cur.word.length) cur.word = w;
    counts.set(k, cur);
  });
  const general = [...counts.values()]
    .filter((c) => c.n >= 2)
    .sort((a, b) => b.n - a.n || a.word.localeCompare(b.word))
    .slice(0, 6)
    .map((c) => c.word);
  return { tech, soft, general };
}

/* ---------- CV text ----------
   Only what is REALLY printed on the CV (same rule as CVDocument.jsx): if an item has bullets,
   its raw fields (problem, built, features ...) are not printed, so they must not score. */
export const shownLines = (x, keys) => (x.bullets?.length ? x.bullets : keys.flatMap((k) => String(x[k] || '').split(/\n+|(?<=[.!?])\s+/))).map((s) => String(s).trim()).filter(Boolean);

export function cvSections(cv = {}) {
  const { basics = {}, career = {}, education = [], skills = {}, projects = [], experience = [], achievements = [], extras = [] } = cv;
  const proj = projects.filter((p) => p.name);
  const exp = experience.filter((x) => x.company || x.position);
  return {
    summary: cv.summary || '',
    title: [career.targetRole, ...exp.map((x) => x.position)].filter(Boolean).join(' \n '),
    skills: [...(skills.technical || []), ...(skills.soft || [])].join(', '),
    education: education.flatMap((e) => [e.degree, e.department, e.school, e.coursework]).filter(Boolean).join(' \n '),
    projectBullets: proj.flatMap((p) => shownLines(p, ['built', 'features'])),
    experienceBullets: exp.flatMap((x) => shownLines(x, ['responsibilities', 'achievements'])),
    projectMeta: proj.flatMap((p) => [p.name, p.tech]).filter(Boolean).join(' \n '),
    experienceMeta: exp.flatMap((x) => [x.position, x.company, x.tech]).filter(Boolean).join(' \n '),
    other: [...achievements.map((a) => a.text), ...extras.flatMap((x) => [x.title, x.org, x.detail])].filter(Boolean).join(' \n '),
    contact: [basics.email, basics.phone, basics.location, basics.linkedin, basics.github, basics.portfolio].filter(Boolean).join(' '),
  };
}

export function visibleCvText(cv) {
  const s = cvSections(cv);
  return normalize([s.summary, s.title, s.skills, s.education, ...s.projectBullets, ...s.experienceBullets, s.projectMeta, s.experienceMeta, s.other].join(' \n '));
}

// Summary + bullets only = places where a skill is "used", not just listed.
export function contextCvText(cv) {
  const s = cvSections(cv);
  return normalize([s.summary, ...s.projectBullets, ...s.experienceBullets].join(' \n '));
}

// Kept for older imports.
export const cvText = visibleCvText;