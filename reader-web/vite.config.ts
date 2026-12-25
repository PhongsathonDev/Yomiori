import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;
const DEFAULT_MAX_BODY_BYTES = 2 * 1024 * 1024;
const IMAGE_UPLOAD_MAX_BODY_BYTES = 10 * 1024 * 1024;

class PayloadTooLargeError extends Error {
  constructor(message = 'Payload too large') {
    super(message);
    this.name = 'PayloadTooLargeError';
  }
}

class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

function isSafeId(value: unknown): value is string {
  return typeof value === 'string' && SAFE_ID_RE.test(value);
}

function resolveInside(baseDir: string, ...segments: string[]): string {
  const resolvedBase = path.resolve(baseDir);
  const target = path.resolve(resolvedBase, ...segments);
  const relative = path.relative(resolvedBase, target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new BadRequestError('Invalid path');
  }
  return target;
}

function isValidCharacterRecord(c: unknown): boolean {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return false;
  const rec = c as Record<string, unknown>;
  return (
    typeof rec.id === 'string' &&
    rec.id.length > 0 &&
    typeof rec.name === 'string' &&
    typeof rec.role === 'string' &&
    typeof rec.color === 'string'
  );
}

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.json':
      return 'application/json; charset=utf-8';
    case '.webp':
      return 'image/webp';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.svg':
      return 'image/svg+xml';
    default:
      return 'application/octet-stream';
  }
}

interface DevChapterSummary {
  id: string;
  novelId: string;
  chapterNumber: number;
  title: string;
  dialogueCount: number;
  charCount: number;
}

function buildNovelChapterSummaries(novelsDir: string, novelId: string): DevChapterSummary[] {
  const chaptersDir = resolveInside(novelsDir, novelId, 'chapters');
  if (!fs.existsSync(chaptersDir)) return [];

  const chapterFiles = fs
    .readdirSync(chaptersDir)
    .filter((f) => f.startsWith('ch-') && f.endsWith('.json'));

  const summaries: DevChapterSummary[] = [];
  for (const file of chapterFiles) {
    const content = JSON.parse(fs.readFileSync(path.join(chaptersDir, file), 'utf-8'));
    const blocks: Array<Record<string, unknown>> = Array.isArray(content.blocks) ? content.blocks : [];
    const dialogueCount = blocks.filter((b) => b.type === 'dialogue').length;
    const charCount = blocks.reduce(
      (acc, b) => acc + (typeof b.text === 'string' ? b.text.length : 0),
      0
    );
    summaries.push({
      id: content.id,
      novelId,
      chapterNumber: content.chapterNumber,
      title: content.title,
      dialogueCount,
      charCount,
    });
  }

  return summaries.sort((a, b) => a.chapterNumber - b.chapterNumber || a.id.localeCompare(b.id));
}

function localEditorPlugin(): Plugin {
  let cachedCatalogSummary: Record<string, { totalAvailable: number; chapters: DevChapterSummary[] }> | null = null;
  const invalidateCatalogCache = () => {
    cachedCatalogSummary = null;
  };

  return {
    name: 'vite-plugin-local-editor',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '';
        const pathname = rawUrl.split('?')[0];
        const dataDir = path.resolve(import.meta.dirname || process.cwd(), 'src/data');

        const sendJson = (statusCode: number, data: unknown) => {
          res.statusCode = statusCode;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        };

        // Dev CDN mirror for /data/* (matches postbuild.mjs output)
        if (req.method === 'GET' && pathname.startsWith('/data/')) {
          try {
            const relPath = decodeURIComponent(pathname.slice('/data/'.length));
            const novelsDir = path.join(dataDir, 'novels');

            if (relPath === 'catalog-summary.json') {
              if (!cachedCatalogSummary) {
                const summary: Record<string, { totalAvailable: number; chapters: DevChapterSummary[] }> = {};
                if (fs.existsSync(novelsDir)) {
                  for (const entry of fs.readdirSync(novelsDir, { withFileTypes: true })) {
                    if (!entry.isDirectory() || !isSafeId(entry.name)) continue;
                    const chapters = buildNovelChapterSummaries(novelsDir, entry.name);
                    summary[entry.name] = {
                      totalAvailable: chapters.length,
                      chapters,
                    };
                  }
                }
                cachedCatalogSummary = summary;
              }
              return sendJson(200, cachedCatalogSummary);
            }

            const manifestMatch = relPath.match(/^novels\/([^/]+)\/manifest\.json$/);
            if (manifestMatch) {
              const novelId = manifestMatch[1];
              if (!isSafeId(novelId)) {
                return sendJson(400, { error: 'Invalid novelId' });
              }
              const novelDir = resolveInside(novelsDir, novelId);
              if (!fs.existsSync(novelDir)) {
                return sendJson(404, { error: 'Novel not found' });
              }
              const chapters = buildNovelChapterSummaries(novelsDir, novelId);
              const illustJsonPath = resolveInside(novelDir, 'illustrations.json');
              const illustrations = fs.existsSync(illustJsonPath)
                ? JSON.parse(fs.readFileSync(illustJsonPath, 'utf-8'))
                : [];
              const charJsonPath = resolveInside(novelDir, 'characters.json');
              const characters = fs.existsSync(charJsonPath)
                ? JSON.parse(fs.readFileSync(charJsonPath, 'utf-8'))
                : [];

              return sendJson(200, {
                novelId,
                totalAvailable: chapters.length,
                chapters,
                illustrations,
                characters,
                updatedAt: new Date().toISOString(),
              });
            }

            const targetFile = resolveInside(dataDir, ...relPath.split('/'));
            if (!fs.existsSync(targetFile) || !fs.statSync(targetFile).isFile()) {
              return sendJson(404, { error: 'Not found' });
            }
            const allowedExts = ['.json', '.webp', '.png', '.jpg', '.jpeg', '.svg'];
            if (!allowedExts.includes(path.extname(targetFile).toLowerCase())) {
              return sendJson(403, { error: 'Forbidden file type' });
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', getContentType(targetFile));
            return fs.createReadStream(targetFile).pipe(res);
          } catch (err: unknown) {
            if (err instanceof BadRequestError) {
              return sendJson(400, { error: err.message });
            }
            return sendJson(500, { error: err instanceof Error ? err.message : 'Server error' });
          }
        }

        if (!pathname.startsWith('/api/')) {
          return next();
        }

        const getBody = (maxBytes = DEFAULT_MAX_BODY_BYTES): Promise<Record<string, unknown>> => {
          return new Promise((resolve, reject) => {
            const chunks: Buffer[] = [];
            let received = 0;
            let settled = false;

            req.on('data', (chunk: Buffer) => {
              if (settled) return;
              received += chunk.length;
              if (received > maxBytes) {
                settled = true;
                req.destroy();
                reject(new PayloadTooLargeError(`Request body exceeds ${maxBytes} bytes`));
                return;
              }
              chunks.push(chunk);
            });
            req.on('end', () => {
              if (settled) return;
              settled = true;
              try {
                const raw = Buffer.concat(chunks).toString('utf-8');
                resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
              } catch (e) {
                reject(new BadRequestError(e instanceof Error ? e.message : 'Invalid JSON'));
              }
            });
            req.on('error', (err) => {
              if (settled) return;
              settled = true;
              reject(err);
            });
          });
        };

        try {
          // 1. Health / Dev Status
          if (pathname === '/api/status' && req.method === 'GET') {
            return sendJson(200, {
              status: 'ok',
              mode: 'local-first',
              canEdit: true,
              dataDir,
            });
          }

          // 2. Save Novel Metadata
          if (pathname === '/api/save-novel' && req.method === 'POST') {
            const { novel } = (await getBody()) as { novel?: Record<string, unknown> };
            if (!novel || !isSafeId(novel.id) || typeof novel.title !== 'string') {
              return sendJson(400, { error: 'Invalid novel data: safe id and string title are required' });
            }

            const novelsPath = resolveInside(dataDir, 'novels.json');
            let novels: Record<string, unknown>[] = [];
            if (fs.existsSync(novelsPath)) {
              novels = JSON.parse(fs.readFileSync(novelsPath, 'utf-8'));
            }

            const idx = novels.findIndex((n) => n.id === novel.id);
            if (idx >= 0) {
              novels[idx] = { ...novels[idx], ...novel };
            } else {
              novels.push(novel);
            }

            fs.writeFileSync(novelsPath, JSON.stringify(novels, null, 2) + '\n', 'utf-8');
            invalidateCatalogCache();
            return sendJson(200, { success: true, novel: novels[idx >= 0 ? idx : novels.length - 1] });
          }

          // 3. Save Characters
          if (pathname === '/api/save-characters' && req.method === 'POST') {
            const { novelId, characters } = (await getBody()) as {
              novelId?: unknown;
              characters?: unknown;
            };
            if (!isSafeId(novelId) || !Array.isArray(characters) || !characters.every(isValidCharacterRecord)) {
              return sendJson(400, { error: 'Invalid novelId or characters array' });
            }

            const charPath = resolveInside(dataDir, 'novels', novelId, 'characters.json');
            if (!fs.existsSync(path.dirname(charPath))) {
              fs.mkdirSync(path.dirname(charPath), { recursive: true });
            }

            fs.writeFileSync(charPath, JSON.stringify(characters, null, 2) + '\n', 'utf-8');
            return sendJson(200, { success: true, count: characters.length });
          }

          // 3.5 Upload Character Image (Local File Persistence)
          if (pathname === '/api/upload-character-image' && req.method === 'POST') {
            const { novelId, characterId, base64Data } = (await getBody(IMAGE_UPLOAD_MAX_BODY_BYTES)) as {
              novelId?: unknown;
              characterId?: unknown;
              base64Data?: unknown;
            };
            if (!isSafeId(novelId) || !isSafeId(characterId) || typeof base64Data !== 'string' || !base64Data) {
              return sendJson(400, { error: 'Invalid novelId, characterId, or base64Data' });
            }

            const publicDir = path.resolve(import.meta.dirname || process.cwd(), 'public');
            const illustrationsDir = resolveInside(publicDir, 'illustrations');
            if (!fs.existsSync(illustrationsDir)) {
              fs.mkdirSync(illustrationsDir, { recursive: true });
            }

            const matches = base64Data.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
            let buffer: Buffer;
            let ext = '.png';
            if (matches && matches.length === 3) {
              const mime = matches[1];
              if (mime.includes('jpeg') || mime.includes('jpg')) ext = '.jpg';
              else if (mime.includes('webp')) ext = '.webp';
              else if (mime.includes('gif')) ext = '.gif';
              buffer = Buffer.from(matches[2], 'base64');
            } else {
              buffer = Buffer.from(base64Data, 'base64');
            }

            const savedFileName = `char_${novelId}_${characterId}_${Date.now()}${ext}`;
            const targetFilePath = resolveInside(illustrationsDir, savedFileName);

            fs.writeFileSync(targetFilePath, buffer);
            const avatarUrl = `/illustrations/${savedFileName}`;

            // Automatically update characters.json if exists
            const charPath = resolveInside(dataDir, 'novels', novelId, 'characters.json');
            if (fs.existsSync(charPath)) {
              try {
                const characters = JSON.parse(fs.readFileSync(charPath, 'utf-8')) as Record<string, unknown>[];
                const targetChar = characters.find((c) => c.id === characterId);
                if (targetChar) {
                  targetChar.avatarUrl = avatarUrl;
                  fs.writeFileSync(charPath, JSON.stringify(characters, null, 2) + '\n', 'utf-8');
                }
              } catch (e) {
                console.error('Failed to auto-update characters.json:', e);
              }
            }

            return sendJson(200, { success: true, avatarUrl });
          }

          // 4. Save Single Chapter Block (Quick Fix)
          if (pathname === '/api/save-chapter-block' && req.method === 'POST') {
            const { novelId, chapterId, blockId, text, speakerId, speakerName, tone } = (await getBody()) as {
              novelId?: unknown;
              chapterId?: unknown;
              blockId?: unknown;
              text?: unknown;
              speakerId?: unknown;
              speakerName?: unknown;
              tone?: unknown;
            };
            if (!isSafeId(novelId) || !isSafeId(chapterId) || typeof blockId !== 'string' || !blockId) {
              return sendJson(400, { error: 'Invalid novelId, chapterId, or blockId' });
            }

            const chaptersDir = resolveInside(dataDir, 'novels', novelId, 'chapters');
            let targetFile = resolveInside(chaptersDir, `${chapterId}.json`);

            if (!fs.existsSync(targetFile) && fs.existsSync(chaptersDir)) {
              const files = fs.readdirSync(chaptersDir).filter((f) => f.endsWith('.json'));
              for (const f of files) {
                const content = JSON.parse(fs.readFileSync(resolveInside(chaptersDir, f), 'utf-8'));
                if (content.id === chapterId) {
                  targetFile = resolveInside(chaptersDir, f);
                  break;
                }
              }
            }

            if (!fs.existsSync(targetFile)) {
              return sendJson(404, { error: `Chapter file not found for ${chapterId}` });
            }

            const chapterData = JSON.parse(fs.readFileSync(targetFile, 'utf-8'));
            const blockIndex = Array.isArray(chapterData.blocks)
              ? chapterData.blocks.findIndex((b: { id?: string }) => b.id === blockId)
              : -1;

            if (blockIndex === -1) {
              return sendJson(404, { error: `Block ${blockId} not found in chapter` });
            }

            const existingBlock = chapterData.blocks[blockIndex];
            chapterData.blocks[blockIndex] = {
              ...existingBlock,
              ...(text !== undefined ? { text } : {}),
              ...(speakerId !== undefined ? { speakerId } : {}),
              ...(speakerName !== undefined ? { speakerName } : {}),
              ...(tone !== undefined ? { tone } : {}),
            };

            fs.writeFileSync(targetFile, JSON.stringify(chapterData, null, 2) + '\n', 'utf-8');
            invalidateCatalogCache();
            return sendJson(200, { success: true, updatedBlock: chapterData.blocks[blockIndex] });
          }

          // 5. Save Full Chapter
          if (pathname === '/api/save-chapter' && req.method === 'POST') {
            const { novelId, chapter } = (await getBody()) as {
              novelId?: unknown;
              chapter?: Record<string, unknown>;
            };
            if (!isSafeId(novelId) || !chapter || !isSafeId(chapter.id) || !Array.isArray(chapter.blocks)) {
              return sendJson(400, { error: 'Invalid novelId, chapter.id, or chapter.blocks' });
            }

            const chaptersDir = resolveInside(dataDir, 'novels', novelId, 'chapters');
            if (!fs.existsSync(chaptersDir)) {
              return sendJson(404, { error: `Chapters directory not found for ${novelId}` });
            }
            let targetFile = resolveInside(chaptersDir, `${chapter.id}.json`);

            if (!fs.existsSync(targetFile)) {
              const files = fs.readdirSync(chaptersDir).filter((f) => f.endsWith('.json'));
              for (const f of files) {
                const content = JSON.parse(fs.readFileSync(resolveInside(chaptersDir, f), 'utf-8'));
                if (content.id === chapter.id) {
                  targetFile = resolveInside(chaptersDir, f);
                  break;
                }
              }
            }

            fs.writeFileSync(targetFile, JSON.stringify(chapter, null, 2) + '\n', 'utf-8');
            invalidateCatalogCache();
            return sendJson(200, { success: true, chapterId: chapter.id });
          }

          // Unhandled /api request
          sendJson(404, { error: 'Not found' });
        } catch (err: unknown) {
          if (err instanceof PayloadTooLargeError) {
            return sendJson(413, { error: err.message });
          }
          if (err instanceof BadRequestError) {
            return sendJson(400, { error: err.message });
          }
          sendJson(500, { error: err instanceof Error ? err.message : 'Server error' });
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), localEditorPlugin()],
});
