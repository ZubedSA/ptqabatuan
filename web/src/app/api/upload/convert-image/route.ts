import { NextResponse } from 'next/server';
import sharp from 'sharp';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Konversi format gambar apa pun (HEIC, HEIF, TIFF, WEBP, PNG, dsb.) ke JPEG universal
    // .rotate() otomatis menyesuaikan orientasi EXIF (misal foto tegak dari kamera iPhone)
    const convertedBuffer = await sharp(buffer)
      .rotate()
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();

    const newFileName = file.name.replace(/\.[^.]+$/, '') + '.jpg';

    return new NextResponse(new Uint8Array(convertedBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'X-Converted-FileName': encodeURIComponent(newFileName),
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('Error in convert-image API:', err);
    return NextResponse.json(
      { error: err.message || 'Gagal mengonversi gambar' },
      { status: 500 }
    );
  }
}
