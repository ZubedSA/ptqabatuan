/**
 * Atribut accept standar untuk input file gambar, mendukung semua format termasuk HEIC/HEIF dari perangkat iOS/Apple.
 */
export const SUPPORTED_IMAGE_ACCEPT = "image/*,.heic,.heif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.tiff";

/**
 * Memeriksa apakah file adalah format HEIC/HEIF (kamera iPhone/Apple).
 */
export function isHeicFile(file: File): boolean {
  if (!file) return false;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return (
    name.endsWith('.heic') ||
    name.endsWith('.heif') ||
    type === 'image/heic' ||
    type === 'image/heif' ||
    type === 'image/heic-sequence' ||
    type === 'image/heif-sequence'
  );
}

/**
 * Memeriksa apakah file adalah gambar (termasuk HEIC, HEIF, TIFF, BMP, WebP, SVG, dsb.)
 */
export function isImageFile(file: File): boolean {
  if (!file) return false;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  if (type.startsWith('image/')) return true;
  return /\.(jpg|jpeg|png|webp|gif|svg|bmp|tiff|tif|heic|heif|avif|ico)$/i.test(name);
}

/**
 * Mengonversi format gambar yang tidak didukung langsung oleh browser non-Apple (seperti HEIC/HEIF/TIFF)
 * menjadi format JPEG standar agar preview dan rendering di browser (Chrome, Edge, Firefox, Android) bekerja sempurna.
 */
export async function ensureWebImage(file: File): Promise<File> {
  if (!file) return file;

  const name = file.name.toLowerCase();
  const needsConversion = isHeicFile(file) || name.endsWith('.tiff') || name.endsWith('.tif') || name.endsWith('.bmp');

  if (!needsConversion) {
    return file;
  }

  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload/convert-image', {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      console.warn('Gagal konversi server-side, menggunakan file asli');
      return file;
    }

    const blob = await res.blob();
    const newName = file.name.replace(/\.(heic|heif|tiff|tif|bmp)$/i, '.jpg');
    return new File([blob], newName, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  } catch (err) {
    console.error('Error saat memastikan web image:', err);
    return file;
  }
}

/**
 * Kompres gambar menggunakan Canvas API di sisi client (browser).
 * Memperkecil dimensi jika melebihi batas maksimal, dan mengompres kualitasnya.
 */
export async function compressImage(file: File, maxDimension: number = 1200, quality: number = 0.75): Promise<File> {
  // Pastikan format gambar sudah web-friendly (mengonversi HEIC jika ada)
  const webFile = await ensureWebImage(file);

  // Hanya kompres jika tipe berkas adalah gambar dan bukan SVG
  if (!webFile.type.startsWith('image/') || webFile.type === 'image/svg+xml') {
    return webFile;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(webFile);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Hitung proporsi rasio jika melebihi dimensi maksimal
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(webFile);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(webFile);
              return;
            }
            // Buat berkas baru dari hasil kompresi
            const compressedFile = new File([blob], webFile.name.replace(/\.[^.]+$/, '') + '.jpg', {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(webFile);
    };
    reader.onerror = () => resolve(webFile);
  });
}

/**
 * Mengunggah file ke Google Drive melalui API Route Next.js.
 * Otomatis mengonversi format HEIC/HEIF/TIFF dan melakukan kompresi jika file adalah gambar.
 */
export async function uploadToGDrive(file: File, category: string = 'umum'): Promise<{ url: string; fileId: string }> {
  // 1. Pastikan gambar kompatibel dengan web (konversi HEIC/HEIF jika ada)
  let fileToUpload = await ensureWebImage(file);

  // 2. Kompres gambar jika tipenya image/*
  if (fileToUpload.type.startsWith('image/')) {
    try {
      fileToUpload = await compressImage(fileToUpload);
    } catch (e) {
      console.warn('Gagal melakukan kompresi gambar, menggunakan file web:', e);
    }
  }

  // 3. Siapkan FormData
  const formData = new FormData();
  formData.append('file', fileToUpload);
  formData.append('category', category);

  // 4. Kirim ke API Route Next.js
  const response = await fetch('/api/upload/gdrive', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Upload gagal dengan status ${response.status}`);
  }

  const result = await response.json();
  return {
    url: result.url,
    fileId: result.fileId,
  };
}

/**
 * Mengekstrak ID File dari URL Google Drive
 */
export function extractFileId(url: string | undefined | null): string | null {
  if (!url) return null;

  try {
    // Pola 1: /file/d/FILE_ID/view
    const regex1 = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/;
    const match1 = url.match(regex1);
    if (match1 && match1[1]) return match1[1];

    // Pola 2: ?id=FILE_ID
    const regex2 = /[?&]id=([a-zA-Z0-9_-]+)/;
    const match2 = url.match(regex2);
    if (match2 && match2[1]) return match2[1];

    // Pola 3: uc?id=FILE_ID
    const regex3 = /drive\.google\.com\/uc\?export=\w+&id=([a-zA-Z0-9_-]+)/;
    const match3 = url.match(regex3);
    if (match3 && match3[1]) return match3[1];
  } catch (e) {
    console.error("Error extracting file ID:", e);
  }

  return null;
}

/**
 * Menghapus file dari Google Drive berdasarkan URL-nya.
 * Jika URL valid dan memiliki ID File, akan memanggil API Route dengan method DELETE.
 */
export async function deleteFromGDrive(url: string | undefined | null): Promise<boolean> {
  const fileId = extractFileId(url);
  if (!fileId) return false;

  try {
    const response = await fetch(`/api/upload/gdrive?fileId=${fileId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Gagal menghapus dengan status ${response.status}`);
    }

    const result = await response.json();
    return result.success;
  } catch (e) {
    console.error("Gagal menghapus file dari Google Drive:", e);
    return false;
  }
}
