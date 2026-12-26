import sharp from 'sharp';

const formats: Record<string, string> = { 'image/jpeg': 'jpeg', 'image/png': 'png', 'image/webp': 'webp' };

/** Larger than any photo the form sends (1600 pixels), and small enough to open safely. */
const longest = 4096;

/** Opens the whole file: one that only starts like a photo, or is cut off, is not one. */
export async function isPicture(file: File): Promise<boolean> {
  try {
    const picture = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: longest * longest, failOn: 'truncated' });
    const { format, width, height } = await picture.metadata();
    if (format !== formats[file.type] || Math.max(width, height) > longest) return false;
    await picture.resize(32).toBuffer();
    return true;
  } catch {
    return false;
  }
}
