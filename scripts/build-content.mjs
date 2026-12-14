#!/usr/bin/env node
// Validates everything under content/ and emits src/generated/content.json,
// the only data file the app imports. Runs before `dev` and `build`.
//
//   node scripts/build-content.mjs           build (drafts excluded)
//   node scripts/build-content.mjs --check   validate only, write nothing
//
// Any validation error fails the process, so CI blocks bad content.

import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'
import YAML from 'yaml'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const content = join(root, 'content')
const vendor = join(root, 'vendor')
const checkOnly = process.argv.includes('--check')

const errors = []
const fail = (where, msg) => errors.push(`${where}: ${msg}`)

const REVIEW = ['draft', 'source-checked', 'scholar-reviewed']
const AUTHENTIC = ['sahih', 'hasan', 'hasan-sahih']
// Weak, fabricated and unsourced items may ship only because the app labels them clearly
// (see `caution` in src/lib/content.ts).
const GRADES = [...AUTHENTIC, 'daif', 'daif-jiddan', 'mawdu', 'unknown']
const ROLES = ['companion', 'successor', 'other']
const BASIS = ['textual', 'general', 'quran']
const BASMALAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ '

// Phrases that suggest diagnosing people. A tripwire for reviewers, not a filter.
const DIAGNOSTIC_PHRASES = [
  'signs of possession', 'symptoms of possession', 'signs of sihr', 'symptoms of sihr',
  'signs of evil eye', 'symptoms of evil eye', 'you are possessed', 'you have sihr',
  'you have the evil eye', 'stop taking your medication', 'stop your medication',
  'guaranteed cure', 'guaranteed to cure',
]

const readYaml = async (...p) => YAML.parse(await readFile(join(content, ...p), 'utf8'))
const req = (obj, key, where) => {
  if (obj[key] === undefined || obj[key] === null || obj[key] === '') fail(where, `missing "${key}"`)
  return obj[key]
}

function checkReview(review, where, reviewers) {
  if (!review || !REVIEW.includes(review.status)) {
    fail(where, `review.status must be one of ${REVIEW.join(', ')}`)
    return
  }
  if (review.status === 'scholar-reviewed') {
    if (!Array.isArray(review.by) || review.by.length === 0) fail(where, 'scholar-reviewed needs review.by')
    for (const id of review.by ?? []) if (!reviewers.has(id)) fail(where, `unknown reviewer "${id}"`)
    if (!review.date) fail(where, 'scholar-reviewed needs review.date')
  }
}

function checkSources(sources, where) {
  if (!Array.isArray(sources) || sources.length === 0) return fail(where, 'needs at least one source')
  for (const s of sources) {
    if (!s.collection || !s.number) fail(where, 'each source needs collection and number')
  }
}

function checkGrading(g, where) {
  if (!g) return fail(where, 'missing grading')
  if (!GRADES.includes(g.grade)) fail(where, `grading.grade must be one of ${GRADES.join(', ')}`)
  if (!g.by) fail(where, 'grading.by must name the collection or scholar')
}

function checkSaidBy(x, where) {
  if (x.said_by == null) return
  if (!x.said_by.name || !ROLES.includes(x.said_by.role)) fail(where, `said_by needs name and role (${ROLES.join(', ')})`)
}

const ERAS = ['classical', 'contemporary']
function checkOpinions(ops, where) {
  if (ops == null) return
  if (!Array.isArray(ops)) return fail(where, 'opinions must be a list')
  ops.forEach((o, i) => {
    const w = `${where} opinions[${i}]`
    for (const k of ['scholar', 'era', 'says', 'work', 'ref', 'url']) req(o, k, w)
    if (o.era && !ERAS.includes(o.era)) fail(w, `era must be ${ERAS.join(' or ')}`)
    if (o.url && !/^https:\/\//.test(o.url)) fail(w, 'url must start with https://')
  })
}

function lintText(text, where) {
  const lower = String(text ?? '').toLowerCase()
  for (const p of DIAGNOSTIC_PHRASES) if (lower.includes(p)) fail(where, `contains diagnostic phrase "${p}"`)
}

// ---------- Qur'an sources ----------
const tanzilRaw = await readFile(join(vendor, 'tanzil', 'quran-uthmani.txt'), 'utf8')
const expectedSha = (await readFile(join(vendor, 'tanzil', 'quran-uthmani.txt.sha256'), 'utf8')).split(/\s+/)[0]
const actualSha = createHash('sha256').update(tanzilRaw).digest('hex')
if (actualSha !== expectedSha) fail('vendor/tanzil', `checksum mismatch (expected ${expectedSha}, got ${actualSha})`)
const quran = new Map()
for (const line of tanzilRaw.split('\n')) {
  const m = line.match(/^(\d+)\|(\d+)\|(.*)$/)
  if (m) quran.set(`${m[1]}:${m[2]}`, m[3])
}
const translationMeta = JSON.parse(await readFile(join(vendor, 'quranenc', 'english_rwwad', 'VERSION.json'), 'utf8'))
const translation = new Map()
async function loadSurahTranslation(s) {
  if (translation.has(s)) return translation.get(s)
  const file = join(vendor, 'quranenc', 'english_rwwad', `${s}.json`)
  const data = JSON.parse(await readFile(file, 'utf8'))
  const map = new Map(data.result.map((r) => [Number(r.aya), r]))
  translation.set(s, map)
  return map
}

// ---------- reviewers, evidence ----------
const reviewersList = (await readYaml('reviewers.yaml')) ?? []
const reviewers = new Set(reviewersList.map((r) => r.id))

const evidenceList = await readYaml('evidence.yaml')
const evidence = {}
for (const e of evidenceList) {
  const where = `evidence/${e.id}`
  req(e, 'id', where); req(e, 'title', where); req(e, 'summary', where)
  checkSources(e.sources, where)
  if (e.kind !== 'scholar') checkGrading(e.grading, where)
  checkSaidBy(e, where)
  checkOpinions(e.opinions, where)
  if (evidence[e.id]) fail(where, 'duplicate id')
  evidence[e.id] = e
}

// ---------- passages ----------
const ids = new Map() // id -> kind
const passagesIn = await readYaml('quran', 'passages.yaml')
const passages = []
for (const p of passagesIn) {
  const where = `quran/${p.id}`
  for (const k of ['id', 'title', 'surah', 'from', 'to', 'basis', 'summary']) req(p, k, where)
  if (ids.has(p.id)) fail(where, 'duplicate id')
  ids.set(p.id, 'quran')
  if (!BASIS.includes(p.basis)) fail(where, `basis must be ${BASIS.join(' or ')}`)
  // basis "quran": the verse is shown for what it says (a supplication or a reminder in the
  // Qur'an itself), with no claim that it is a named ruqyah, so outside evidence is optional.
  if (p.basis !== 'quran' && (!Array.isArray(p.evidence) || p.evidence.length === 0)) fail(where, 'needs evidence (a hadith or scholar citation)')
  p.evidence = p.evidence ?? []
  for (const ev of p.evidence) if (!evidence[ev.ref]) fail(where, `unknown evidence "${ev.ref}"`)
  checkReview(p.review, where, reviewers)
  lintText(p.summary, where)
  if (p.review?.status === 'draft') continue
  const tr = await loadSurahTranslation(p.surah)
  const ayahs = []
  for (let a = p.from; a <= p.to; a++) {
    const ar = quran.get(`${p.surah}:${a}`)
    const en = tr.get(a)
    if (!ar) { fail(where, `ayah ${p.surah}:${a} not in Tanzil text`); continue }
    if (!en) { fail(where, `ayah ${p.surah}:${a} missing from translation`); continue }
    // Tanzil prefixes the basmalah to ayah 1 of every surah except 1 and 9.
    // We keep the text verbatim and only mark where to split it for display.
    const basmalahPrefix = a === 1 && p.surah !== 1 && p.surah !== 9 && ar.startsWith(BASMALAH)
    ayahs.push({
      n: a,
      ar,
      split: basmalahPrefix ? BASMALAH.length : 0,
      en: en.translation,
      notes: en.footnotes || '',
    })
  }
  passages.push({ ...p, evidence: p.evidence.map((e) => e.ref), ayahs })
}

// ---------- duas ----------
const duaFiles = (await readdir(join(content, 'duas'))).filter((f) => f.endsWith('.yaml')).sort()
const duas = []
for (const f of duaFiles) {
  const d = await readYaml('duas', f)
  const where = `duas/${f}`
  for (const k of ['id', 'title', 'translation', 'context']) req(d, k, where)
  if (Array.isArray(d.parts)) {
    d.parts.forEach((part, i) => {
      for (const k of ['arabic', 'translation']) req(part, k, `${where} parts[${i}]`)
      if (part.repeat != null && !(Number.isInteger(part.repeat) && part.repeat > 0)) fail(where, `parts[${i}].repeat must be a positive integer`)
    })
  } else req(d, 'arabic', where)
  if (d.repeat != null && !(Number.isInteger(d.repeat) && d.repeat > 0)) fail(where, 'repeat must be a positive integer')
  if (`${d.id}.yaml` !== f) fail(where, `file name must be ${d.id}.yaml`)
  if (ids.has(d.id)) fail(where, 'duplicate id')
  ids.set(d.id, 'dua')
  checkSources(d.sources, where)
  checkGrading(d.grading, where)
  checkSaidBy(d, where)
  checkOpinions(d.opinions, where)
  checkReview(d.review, where, reviewers)
  lintText(`${d.translation} ${d.context} ${d.instructions ?? ''}`, where)
  if (d.review?.status !== 'draft') duas.push(d)
}

const included = new Set([...passages.map((p) => p.id), ...duas.map((d) => d.id)])

// ---------- collections ----------
const collections = await readYaml('collections.yaml')
const GROUPS = ['ruqyah', 'duas']
const collectionIds = new Set()
for (const c of collections) {
  const where = `collections/${c.id}`
  req(c, 'id', where); req(c, 'title', where)
  if (collectionIds.has(c.id)) fail(where, 'duplicate id')
  collectionIds.add(c.id)
  c.group = c.group ?? 'ruqyah'
  if (!GROUPS.includes(c.group)) fail(where, `group must be ${GROUPS.join(' or ')}`)
  // A collection lists `items`, or `sections` (each with a title and its own items).
  if (c.sections && c.items) fail(where, 'use items or sections, not both')
  const check = (items, w) => {
    for (const item of items ?? []) if (!ids.has(item)) fail(w, `unknown item "${item}"`)
    return (items ?? []).filter((i) => included.has(i))
  }
  if (c.sections) {
    c.sections.forEach((s, i) => {
      req(s, 'title', `${where} sections[${i}]`)
      s.items = check(s.items, `${where}/${s.title}`)
    })
    c.sections = c.sections.filter((s) => s.items.length)
    c.items = c.sections.flatMap((s) => s.items)
  } else c.items = check(c.items, where)
}

// ---------- guide ----------
const guide = await readYaml('guide.yaml')
const stepIds = new Set()
for (const s of guide.steps) {
  const where = `guide/${s.id}`
  req(s, 'id', where); req(s, 'title', where); req(s, 'body', where)
  if (stepIds.has(s.id)) fail(where, 'duplicate step id')
  stepIds.add(s.id)
  for (const item of s.items ?? []) if (!ids.has(item)) fail(where, `unknown item "${item}"`)
  if (!/^[a-z0-9-]+$/.test(s.id)) fail(where, 'step id must be lowercase letters, digits and dashes')
  s.items = (s.items ?? []).filter((i) => included.has(i))
  lintText(s.body, where)
  s.html = marked.parse(s.body)
  delete s.body
}
checkReview(guide.review, 'guide', reviewers)

// ---------- 45-day programme (same shape as the guide, plus sources per part) ----------
const programme = await readYaml('programme.yaml')
for (const k of ['title', 'summary', 'intro']) req(programme, k, 'programme')
checkReview(programme.review, 'programme', reviewers)
const partIds = new Set()
for (const s of programme.steps) {
  const where = `programme/${s.id}`
  req(s, 'id', where); req(s, 'title', where); req(s, 'body', where)
  if (partIds.has(s.id)) fail(where, 'duplicate part id')
  partIds.add(s.id)
  if (!/^[a-z0-9-]+$/.test(s.id)) fail(where, 'part id must be lowercase letters, digits and dashes')
  for (const item of s.items ?? []) if (!ids.has(item)) fail(where, `unknown item "${item}"`)
  for (const ev of s.evidence ?? []) if (!evidence[ev]) fail(where, `unknown evidence "${ev}"`)
  s.items = (s.items ?? []).filter((i) => included.has(i))
  s.evidence = s.evidence ?? []
  lintText(s.body, where)
  s.html = marked.parse(s.body)
  delete s.body
}

// ---------- books to learn from ----------
const books = await readYaml('books.yaml')
for (const k of ['title', 'intro']) req(books, k, 'books')
checkReview(books.review, 'books', reviewers)
for (const sec of books.sections ?? []) {
  const where = `books/${sec.id}`
  req(sec, 'id', where); req(sec, 'title', where)
  if (!Array.isArray(sec.books) || !sec.books.length) fail(where, 'needs at least one book')
  for (const b of sec.books ?? []) {
    for (const k of ['title', 'author', 'language', 'url', 'covers']) req(b, k, `${where}/${b.title}`)
    if (!/^https:\/\//.test(b.url ?? '')) fail(`${where}/${b.title}`, 'url must be https')
  }
}

// ---------- library ----------
const articleFiles = (await readdir(join(content, 'library'))).filter((f) => f.endsWith('.md')).sort()
const articles = []
for (const f of articleFiles) {
  const raw = await readFile(join(content, 'library', f), 'utf8')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const where = `library/${f}`
  if (!m) { fail(where, 'missing YAML front matter'); continue }
  const fm = YAML.parse(m[1])
  for (const k of ['slug', 'title', 'summary', 'order']) req(fm, k, where)
  if (`${fm.slug}.md` !== f) fail(where, `file name must be ${fm.slug}.md`)
  checkReview(fm.review, where, reviewers)
  for (const ev of fm.evidence ?? []) if (!evidence[ev]) fail(where, `unknown evidence "${ev}"`)
  lintText(m[2], where)
  if (fm.review?.status === 'draft') continue
  articles.push({ ...fm, evidence: fm.evidence ?? [], html: marked.parse(m[2]) })
}
articles.sort((a, b) => a.order - b.order)

// ---------- common questions ----------
const faq = await readYaml('faq.yaml')
req(faq, 'title', 'faq'); req(faq, 'intro', 'faq')
checkReview(faq.review, 'faq', reviewers)
const faqIds = new Set()
const linkOk = (href) => {
  if (!href.startsWith('#/')) return /^https:\/\//.test(href)
  const [section, id] = href.slice(2).split('/')
  if (section === '' || (section === 'guide' && !id) || section === 'ask') return true
  if (section === 'guide') return stepIds.has(id)
  if (section === 'learn') return !id || articleFiles.includes(`${id}.md`)
  if (section === 'dua' || section === 'quran') return ids.has(id)
  if (section === 'programme') return !id || partIds.has(id)
  if (section === 'books' || section === 'duas') return true
  if (section === 'c') return collectionIds.has(id)
  if (section === 'faq') return !id || faq.questions.some((q) => q.id === id)
  return false
}
for (const q of faq.questions ?? []) {
  const where = `faq/${q.id}`
  req(q, 'id', where); req(q, 'question', where); req(q, 'answer', where)
  if (!/^[a-z0-9-]+$/.test(q.id ?? '')) fail(where, 'id must be lowercase letters, digits and dashes')
  if (faqIds.has(q.id)) fail(where, 'duplicate id')
  faqIds.add(q.id)
  if (!Array.isArray(q.evidence) || q.evidence.length === 0) fail(where, 'needs evidence (ids from evidence.yaml)')
  for (const ev of q.evidence ?? []) if (!evidence[ev]) fail(where, `unknown evidence "${ev}"`)
  for (const [, href] of (q.answer ?? '').matchAll(/\]\(([^)]+)\)/g)) if (!linkOk(href)) fail(where, `broken link "${href}"`)
  lintText(q.answer ?? '', where)
  q.html = marked.parse(q.answer ?? '')
  delete q.answer
}

// ---------- audio ----------
const reciters = await readYaml('reciters.yaml')
const audioManifest = JSON.parse(await readFile(join(vendor, 'audio-manifest.json'), 'utf8'))
for (const r of reciters) {
  for (const p of passages) {
    for (const a of p.ayahs) {
      const file = `${String(p.surah).padStart(3, '0')}${String(a.n).padStart(3, '0')}.mp3`
      if (!audioManifest[r.id]?.[file]) fail(`reciters/${r.id}`, `no size for ${file}; run scripts/fetch-sources.mjs`)
    }
  }
}

if (errors.length) {
  console.error(`Content validation failed with ${errors.length} error(s):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

const out = {
  meta: {
    tanzil: { name: 'Tanzil Quran Text (Uthmani, Version 1.1)', url: 'https://tanzil.net', license: 'CC BY 3.0', sha256: actualSha },
    translation: translationMeta,
  },
  passages,
  duas,
  evidence,
  collections,
  guide,
  programme,
  books,
  articles,
  faq,
  reciters,
  audioManifest,
  reviewers: reviewersList,
}

if (checkOnly) {
  console.log(`Content OK: ${passages.length} passages, ${duas.length} duas, ${articles.length} articles, ${guide.steps.length} guide steps`)
} else {
  await mkdir(join(root, 'src', 'generated'), { recursive: true })
  await writeFile(join(root, 'src', 'generated', 'content.json'), JSON.stringify(out))
  console.log(`Built content.json: ${passages.length} passages, ${duas.length} duas, ${articles.length} articles, ${guide.steps.length} guide steps`)
}
