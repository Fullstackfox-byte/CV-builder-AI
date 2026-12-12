/**
 * AI service abstraction.
 * Every function returns structured JSON (never raw HTML) and a `source` field: "ai" | "local".
 * - AI_PROVIDER=anthropic|openai|openrouter + AI_API_KEY -> uses the LLM
 * - otherwise (or on any LLM failure)          -> falls back to the rule-based engine in localAI.js
 * To plug in another provider, only edit llm.js.
 */
import { askJSON, llmEnabled, recordFailure } from './llm.js';
import * as local from './localAI.js';
import { normalize, hasTerm, isStopWord, SOFT_TERMS } from '../utils/keywords.js';
import { analyzeATS } from './atsEngine.js';
import { findCompanyJob } from './companyLookup.js';

const BASE_RULES =
  'You are a careful career coach and resume writer. Use ONLY facts present in the input - never invent employers, numbers, tools, degrees or achievements. ' +
  'Write concise, achievement-oriented, ATS-friendly text with strong action verbs. Reply with valid JSON only, no markdown.';

const PROF_NOTES = {
  doctor: 'The candidate is a medical professional. Use accurate clinical terminology and the conventions of a medical CV (training, clinical experience, research, procedures). NEVER include patient names or identifiers, and NEVER invent registration numbers, procedure counts, case volumes, publications, specialties or hospitals.',
  nurse: 'The candidate is a nursing professional. Use accurate nursing terminology (patient assessment, care plans, medication administration, infection control). NEVER include patient identifiers, and NEVER invent registration numbers, certifications, ward names, patient numbers or outcomes.',
  lawyer: 'The candidate is a legal professional. Use precise legal terminology (drafting, pleadings, research, advocacy, due diligence). NEVER mention client names or confidential matters, and NEVER invent enrolment numbers, courts, cases, outcomes or publications.',
  teacher: 'The candidate is an educator. Use education terminology (lesson planning, curriculum, assessment, student engagement). NEVER invent institutions, results, publications or student numbers.',
  business: 'The candidate is a business or commerce professional. Use business terminology and mention measurable impact only where the input provides numbers. NEVER invent figures, employers or tools.',
  other: "Adapt the wording to the candidate's own field using only the information provided.",
};
const rulesFor = (cv) => BASE_RULES + (PROF_NOTES[cv?.career?.profession] ? ` ${PROF_NOTES[cv.career.profession]}` : '');

const compact = (cv) => {
  const { basics = {}, interview = [], optimization, ...rest } = cv;
  const { photo, license, ...b } = basics; // eslint-disable-line no-unused-vars -- photo and registration numbers are never sent to the LLM
  return { ...rest, basics: b, interview: interview.filter((i) => i.a) };
};
const arr = (v) => Array.isArray(v) && v.length && v.every((x) => typeof x === 'string' && x.trim());

// source is 'ai' ONLY when the LLM really produced the result; any failure or unusable output is logged.
async function run(name, llm, fallback) {
  if (llmEnabled()) {
    try {
      const out = await llm();
      if (out) return { ...out, source: 'ai' };
      const msg = `${name}: AI reply did not have the expected shape`;
      recordFailure(msg);
      console.warn(`[ai] ${msg}, using local engine`);
    } catch (e) {
      console.warn(`[ai] ${name} failed, using local engine:`, e.message);
    }
  }
  return { ...(await fallback()), source: 'local' };
}

export const generateProfessionalSummary = (cv, { targetRole, keywords } = {}) =>
  run('summary',
    async () => {
      const o = await askJSON(rulesFor(cv), `Write a 3-5 line professional summary tailored to the target role. Return {"summary": string}.\n${JSON.stringify({ targetRole: targetRole || cv.career?.targetRole, emphasizeKeywords: keywords, cv: compact(cv) })}`);
      return typeof o.summary === 'string' && o.summary.trim() ? { summary: o.summary.trim() } : null;
    },
    () => ({ summary: local.localSummary(cv, { targetRole, keywords }) }));

export const generateObjective = (cv) =>
  run('objective',
    async () => {
      const o = await askJSON(rulesFor(cv), `Write a 1-2 sentence career objective for this person. Return {"objective": string}.\n${JSON.stringify(compact(cv))}`);
      return typeof o.objective === 'string' && o.objective.trim() ? { objective: o.objective.trim() } : null;
    },
    () => ({ objective: local.localObjective(cv) }));

const bulletsFor = (type) => (item, cv) =>
  run(`${type}-bullets`,
    async () => {
      const o = await askJSON(rulesFor(cv), `Convert this ${type}'s details (and any interview answers that target it by id) into 2-4 strong resume bullet points. Return {"bullets": string[]}.\n${JSON.stringify({ item, cv: compact(cv) })}`);
      return arr(o.bullets) ? { bullets: o.bullets.slice(0, 4) } : null;
    },
    () => ({ bullets: local.localBullets(item, cv, type) }));
export const generateProjectBullets = bulletsFor('project');
export const generateExperienceBullets = bulletsFor('experience');

export const generateFollowUpQuestions = (cv, history = []) =>
  run('follow-up',
    async () => {
      if (history.filter((h) => h.a || h.skipped).length >= 8) return { question: null, done: true };
      const o = await askJSON(
        rulesFor(cv) + ' You are interviewing the user to collect missing CV details. Ask ONE short question at a time, never repeat covered topics, prefer measurable results, and never ask for personal data about patients or clients.',
        `Return {"question": {"q": string, "target": {"type":"project"|"experience"|"general","id": string|null}} | null, "done": boolean}. Use question:null when enough information has been collected.\n${JSON.stringify({ cv: compact(cv), history: history.map(({ q, a }) => ({ q, a })) })}`
      );
      if (o.done || !o.question?.q) return { question: null, done: true };
      return { question: { key: `ai:${history.length}`, q: o.question.q, target: o.question.target || { type: 'general' } }, done: false };
    },
    () => local.localNextQuestion(cv, history));

export const improveSection = ({ text, action, context }) =>
  run('improve',
    async () => {
      const how = { improve: 'Improve the writing quality', professional: 'Make it more professional', concise: 'Make it concise', verbs: 'Start every line with a strong action verb', ats: 'Optimize for ATS (plain wording, no symbols, relevant keywords)', bullets: 'Turn it into 2-4 resume bullet points' }[action];
      const shape = context?.kind === 'paragraph' ? 'Keep it as a single paragraph.' : 'Return one bullet per line without bullet symbols.';
      const o = await askJSON(BASE_RULES, `${how}. Do not add new facts. ${shape} Return {"text": string}.\n${JSON.stringify({ text, context })}`);
      return typeof o.text === 'string' && o.text.trim() ? { text: o.text.trim() } : null;
    },
    () => ({ text: local.localImprove(text, action, context) }));

// Fewer recognised skills than this -> a match score would be meaningless, so none is shown.
const MIN_KEYWORDS_FOR_SCORE = 3;

// Cleans skills returned by the LLM: short, real skills that are literally in the JD (no hallucinations).
function cleanAISkills(list, jdNorm) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list
    .filter((x) => typeof x === 'string')
    .map((x) => normalize(x).replace(/[^a-z0-9.+#/ -]/g, '').trim())
    .filter((x) => x.length >= 2 && x.length <= 40 && x.split(' ').length <= 4)
    .filter((x) => !SOFT_TERMS.includes(x) && !isStopWord(x))
    .filter((x) => hasTerm(jdNorm, x)))].slice(0, 25);
}

export async function optimizeForJob(cv, targetRole, jobDescription) {
  // 1) One LLM call (if configured): extract custom/niche JD skills + tailored summary and tips.
  let aiOut = null;
  if (llmEnabled()) {
    try {
      aiOut = await askJSON(
        rulesFor(cv),
        'Read the job description and the CV. Return {"requiredSkills": string[], "preferredSkills": string[], "summary": string, "suggestions": string[]}. ' +
        'requiredSkills / preferredSkills: hard skills, tools, technologies or domain skills that are written in the job description (short names, 1-3 words, lowercase, max 20 each, no soft skills, nothing that is not in the text). ' +
        'Put a skill in preferredSkills only if the posting says it is optional, a plus, preferred or nice to have. ' +
        'summary: a tailored 3-5 line professional summary using ONLY facts from the CV. ' +
        'suggestions: 3-5 concrete, CV-specific improvements for this job (never suggest inventing anything).\n' +
        JSON.stringify({ targetRole, jobDescription, cv: compact(cv) })
      );
    } catch (e) {
      console.warn('[ai] optimize failed, using local engine:', e.message);
    }
  }

  // 2) Deterministic, explainable multi-factor ATS score (the LLM never decides the number).
  const jdNorm = normalize(jobDescription);
  const aiSkills = {
    required: cleanAISkills(aiOut?.requiredSkills, jdNorm),
    preferred: cleanAISkills(aiOut?.preferredSkills, jdNorm),
  };
  const result = analyzeATS(cv, targetRole, jobDescription, aiSkills);

  let usedAI = aiSkills.required.length + aiSkills.preferred.length > 0;
  if (typeof aiOut?.summary === 'string' && aiOut.summary.trim()) {
    result.summary = aiOut.summary.trim();
    usedAI = true;
  }
  if (arr(aiOut?.suggestions)) {
    const seen = new Set(result.suggestions.map((s) => s.toLowerCase()));
    const extra = aiOut.suggestions.map((s) => s.trim()).filter((s) => !seen.has(s.toLowerCase())).slice(0, 4);
    result.suggestions = [...result.suggestions.slice(0, 6), ...extra];
    usedAI = true;
  }
  if (aiOut && !usedAI) recordFailure('optimize: AI reply had no usable skills, summary or suggestions');

  // 3) Too few skills in the JD -> no score, but all checks and tips are still shown.
  const enoughKeywords = result.skillCount >= MIN_KEYWORDS_FOR_SCORE;
  if (!enoughKeywords) {
    result.score = null;
    result.grade = null;
    result.suggestions = [
      `Only ${result.skillCount} recognisable skill${result.skillCount === 1 ? '' : 's'} found in this job description, so a match score would be misleading.`,
      'Paste the full posting (requirements and responsibilities sections).',
      ...result.suggestions,
    ];
  }

  return {
    ...result,
    keywordCount: result.skillCount,
    enoughKeywords,
    aiSkills,
    source: usedAI ? 'ai' : 'local',
    note: enoughKeywords
      ? 'High-level ATS estimate: required & preferred skills (with implied/family matching), bullet evidence, role & experience fit, education, soft skills, and impact/format checks.'
      : 'Not enough keywords: this job description has too few recognisable skills to estimate a match score.',
  };
}

export async function matchCompanyForJob(cv, companyName, targetRole, jobId) {
  const lookup = await findCompanyJob({ companyName, targetRole, jobId });
  if (!lookup.found) {
    return {
      found: false,
      companyMatch: lookup,
    };
  }

  const atsResult = await optimizeForJob(cv, lookup.matchedJob.title || targetRole, lookup.fullDescription);
  const { fullDescription, ...companyInfo } = lookup; // eslint-disable-line no-unused-vars
  return {
    found: true,
    ...atsResult,
    companyMatch: companyInfo,
  };
}

export const generateFullCV = (cv) =>
  run('full-cv',
    async () => {
      const o = await askJSON(rulesFor(cv), `Using ALL information including interview answers, produce polished CV content. Return {"summary": string, "projects": [{"id": string, "bullets": string[2-4]}], "experience": [{"id": string, "bullets": string[2-4]}], "skills": {"technical": string[], "soft": string[]}}. Keep the same ids as the input. Omit entries without information.\n${JSON.stringify(compact(cv))}`);
      if (typeof o.summary !== 'string' || !Array.isArray(o.projects) || !Array.isArray(o.experience)) return null;
      return { summary: o.summary.trim(), projects: o.projects.filter((p) => p.id && arr(p.bullets)), experience: o.experience.filter((p) => p.id && arr(p.bullets)), skills: o.skills || {} };
    },
    () => local.localFullCV(cv));
