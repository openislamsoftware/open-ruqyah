#!/usr/bin/env node
// Downloads the third-party sources the app is built from and stores them,
// unmodified, under vendor/. Run this only when updating a source; the files
// are committed so builds work offline.
//
//   node scripts/fetch-sources.mjs             refetch everything
//   node scripts/fetch-sources.mjs --missing   only what new passages need: translation of
//                                              surahs not vendored yet, and audio sizes not in
//                                              the manifest. Fails if the translation version
//                                              changed, so all surahs stay on one version.
//
// - Tanzil Uthmani Qur'an text (CC BY 3.0, verbatim copies only)
// - QuranEnc english_rwwad translation, one JSON file per surah used
// - Audio manifest: byte sizes of each per-ayah recording (HEAD requests)

import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const vendor = join(root, 'vendor')

const TANZIL_URL =
  'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true'
const QURANENC_KEY = 'english_rwwad'

async function get(url, init, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, init)
      if (!res.ok) throw new Error(`${res.status} ${url}`)
      return res
    } catch (e) {
      if (i >= tries) throw e
      await new Promise((r) => setTimeout(r, 1000 * i))
    }
  }
}

async function fetchTanzil() {
  const text = await (await get(TANZIL_URL)).text()
  if (!text.includes('Tanzil Quran Text')) throw new Error('Unexpected Tanzil response')
  const lines = text.split('\n').filter((l) => /^\d+\|\d+\|/.test(l))
  if (lines.length !== 6236) throw new Error(`Expected 6236 ayahs, got ${lines.length}`)
  await mkdir(join(vendor, 'tanzil'), { recursive: true })
  await writeFile(join(vendor, 'tanzil', 'quran-uthmani.txt'), text)
  const sha = createHash('sha256').update(text).digest('hex')
  await writeFile(join(vendor, 'tanzil', 'quran-uthmani.txt.sha256'), `${sha}  quran-uthmani.txt\n`)
  console.log(`Tanzil: ${lines.length} ayahs, sha256 ${sha}`)
}

const missingOnly = process.argv.includes('--missing')
const exists = (f) => readFile(f).then(() => true, () => false)

async function fetchQuranEnc(surahs) {
  const dir = join(vendor, 'quranenc', QURANENC_KEY)
  await mkdir(dir, { recursive: true })
  const list = await (await get('https://quranenc.com/api/v1/translations/list/en')).json()
  const meta = list.translations.find((t) => t.key === QURANENC_KEY)
  if (!meta) throw new Error(`QuranEnc translation ${QURANENC_KEY} not found`)
  if (missingOnly) {
    const have = JSON.parse(await readFile(join(dir, 'VERSION.json'), 'utf8'))
    if (have.version !== meta.version) {
      throw new Error(`QuranEnc is now v${meta.version} (vendored v${have.version}); run without --missing to refetch all`)
    }
    const todo = []
    for (const s of surahs) if (!(await exists(join(dir, `${s}.json`)))) todo.push(s)
    for (const s of todo) {
      const data = await (await get(`https://quranenc.com/api/v1/translation/sura/${QURANENC_KEY}/${s}`)).json()
      await writeFile(join(dir, `${s}.json`), JSON.stringify(data, null, 1) + '\n')
    }
    console.log(`QuranEnc ${QURANENC_KEY} v${meta.version}: added surahs ${todo.join(', ') || '(none)'}`)
    return
  }
  for (const s of surahs) {
    const data = await (await get(`https://quranenc.com/api/v1/translation/sura/${QURANENC_KEY}/${s}`)).json()
    await writeFile(join(dir, `${s}.json`), JSON.stringify(data, null, 1) + '\n')
  }
  const version = {
    key: meta.key,
    title: meta.title,
    version: meta.version,
    last_update: meta.last_update,
    source: `https://quranenc.com/en/browse/${QURANENC_KEY}`,
    retrieved: new Date().toISOString().slice(0, 10),
  }
  await writeFile(join(dir, 'VERSION.json'), JSON.stringify(version, null, 2) + '\n')
  console.log(`QuranEnc ${QURANENC_KEY} v${meta.version}: surahs ${surahs.join(', ')}`)
}

async function fetchAudioManifest(passages) {
  const reciters = YAML.parse(await readFile(join(root, 'content', 'reciters.yaml'), 'utf8'))
  const manifestFile = join(vendor, 'audio-manifest.json')
  const manifest = missingOnly ? JSON.parse(await readFile(manifestFile, 'utf8')) : {}
  for (const r of reciters) {
    manifest[r.id] ??= {}
    for (const p of passages) {
      for (let a = p.from; a <= p.to; a++) {
        const file = `${String(p.surah).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`
        if (manifest[r.id][file]) continue
        const res = await get(`${r.baseUrl}${file}`, { method: 'HEAD' })
        manifest[r.id][file] = Number(res.headers.get('content-length') ?? 0)
      }
    }
  }
  await writeFile(join(vendor, 'audio-manifest.json'), JSON.stringify(manifest, null, 1) + '\n')
  console.log('Audio manifest written')
}

const passages = YAML.parse(await readFile(join(root, 'content', 'quran', 'passages.yaml'), 'utf8'))
const surahs = [...new Set(passages.map((p) => p.surah))].sort((a, b) => a - b)
if (!missingOnly) await fetchTanzil()
await fetchQuranEnc(surahs)
await fetchAudioManifest(passages)
