#!/usr/bin/env node
/**
 * Generic source-agnostic adapter: imports a folder of local .md or .txt chapter
 * files (plus optional illustrations/) into Yomiori's canonical novels_source/<novel-id>/
 * layout with _source.json, 00_<title>.md, and Ch_XX_<title>.md.
 *
 * Usage:
 *   node scripts/import-local-source.mjs <input-dir> <novel-id> --title "<Title>" [--source manual] [--author "..."] [--provider "..."] [--force]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAFE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function sanitizeFileName(raw, maxChars = 80) {
  return String(raw ?? '')
    .replace(/[\x00-\x1f\x7f]/g, ' ')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, maxChars)
    .trim();
}

function atomicWrite(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${crypto.randomUUID()}.tmp`;
  try {
    fs.writeFileSync(temp, content, 'utf8');
    fs.renameSync(temp, file);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}

function parseChapterFile(filename) {
  const stem = filename.replace(/\.(md|txt)$/i, '');
  const match = /^(?:Ch[._\s-]*)?(\d+(?:\.\d+)?)(?:[\s_—–-]+(.*))?$/i.exec(stem);
  if (!match) return null;
  const chapterNo = match[1];
  const chapterName = (match[2] || `ตอนที่ ${chapterNo}`).trim();
  return { chapterNo, chapterName };
}

function formatChapterNumber(chapterNo) {
  const [whole, frac] = String(chapterNo).split('.');
  const padded = whole.length === 1 ? `0${whole}` : whole;
  return frac ? `${padded}.${frac}` : padded;
}

export function importLocalSource({
  inputDir,
  novelId,
  title,
  source = 'manual',
  author = null,
  provider = null,
  synopsis = '',
  force = false,
  root = repoRoot,
}) {
  if (!SAFE_ID_RE.test(novelId)) throw new Error(`Invalid novel ID: ${novelId}`);
  if (!title?.trim()) throw new Error('--title is required');
  const absInput = path.resolve(inputDir);
  if (!fs.existsSync(absInput) || !fs.statSync(absInput).isDirectory()) {
    throw new Error(`Input directory not found: ${absInput}`);
  }

  const outDir = path.join(root, 'novels_source', novelId);
  fs.mkdirSync(outDir, { recursive: true });

  const registryPath = path.join(outDir, '_source.json');
  const existingRegistry = fs.existsSync(registryPath)
    ? JSON.parse(fs.readFileSync(registryPath, 'utf8'))
    : null;
  const existingBySourceId = new Map(
    (existingRegistry?.chapters ?? []).map((entry) => [String(entry.sourceId ?? entry.chapterId), entry]),
  );

  const rawFiles = fs
    .readdirSync(absInput)
    .filter((file) => /\.(md|txt)$/i.test(file) && !/^00_/.test(file))
    .map((file) => ({ file, meta: parseChapterFile(file) }))
    .filter((item) => item.meta !== null)
    .sort(
      (a, b) =>
        Number(a.meta.chapterNo) - Number(b.meta.chapterNo) || a.file.localeCompare(b.file),
    );

  if (rawFiles.length === 0) {
    throw new Error(`No numbered chapter files (.md/.txt) found in ${absInput}`);
  }

  const srcIllustDir = path.join(absInput, 'illustrations');
  const outIllustDir = path.join(outDir, 'illustrations');
  if (fs.existsSync(srcIllustDir) && fs.statSync(srcIllustDir).isDirectory()) {
    fs.mkdirSync(outIllustDir, { recursive: true });
    for (const img of fs.readdirSync(srcIllustDir)) {
      const from = path.join(srcIllustDir, img);
      if (fs.statSync(from).isFile()) {
        fs.copyFileSync(from, path.join(outIllustDir, img));
      }
    }
  }

  const chapters = [];
  for (const { file, meta } of rawFiles) {
    const sourceId = `${source}-${formatChapterNumber(meta.chapterNo).replace('.', '-')}`;
    const existing = existingBySourceId.get(sourceId);
    const safeName = sanitizeFileName(meta.chapterName, 80) || `chapter-${sourceId}`;
    const outFile = existing?.file ?? `Ch_${formatChapterNumber(meta.chapterNo)}_${safeName}.md`;
    const outPath = path.join(outDir, outFile);

    const rawBody = fs.readFileSync(path.join(absInput, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
    const images = [...rawBody.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => ({
      source: decodeURIComponent(m[1]),
      file: decodeURIComponent(m[1]),
    }));

    if (!existing || force || !fs.existsSync(outPath)) {
      const heading = `Ch.${meta.chapterNo} — ${meta.chapterName}`;
      const headerLines = [`# ${heading}`, '', heading];
      if (provider) headerLines.push('', `By ${provider}`);
      headerLines.push('', `Source: local://${novelId}/${file}`, '');
      const hasHeading = /^#\s+Ch[._]/i.test(rawBody);
      const finalMarkdown = hasHeading ? `${rawBody}\n` : `${headerLines.join('\n')}\n${rawBody}\n`;
      atomicWrite(outPath, finalMarkdown);
    }

    chapters.push({
      sourceId,
      chapterId: sourceId,
      chapterNo: String(meta.chapterNo),
      chapterName: meta.chapterName,
      provider: provider ?? null,
      publishedAt: null,
      url: `local://${novelId}/${file}`,
      file: outFile,
      images,
    });
  }

  const registry = {
    source,
    sourceId: existingRegistry?.sourceId ?? novelId,
    projectId: existingRegistry?.projectId ?? null,
    projectName: title.trim(),
    originalTitle: existingRegistry?.originalTitle ?? null,
    originalUrl: existingRegistry?.originalUrl ?? null,
    author: author ?? existingRegistry?.author ?? null,
    artist: existingRegistry?.artist ?? null,
    status: existingRegistry?.status ?? null,
    categories: existingRegistry?.categories ?? [],
    synopsis: synopsis || existingRegistry?.synopsis || '',
    scrapedAt: new Date().toISOString(),
    totalChapters: chapters.length,
    chapters,
  };
  atomicWrite(registryPath, JSON.stringify(registry, null, 2) + '\n');

  const safeTitle = sanitizeFileName(title, 70) || novelId;
  const overviewFile =
    fs.readdirSync(outDir).find((f) => /^00_.*\.md$/i.test(f)) ?? `00_${safeTitle}.md`;
  const tocLines = chapters.map(
    (ch) => `- [Ch.${ch.chapterNo} — ${ch.chapterName}](${encodeURI(ch.file)})`,
  );
  const overview = [
    `# ${title.trim()}`,
    '',
    `<!-- local-source:generated:start -->`,
    `- **Source**: ${source}`,
    `- **Author**: ${registry.author ?? 'ไม่ระบุ'}`,
    `- **Imported**: ${registry.scrapedAt}`,
    `- **Chapters stored**: ${chapters.length} / ${registry.totalChapters}`,
    '',
    '## เรื่องย่อ',
    '',
    registry.synopsis || '_ยังไม่มีเรื่องย่อ_',
    '',
    '## สารบัญ',
    '',
    ...tocLines,
    `<!-- local-source:generated:end -->`,
    '',
  ].join('\n');
  atomicWrite(path.join(outDir, overviewFile), overview);

  return { outDir, registryPath, overviewFile, count: chapters.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { positionals, values } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      title: { type: 'string' },
      source: { type: 'string' },
      author: { type: 'string' },
      provider: { type: 'string' },
      synopsis: { type: 'string' },
      force: { type: 'boolean' },
    },
  });
  if (positionals.length !== 2 || !values.title) {
    console.error('Usage: node scripts/import-local-source.mjs <input-dir> <novel-id> --title "<Title>" [--source manual] [--author "..."] [--provider "..."] [--force]');
    process.exit(1);
  }
  const result = importLocalSource({
    inputDir: positionals[0],
    novelId: positionals[1],
    title: values.title,
    source: values.source || 'manual',
    author: values.author ?? null,
    provider: values.provider ?? null,
    synopsis: values.synopsis ?? '',
    force: Boolean(values.force),
  });
  console.log(JSON.stringify(result, null, 2));
}
