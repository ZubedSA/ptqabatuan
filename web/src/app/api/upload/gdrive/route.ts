import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const category = formData.get('category') as string || 'umum';

    if (!file) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
    }

    // Security Check: Hanya izinkan upload tanpa login jika kategorinya adalah 'ppdb'
    if (category !== 'ppdb') {
      const supabase = await createClient();
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        return NextResponse.json({ error: 'Unauthorized: Hubungan ditolak' }, { status: 401 });
      }
    }

    // Ubah file menjadi buffer
    const bytes = await file.arrayBuffer();
    let buffer: any = Buffer.from(bytes);
    let finalFileName = file.name;
    let finalMimeType = file.type || 'application/octet-stream';

    // Konversi dan optimasi format gambar apa pun (HEIC, HEIF, TIFF, dsb.) ke JPEG universal
    const isImage = file.type?.startsWith('image/') || /\.(heic|heif|jpg|jpeg|png|webp|tiff|tif|bmp|gif|avif)$/i.test(file.name);
    const isSvgOrPdf = file.type === 'image/svg+xml' || file.name.endsWith('.svg') || file.type === 'application/pdf' || file.name.endsWith('.pdf');

    if (isImage && !isSvgOrPdf) {
      try {
        const sharp = (await import('sharp')).default;
        buffer = await sharp(buffer)
          .rotate() // Menyesuaikan orientasi rotasi otomatis EXIF smartphone
          .jpeg({ quality: 85, mozjpeg: true })
          .toBuffer();
        finalMimeType = 'image/jpeg';
        finalFileName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
      } catch (sharpErr) {
        console.warn('Gagal memproses dengan sharp, melanjutkan dengan buffer asli:', sharpErr);
      }
    }

    const base64String = buffer.toString('base64');

    const gasUrl = process.env.GOOGLE_APPS_SCRIPT_UPLOAD_URL;
    if (!gasUrl) {
      return NextResponse.json(
        { error: 'Konfigurasi URL Google Apps Script belum diset di .env.local' },
        { status: 500 }
      );
    }

    // Kirim request ke Google Apps Script Web App
    const gasResponse = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        base64: base64String,
        fileName: finalFileName,
        mimeType: finalMimeType,
        category: category,
      }),
    });

    if (!gasResponse.ok) {
      const errorText = await gasResponse.text();
      let errorMsg = `Google Apps Script mengembalikan status error ${gasResponse.status}.`;
      if (gasResponse.status === 404 || errorText.includes('<!DOCTYPE') || errorText.includes('<html')) {
        errorMsg = `URL Google Apps Script mengembalikan status 404 (Not Found). Hal ini biasanya terjadi karena Deployment ID tidak valid / sudah dihapus, atau pengaturan akses Web App belum disetel ke 'Anyone' (Siapa Saja). Pastikan GOOGLE_APPS_SCRIPT_UPLOAD_URL di .env.local sudah benar.`;
      } else {
        errorMsg += ` ${errorText.substring(0, 300)}`;
      }
      return NextResponse.json({ error: errorMsg }, { status: 500 });
    }

    const result = await gasResponse.json();

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Gagal mengunggah file ke Google Drive via GAS' },
        { status: 500 }
      );
    }

    // Kembalikan URL publik dan fileId
    return NextResponse.json({
      success: true,
      url: result.url,
      fileId: result.fileId,
      fileName: result.fileName,
    });

  } catch (error: any) {
    console.error('Error uploading file to Google Drive:', error);
    return NextResponse.json(
      { error: error.message || 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    // Security Check: Hanya admin/user terautentikasi yang boleh menghapus berkas
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized: Hubungan ditolak' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');

    if (!fileId) {
      return NextResponse.json({ error: 'fileId tidak ditemukan di query parameter' }, { status: 400 });
    }

    const gasUrl = process.env.GOOGLE_APPS_SCRIPT_UPLOAD_URL;
    if (!gasUrl) {
      return NextResponse.json(
        { error: 'Konfigurasi URL Google Apps Script belum diset di .env.local' },
        { status: 500 }
      );
    }

    // Kirim request penghapusan ke Google Apps Script
    const gasResponse = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'delete',
        fileId: fileId,
      }),
    });

    if (!gasResponse.ok) {
      const errorText = await gasResponse.text();
      let errorMsg = `Google Apps Script mengembalikan status error ${gasResponse.status}.`;
      if (gasResponse.status === 404 || errorText.includes('<!DOCTYPE') || errorText.includes('<html')) {
        errorMsg = `URL Google Apps Script mengembalikan status 404 (Not Found). Hal ini biasanya terjadi karena Deployment ID tidak valid / sudah dihapus, atau pengaturan akses Web App belum disetel ke 'Anyone' (Siapa Saja). Pastikan GOOGLE_APPS_SCRIPT_UPLOAD_URL di .env.local sudah benar.`;
      } else {
        errorMsg += ` ${errorText.substring(0, 300)}`;
      }
      return NextResponse.json({ error: errorMsg }, { status: 500 });
    }

    const result = await gasResponse.json();

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Gagal menghapus file dari Google Drive via GAS' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });

  } catch (error: any) {
    console.error('Error deleting file from Google Drive:', error);
    return NextResponse.json(
      { error: error.message || 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}
