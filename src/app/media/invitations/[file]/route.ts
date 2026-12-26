import { isPhotoName } from '@/features/invitations/keys';
import { readStoredMedia } from '@/services/mediaStorage';

const types: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** A deleted photo disappears from shared caches within a day. */
const keep = 'public, max-age=604800, s-maxage=86400';

/** Photos of wedding invitations, from the private Cloudflare bucket. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const [name, extension, ...rest] = file.split('.');
  const nothing = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
  if (rest.length || !isPhotoName(name) || !Object.hasOwn(types, extension ?? '')) return nothing(404);
  try {
    const photo = await readStoredMedia(`media/invitations/${file}`);
    if (!photo) return nothing(404);
    return new Response(photo, {
      headers: { 'Content-Type': types[extension], 'Cache-Control': keep, 'X-Robots-Tag': 'noindex' }
    });
  } catch (error) {
    console.error('[invitations] photo could not be read:', error);
    return nothing(502);
  }
}
