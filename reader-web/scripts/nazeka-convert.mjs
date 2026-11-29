#!/usr/bin/env node
/**
 * Nazeka Natsukareta Rashii conversion pipeline.
 *
 * The source body is parsed deterministically so no prose can be lost; the only
 * editorial input is a per-chapter speaker map used for dialogue blocks.
 *
 *   node scripts/nazeka-convert.mjs prepare
 *   node scripts/nazeka-convert.mjs build --attribution <dir>
 *   node scripts/nazeka-convert.mjs verify
 *
 * Work files (packets, speaker maps) live outside the repository:
 *   <os.tmpdir()>/opencode/nazeka-work
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SCRIPT_DIR = import.meta.dirname;
const ROOT = path.resolve(SCRIPT_DIR, '../..');
const NOVEL_ID = 'nazeka-natsukareta-rashii';
const SOURCE_DIR = path.join(ROOT, 'novels_source', NOVEL_ID);
const WEB_DIR = path.join(ROOT, 'reader-web/src/data/novels', NOVEL_ID);
const MOBILE_DIR = path.join(ROOT, 'reader-mobile/src/data/novels', NOVEL_ID);
const WORK_DIR = process.env.NAZEKA_WORK || path.join(os.tmpdir(), 'opencode', 'nazeka-work');
const DIALOGUE_STARTERS = new Set(['"', '“', '「', '『']);
const DIVIDER_RE = /^[\s\-–—◆❖*•=~_]{3,}$/;
const IMAGE_RE = /^!\[([^\]]*)\]\(([^)]+)\)$/;

const novels = JSON.parse(fs.readFileSync(path.join(ROOT, 'reader-web/src/data/novels.json'), 'utf8'));
const novel = novels.find((n) => n.id === NOVEL_ID);
if (!novel) throw new Error(`Novel ${NOVEL_ID} not found in novels.json`);

function readRoster() {
  return JSON.parse(fs.readFileSync(path.join(WEB_DIR, 'characters.json'), 'utf8'));
}

function chapterId(chapterNo) {
  const raw = String(chapterNo);
  const [int, dec] = raw.split('.');
  const padded = int.padStart(2, '0');
  return `ch-${padded}${dec !== undefined ? `-${dec}` : ''}`;
}

function cleanTitle(entry) {
  return `Ch.${entry.chapterNo} — ${String(entry.chapterName).replace(/\s+/g, ' ').trim()}`;
}

function stripBlockquote(text) {
  return text.replace(/^>\s*/, '');
}

function bodyParagraphs(raw) {
  const lines = raw.split(/\r?\n/);
  let start = lines.findIndex((line) => /^Source:\s/.test(line.trim()));
  if (start < 0) start = lines.findIndex((line) => /^Published:\s/.test(line.trim()));
  if (start < 0) start = 0;
  const body = lines.slice(start + 1).join('\n');
  return body
    .split(/\n\s*\n/)
    .map((p) => stripBlockquote(p).trim())
    .filter(Boolean);
}

function classify(paragraph) {
  if (IMAGE_RE.test(paragraph)) return 'illustration';
  if (DIVIDER_RE.test(paragraph)) return 'scene_break';
  return DIALOGUE_STARTERS.has([...paragraph][0]) ? 'dialogue' : 'narration';
}

function quoteFamily(text) {
  const first = [...text][0];
  if (first === '"') return 'ascii';
  if (first === '“') return 'curly';
  if (first === '「') return 'jp';
  if (first === '『') return 'jp2';
  return null;
}

function quoteBalance(family, text) {
  if (family === 'ascii') return (text.match(/"/g) || []).length % 2;
  if (family === 'curly') return (text.match(/“/g) || []).length - (text.match(/”/g) || []).length;
  if (family === 'jp') return (text.match(/「/g) || []).length - (text.match(/」/g) || []).length;
  if (family === 'jp2') return (text.match(/『/g) || []).length - (text.match(/』/g) || []).length;
  return 0;
}

/**
 * A handful of source paragraphs split one speech across a blank line with an
 * unbalanced quote. Keep those continuation paragraphs typed as dialogue so
 * the speaker card does not turn into narration mid-sentence.
 */
function classifyParagraphs(paragraphs) {
  let pending = null;
  return paragraphs.map((text) => {
    const base = classify(text);
    if (base === 'scene_break' || base === 'illustration') {
      pending = null;
      return { text, kind: base };
    }
    if (pending) {
      const last = [...text.trim()].pop();
      const closes = pending.family === 'ascii' ? last === '"' : pending.family === 'curly' ? last === '”' : pending.family === 'jp' ? last === '」' : last === '』';
      if (closes) {
        pending = null;
        return { text, kind: 'dialogue' };
      }
      // The opening quote was never closed in the source. Keep this paragraph
      // as normal text instead of swallowing the rest of the scene.
      pending = null;
    }
    if (base === 'dialogue') {
      const family = quoteFamily(text);
      const balance = family ? quoteBalance(family, text) : 0;
      if (balance > 0) pending = { family, balance };
    }
    return { text, kind: base };
  });
}

function parseChapter(entry) {
  const sourcePath = path.join(SOURCE_DIR, entry.file);
  if (!fs.existsSync(sourcePath)) throw new Error(`Missing source file: ${entry.file}`);
  const raw = fs.readFileSync(sourcePath, 'utf8');
  const paragraphs = classifyParagraphs(bodyParagraphs(raw));
  const blocks = [];
  let dialogueCount = 0;
  let index = 0;
  for (const paragraph of paragraphs) {
    const kind = paragraph.kind;
    const id = `b-${++index}`;
    if (kind === 'illustration') {
      const match = paragraph.text.match(IMAGE_RE);
      const src = match[2].split('/').pop();
      blocks.push({ id, type: 'illustration', src, ...(match[1] ? { caption: match[1] } : {}) });
      continue;
    }
    if (kind === 'scene_break') {
      blocks.push({ id, type: 'scene_break', symbol: '◆ ◆ ◆' });
      continue;
    }
    if (kind === 'dialogue') {
      blocks.push({ id, type: 'dialogue', dialogueIndex: dialogueCount++, text: paragraph.text });
      continue;
    }
    blocks.push({ id, type: 'narration', text: paragraph.text });
  }
  return {
    entry,
    id: chapterId(entry.chapterNo),
    chapterNumber: Number(entry.chapterNo),
    title: cleanTitle(entry),
    paragraphs,
    blocks,
    dialogueCount,
    sourceFile: entry.file,
  };
}

function loadChapters() {
  const source = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, '_source.json'), 'utf8'));
  return source.chapters
    .slice()
    .sort((a, b) => Number(a.chapterNo) - Number(b.chapterNo))
    .map(parseChapter);
}

function packetFor(chapter, roster) {
  const povHint = /ฝั่งของยูซุ/.test(chapter.title) && /ฝั่งของเมย์/.test(chapter.title)
    ? 'mixed: first Yuzu, then Mei'
    : /มุมมองของ\s*เมย์/.test(chapter.title)
      ? 'nazeka-mei'
      : /มุมมองของ\s*ยูซุ/.test(chapter.title)
        ? 'nazeka-yuzu'
        : /บุคคลที่สาม|บุคคลที่ 3/.test(chapter.title)
          ? 'third-person'
          : 'nazeka-eita';
  return {
    chapterId: chapter.id,
    chapterNumber: chapter.chapterNumber,
    title: chapter.title,
    sourceFile: chapter.sourceFile,
    povHint,
    instructions:
      'Assign exactly one roster character id to every object with type "dialogue", in order. ' +
      'povHint names the usual first-person narrator for this chapter, but confirm it from the text: in a Mei POV chapter "ฉัน" is Mei, in a Yuzu POV chapter "ฉัน" is Yuzu, and a third-person chapter uses the names in the narration. ' +
      'Use the surrounding narration and the character aliases/roles as evidence. ' +
      'Do not use an id that is not in `characters`. If a voice is genuinely unidentified background/unnamed, use the generic roster entry.',
    characters: roster.map(({ id, name, role, aliases }) => ({ id, name, role, aliases })),
    paragraphs: chapter.blocks.map((block) => {
      if (block.type === 'dialogue') {
        return { blockId: block.id, type: 'dialogue', dialogueIndex: block.dialogueIndex, text: block.text };
      }
      if (block.type === 'narration') return { blockId: block.id, type: 'narration', text: block.text };
      if (block.type === 'scene_break') return { blockId: block.id, type: 'scene_break' };
      return { blockId: block.id, type: 'illustration', src: block.src };
    }),
    dialogueCount: chapter.dialogueCount,
  };
}

function prepare() {
  const roster = readRoster();
  const chapters = loadChapters();
  const packetDir = path.join(WORK_DIR, 'packets');
  fs.rmSync(packetDir, { recursive: true, force: true });
  fs.mkdirSync(packetDir, { recursive: true });
  const manifest = [];
  for (const chapter of chapters) {
    const packet = packetFor(chapter, roster);
    fs.writeFileSync(path.join(packetDir, `${chapter.id}.json`), JSON.stringify(packet, null, 2) + '\n', 'utf8');
    manifest.push({
      chapterId: chapter.id,
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
      sourceFile: chapter.sourceFile,
      dialogueCount: chapter.dialogueCount,
    });
  }
  fs.writeFileSync(path.join(WORK_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Prepared ${chapters.length} chapters (${manifest.reduce((n, c) => n + c.dialogueCount, 0)} dialogue lines).`);
  console.log(`Packets: ${packetDir}`);
  for (const chapter of chapters) {
    console.log(`${chapter.id}\t${chapter.dialogueCount}\t${chapter.title}`);
  }
}

function readAttributions(dir) {
  const map = new Map();
  if (!fs.existsSync(dir)) throw new Error(`Attribution directory not found: ${dir}`);
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;
    const value = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
    if (Array.isArray(value)) continue;
    for (const [key, speakers] of Object.entries(value)) {
      if (key === 'speakers' && Array.isArray(speakers)) continue;
      if (Array.isArray(speakers)) map.set(key, speakers);
      else if (speakers && Array.isArray(speakers.speakers)) map.set(key, speakers.speakers);
    }
  }
  return map;
}

function normalizeForCompare(text) {
  return text.replace(/\s+/g, '');
}

function build(attributionDir, dryRun = false) {
  const roster = readRoster();
  const byId = new Map(roster.map((c) => [c.id, c]));
  const chapters = loadChapters();
  const attributions = readAttributions(attributionDir);
  const missing = chapters.filter((c) => c.dialogueCount > 0 && !attributions.has(c.id));
  if (missing.length) {
    console.error(`Missing speaker maps for: ${missing.map((c) => c.id).join(', ')}`);
    process.exit(1);
  }

  fs.mkdirSync(path.join(WEB_DIR, 'chapters'), { recursive: true });
  fs.mkdirSync(path.join(MOBILE_DIR, 'chapters'), { recursive: true });

  const output = [];
  for (const chapter of chapters) {
    const speakers = attributions.get(chapter.id) || [];
    if (speakers.length !== chapter.dialogueCount) {
      throw new Error(
        `${chapter.id}: expected ${chapter.dialogueCount} speaker ids, got ${speakers.length}`
      );
    }
    let d = 0;
    const blocks = chapter.blocks.map((block) => {
      if (block.type !== 'dialogue') return block;
      const speakerId = speakers[d++];
      const character = byId.get(speakerId);
      if (!character) throw new Error(`${chapter.id}: unknown speaker id "${speakerId}"`);
      return {
        id: block.id,
        type: 'dialogue',
        speakerId: character.id,
        speakerName: character.name,
        text: block.text,
      };
    });

    const comparableRaw = normalizeForCompare(
      chapter.paragraphs
        .filter((p) => p.kind === 'narration' || p.kind === 'dialogue')
        .map((p) => p.text)
        .join('')
    );
    const comparableJson = normalizeForCompare(
      blocks
        .filter((b) => b.type === 'narration' || b.type === 'dialogue')
        .map((b) => b.text)
        .join('')
    );
    if (comparableRaw !== comparableJson) {
      const at = [...comparableRaw].findIndex((ch, i) => ch !== comparableJson[i]);
      throw new Error(
        `${chapter.id}: text fidelity violation at character ${at} (raw ${comparableRaw.length}, json ${comparableJson.length})`
      );
    }

    const data = {
      id: chapter.id,
      novelId: NOVEL_ID,
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
      novelTitle: novel.title,
      blocks,
    };
    const file = `${chapter.id}.json`;
    const json = JSON.stringify(data, null, 2) + '\n';
    if (!dryRun) {
      fs.writeFileSync(path.join(WEB_DIR, 'chapters', file), json, 'utf8');
      fs.writeFileSync(path.join(MOBILE_DIR, 'chapters', file), json, 'utf8');
    }
    output.push({ chapter, data });
  }

  if (dryRun) {
    console.log(`Dry run OK: ${output.length} chapters, ${output.reduce((n, { data }) => n + data.blocks.filter((b) => b.type === 'dialogue').length, 0)} dialogue blocks.`);
    return;
  }

  writeChapterIndex(path.join(WEB_DIR, 'chapters'), output);
  writeChapterIndex(path.join(MOBILE_DIR, 'chapters'), output);
  copyIllustrations();
  console.log(`Built ${output.length} chapters into web + mobile.`);
  console.log(`Dialogue blocks: ${output.reduce((n, { data }) => n + data.blocks.filter((b) => b.type === 'dialogue').length, 0)}`);
}

function writeChapterIndex(dir, output) {
  const imports = output.map(({ chapter }) => {
    const variable = chapter.id.replace(/[^a-zA-Z0-9]/g, '_');
    return `import ${variable} from './${chapter.id}.json';`;
  });
  const entries = output.map(({ chapter }) => {
    const variable = chapter.id.replace(/[^a-zA-Z0-9]/g, '_');
    return `  ${variable} as Chapter,`;
  });
  const text = [
    '// Converted chapters for nazeka-natsukareta-rashii.',
    ...imports,
    "import type { Chapter } from '../../../../types';",
    '',
    'export const nazekaChapters: Chapter[] = [',
    ...entries,
    '];',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(dir, 'index.ts'), text, 'utf8');
}

function copyIllustrations() {
  const src = path.join(SOURCE_DIR, 'illustrations');
  const dest = path.join(WEB_DIR, 'illustrations');
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    if (!/\.(jpe?g|png|webp|gif|avif)$/i.test(name)) continue;
    const target = path.join(dest, name);
    if (!fs.existsSync(target) || fs.statSync(target).size !== fs.statSync(path.join(src, name)).size) {
      fs.copyFileSync(path.join(src, name), target);
    }
  }
}

function verify() {
  const chapters = loadChapters();
  const roster = new Set(readRoster().map((c) => c.id));
  let failures = 0;
  let dialogueTotal = 0;
  for (const chapter of chapters) {
    const file = path.join(WEB_DIR, 'chapters', `${chapter.id}.json`);
    if (!fs.existsSync(file)) {
      console.error(`MISSING ${chapter.id}`);
      failures++;
      continue;
    }
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (data.blocks.length !== chapter.blocks.length) {
      console.error(`BLOCK COUNT ${chapter.id}: ${data.blocks.length} != ${chapter.blocks.length}`);
      failures++;
    }
    const comparable = normalizeForCompare(
      data.blocks
        .filter((b) => b.type === 'narration' || b.type === 'dialogue')
        .map((b) => b.text)
        .join('')
    );
    const expected = normalizeForCompare(
      chapter.paragraphs
        .filter((p) => p.kind === 'narration' || p.kind === 'dialogue')
        .map((p) => p.text)
        .join('')
    );
    if (comparable !== expected) {
      console.error(`TEXT ${chapter.id}: ${comparable.length} != ${expected.length}`);
      failures++;
    }
    for (const block of data.blocks) {
      if (block.type !== 'dialogue') continue;
      dialogueTotal++;
      if (!roster.has(block.speakerId)) {
        console.error(`SPEAKER ${chapter.id} ${block.id}: ${block.speakerId}`);
        failures++;
      }
    }
  }
  console.log(`Checked ${chapters.length} chapters, ${dialogueTotal} dialogue blocks; failures: ${failures}`);
  if (failures) process.exit(1);
}

const [command, ...args] = process.argv.slice(2);
if (command === 'prepare') prepare();
else if (command === 'build') {
  const index = args.indexOf('--attribution');
  if (index < 0) throw new Error('build requires --attribution <dir>');
  build(args[index + 1], args.includes('--dry-run'));
} else if (command === 'verify') verify();
else {
  console.log('Usage: node scripts/nazeka-convert.mjs prepare|build --attribution <dir>|verify');
  process.exit(1);
}
