import { isPhotoName } from '@/features/invitations/keys';
import { readStoredMedia } from '@/services/mediaStorage';

const types: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg' };

/** A deleted file disappears from shared caches within a day. */
const keep = 'public, max-age=604800, s-maxage=86400';

/** The part a player asks for: null for the whole file, 'outside' when it starts past the end. */
function rangeOf(header: string | null, size: number): [number, number] | 'outside' | null {
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(header ?? '') ?? [];
  if (!from && !to) return null;
  // "-500" is the last 500 bytes.
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start >= size) return 'outside';
  return end < start ? null : [start, end];
}

/** Photos and songs of wedding invitations, from the private Cloudflare bucket. */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const [name, extension, ...rest] = file.split('.');
  const nothing = (status: number, headers: Record<string, string> = {}) =>
    new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
  if (rest.length || !isPhotoName(name) || !Object.hasOwn(types, extension ?? '')) return nothing(404);
  const headers: Record<string, string> = {
    'Content-Type': types[extension], 'Cache-Control': keep, 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff'
  };
  try {
    const stored = await readStoredMedia(`media/invitations/${file}`);
    if (!stored) return nothing(404);
    if (extension !== 'mp3') return new Response(stored, { headers });
    // iPhones play sound only when they can ask for parts of it.
    const bytes = new Uint8Array(await new Response(stored).arrayBuffer());
    const range = rangeOf(request.headers.get('range'), bytes.length);
    if (range === 'outside') return nothing(416, { 'Content-Range': `bytes */${bytes.length}` });
    const [start, end] = range ?? [0, bytes.length - 1];
    const part = bytes.subarray(start, end + 1);
    return new Response(part, {
      status: range ? 206 : 200,
      headers: {
        ...headers,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(part.length),
        ...(range ? { 'Content-Range': `bytes ${start}-${end}/${bytes.length}` } : {})
      }
    });
  } catch (error) {
    console.error('[invitations] file could not be read:', error);
    return nothing(502);
  }
}
