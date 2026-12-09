import data from '../generated/content.json'

export type ReviewStatus = 'draft' | 'source-checked' | 'scholar-reviewed'
export interface Review { status: ReviewStatus; by?: string[]; date?: string; notes?: string }
export interface Source { collection: string; number: string; url?: string; note?: string }
export interface Opinion {
  scholar: string; died?: string; era: 'classical' | 'contemporary'; says: string; quote?: string
  work: string; ref: string; url: string
}
export interface Grading { grade: 'sahih' | 'hasan' | 'hasan-sahih'; by: string }

export interface Ayah { n: number; ar: string; split: number; en: string; notes: string }
export interface Passage {
  id: string; title: string; surah: number; from: number; to: number
  basis: 'textual' | 'general'; summary: string; evidence: string[]; review: Review; ayahs: Ayah[]
}
export interface DuaPart { arabic: string; transliteration?: string; translation: string; repeat?: number | null }
export interface Dua {
  id: string; title: string; arabic?: string; parts?: DuaPart[]; transliteration?: string; translation: string
  context: string; instructions?: string; repeat?: number | null
  sources: Source[]; grading: Grading; review: Review; notes?: string; opinions?: Opinion[]
}
export interface Evidence {
  id: string; title: string; kind?: 'hadith' | 'scholar'; arabic?: string; summary: string
  sources: Source[]; grading?: Grading; opinions?: Opinion[]
}
export interface Collection { id: string; title: string; description?: string; items: string[] }
export interface GuideStep { id: string; title: string; html: string; items: string[]; repeat?: string; evidence?: string[] }
export interface Article { slug: string; title: string; summary: string; order: number; review: Review; evidence: string[]; html: string }
export interface Book { title: string; title_ar?: string; author: string; died?: string; translator?: string; language: string; url: string; format?: string; covers: string; note?: string }
export interface BookSection { id: string; title: string; note?: string; books: Book[] }
export interface FaqItem { id: string; question: string; html: string; evidence: string[] }
export interface Reciter { id: string; name: string; baseUrl: string; bitrate: string; source: string }
export interface Reviewer { id: string; name: string; credentials?: string; link?: string }

interface Content {
  meta: {
    tanzil: { name: string; url: string; license: string; sha256: string }
    translation: { key: string; title: string; version: string; source: string; retrieved: string }
  }
  passages: Passage[]
  duas: Dua[]
  evidence: Record<string, Evidence>
  collections: Collection[]
  guide: { title: string; intro: string; review: Review; steps: GuideStep[] }
  programme: { title: string; summary: string; intro: string; review: Review; steps: GuideStep[] }
  books: { title: string; intro: string; review: Review; sections: BookSection[] }
  articles: Article[]
  faq: { title: string; intro: string; review: Review; questions: FaqItem[] }
  reciters: Reciter[]
  audioManifest: Record<string, Record<string, number>>
  reviewers: Reviewer[]
}

export const content = data as unknown as Content

const passageById = new Map(content.passages.map((p) => [p.id, p]))
const duaById = new Map(content.duas.map((d) => [d.id, d]))

export const getPassage = (id: string) => passageById.get(id)
export const getDua = (id: string) => duaById.get(id)
export const getItem = (id: string): { kind: 'quran'; item: Passage } | { kind: 'dua'; item: Dua } | undefined => {
  const p = passageById.get(id)
  if (p) return { kind: 'quran', item: p }
  const d = duaById.get(id)
  if (d) return { kind: 'dua', item: d }
  return undefined
}
export const itemHref = (id: string) => (passageById.has(id) ? `#/quran/${id}` : `#/dua/${id}`)
export const reviewerName = (id: string) => content.reviewers.find((r) => r.id === id)?.name ?? id

export const passageRef = (p: Passage) => (p.from === p.to ? `${p.surah}:${p.from}` : `${p.surah}:${p.from}-${p.to}`)
export const sourceLabel = (s: Source) => `${s.collection} ${s.number}`
export const gradeLabel = (g: Grading) =>
  ({ sahih: 'Sahih', hasan: 'Hasan', 'hasan-sahih': 'Hasan Sahih' })[g.grade]

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const arabicNumber = (n: number) => String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)])

/** Every page that can receive a content suggestion, as [page id, label]. */
export function allPages(): [string, string][] {
  return [
    ['home', 'Home / collections list'],
    ...content.collections.map((c): [string, string] => [`c/${c.id}`, `Collection: ${c.title}`]),
    ...content.passages.map((p): [string, string] => [`quran/${p.id}`, `Qur'an: ${p.title}`]),
    ...content.duas.map((d): [string, string] => [`dua/${d.id}`, `Supplication: ${d.title}`]),
    ['guide', 'Guide: overview'],
    ...content.guide.steps.map((s, i): [string, string] => [`guide/${s.id}`, `Guide step ${i + 1}: ${s.title}`]),
    ['learn', 'Learn: list of lessons'],
    ...content.articles.map((a): [string, string] => [`learn/${a.slug}`, `Lesson: ${a.title}`]),
    ['faq', 'Common questions: overview or a new question'],
    ...content.faq.questions.map((q): [string, string] => [`faq/${q.id}`, `Question: ${q.question}`]),
    ['programme', '45-day programme: overview'],
    ...content.programme.steps.map((s, i): [string, string] => [`programme/${s.id}`, `Programme part ${i + 1}: ${s.title}`]),
    ['books', 'Books to learn from'],
    ['about', 'About, sources and licences'],
    ['new', 'Something new (not on any page yet)'],
  ]
}
