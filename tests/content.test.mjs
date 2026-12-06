// Checks the generated content against the vendored sources. Run `npm run content` first
// (npm test does this through the CI workflow).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const content = JSON.parse(readFileSync(new URL('../src/generated/content.json', import.meta.url), 'utf8'))
const tanzil = new Map(
  readFileSync(new URL('../vendor/tanzil/quran-uthmani.txt', import.meta.url), 'utf8')
    .split('\n')
    .map((l) => l.match(/^(\d+)\|(\d+)\|(.*)$/))
    .filter(Boolean)
    .map((m) => [`${m[1]}:${m[2]}`, m[3]]),
)

test("every ayah is byte-identical to the Tanzil text", () => {
  for (const p of content.passages) {
    for (const a of p.ayahs) assert.equal(a.ar, tanzil.get(`${p.surah}:${a.n}`), `${p.id} ${p.surah}:${a.n}`)
  }
})

test('passages contain the full ayah range', () => {
  for (const p of content.passages) assert.equal(p.ayahs.length, p.to - p.from + 1, p.id)
})

test('no draft content ships', () => {
  const all = [...content.passages, ...content.duas, ...content.articles]
  for (const x of all) assert.notEqual(x.review.status, 'draft', x.id ?? x.slug)
})

test('every hadith is graded sahih or hasan', () => {
  for (const d of content.duas) assert.match(d.grading.grade, /^(sahih|hasan|hasan-sahih)$/, d.id)
  for (const e of Object.values(content.evidence)) {
    if (e.kind === 'hadith') assert.match(e.grading.grade, /^(sahih|hasan|hasan-sahih)$/, e.id)
  }
})

test('collections and guide only point at shipped items', () => {
  const ids = new Set([...content.passages.map((p) => p.id), ...content.duas.map((d) => d.id)])
  for (const c of content.collections) for (const i of c.items) assert.ok(ids.has(i), `${c.id} -> ${i}`)
  for (const s of content.guide.steps) for (const i of s.items) assert.ok(ids.has(i), `${s.id} -> ${i}`)
})

test('audio sizes are known for every ayah', () => {
  for (const r of content.reciters) {
    for (const p of content.passages) {
      for (const a of p.ayahs) {
        const f = `${String(p.surah).padStart(3, '0')}${String(a.n).padStart(3, '0')}.mp3`
        assert.ok(content.audioManifest[r.id][f] > 0, `${r.id} ${f}`)
      }
    }
  }
})

test('hadith outside al-Bukhari and Muslim cite a classical grading, linked to its source', () => {
  const inSahihayn = (x) => x.sources.some((s) => /^Sahih (al-Bukhari|Muslim)$/.test(s.collection))
  const graded = [...content.duas, ...Object.values(content.evidence).filter((e) => e.kind !== 'scholar')]
  for (const x of graded) {
    for (const o of x.opinions ?? []) assert.match(o.url, /^https:\/\//, `${x.id}: ${o.scholar} needs a link`)
    if (inSahihayn(x)) continue
    assert.ok((x.opinions ?? []).some((o) => o.era === 'classical'), `${x.id} has no classical grading`)
  }
})
