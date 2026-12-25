import { sendNotificationMail, type MailAttachment } from "@/lib/mail";
import { MAX_PHOTOS, MAX_PHOTO_BYTES } from "@/lib/photos";

export interface InquiryRequest<T> {
  body: T;
  photos: MailAttachment[];
  /** 受け取れない形式・サイズなどで外した写真の枚数 */
  rejectedPhotos: number;
}

// 相談・依頼フォームの受信。写真付きの FormData と、従来の JSON の両方を受け付ける。
export async function readInquiryRequest<T>(req: Request): Promise<InquiryRequest<T>> {
  if (!req.headers.get("content-type")?.includes("multipart/form-data")) {
    return { body: (await req.json()) as T, photos: [], rejectedPhotos: 0 };
  }

  const form = await req.formData();
  const payload = form.get("payload");
  if (typeof payload !== "string") throw new Error("missing_payload");
  const body = JSON.parse(payload) as T;
  const entries = form.getAll("photos");
  const photos: MailAttachment[] = [];

  for (const entry of entries.slice(0, MAX_PHOTOS)) {
    if (typeof entry === "string" || entry.size > MAX_PHOTO_BYTES) continue;
    const data = Buffer.from(await entry.arrayBuffer());
    // ブラウザ側で必ずJPEGに変換しているため、中身がJPEGでないものは受け取らない
    if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) continue;
    photos.push({ filename: `photo-${photos.length + 1}.jpg`, content: data.toString("base64") });
  }

  return { body, photos, rejectedPhotos: entries.length - photos.length };
}

/** Airtable に保存できなかったときに、通知メールの件名・本文に付ける目印 */
export const UNSAVED_SUBJECT_PREFIX = "【Airtable未登録】";
export const UNSAVED_NOTE = "※ Airtable への記録に失敗しました。このメールが唯一の記録です。手動で登録してください。";

export interface NotifyResult {
  /** 通知メールを送れたか（写真なしでの送り直しを含む） */
  notified: boolean;
  /** 写真をすべて届けられたか */
  photosDelivered: boolean;
}

// 写真付きで通知し、送れなければ写真なしで送り直す。
export async function notifyWithPhotos(
  subject: string,
  text: string,
  photos: MailAttachment[],
  rejectedPhotos: number
): Promise<NotifyResult> {
  if (photos.length > 0) {
    const note = `添付写真: ${photos.length}枚${rejectedPhotos > 0 ? `（ほか${rejectedPhotos}枚は受け取れませんでした）` : ""}`;
    if (await sendNotificationMail(subject, `${text}\n\n${note}`, photos)) {
      return { notified: true, photosDelivered: rejectedPhotos === 0 };
    }
  }

  const failed = photos.length + rejectedPhotos;
  const notified = await sendNotificationMail(
    subject,
    failed > 0 ? `${text}\n\n※写真${failed}枚が添付されていましたが、受け取れませんでした。` : text
  );
  return { notified, photosDelivered: failed === 0 };
}

/** お客様への確認メールに添える、写真についての一文 */
export function photoConfirmationText(photoCount: number, delivered: boolean): string | null {
  if (!delivered) {
    return "お写真の一部または全部を受け取れませんでした。お手数ですが、改めてお送りするメールへの返信に添付してください。";
  }
  return photoCount > 0 ? `添付写真: ${photoCount}枚` : null;
}
