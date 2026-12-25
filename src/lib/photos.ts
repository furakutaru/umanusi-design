// 相談・依頼フォームの写真添付。ブラウザとサーバーの両方から使う上限と、ブラウザ側の縮小・送信処理。
export const MAX_PHOTOS = 3;
// 3枚＋本文でも、サーバーが受け取れるサイズ（4.5MB）に収まるようにする
export const MAX_PHOTO_BYTES = 1_350_000;

export interface PhotoAttachment {
  id: string;
  name: string;
  blob: Blob;
  previewUrl: string;
}

const RESIZE_STEPS = [
  { edge: 3000, quality: 0.85 },
  { edge: 3000, quality: 0.7 },
  { edge: 2400, quality: 0.75 },
  { edge: 2000, quality: 0.7 },
  { edge: 1600, quality: 0.6 },
  { edge: 1200, quality: 0.5 },
];

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("unreadable_image"));
    img.src = url;
  });
}

// JPEGに変換し、上限に収まるまで縮小する。描き直すため、撮影場所などの付帯情報は残らない。
export async function preparePhoto(file: File): Promise<PhotoAttachment> {
  const sourceUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(sourceUrl);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas_unavailable");

    for (const { edge, quality } of RESIZE_STEPS) {
      const scale = Math.min(1, edge / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      // 透過PNGの背景が黒くならないようにする
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.type === "image/jpeg" && blob.size <= MAX_PHOTO_BYTES) {
        const previewUrl = URL.createObjectURL(blob);
        return { id: previewUrl, name: file.name, blob, previewUrl };
      }
    }
    throw new Error("image_too_large");
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

/** フォームの内容と写真を送る。相談は届いたが写真を届けられなかった場合は photosFailed が true */
export async function postInquiry(
  url: string,
  payload: Record<string, unknown>,
  photos: PhotoAttachment[]
): Promise<{ photosFailed: boolean }> {
  const form = new FormData();
  form.append("payload", JSON.stringify(payload));
  photos.forEach((photo, i) => form.append("photos", photo.blob, `photo-${i + 1}.jpg`));

  const res = await fetch(url, { method: "POST", body: form });
  if (!res.ok) throw new Error("submit_failed");
  const json = (await res.json()) as { photosFailed?: boolean };
  return { photosFailed: json.photosFailed === true };
}
