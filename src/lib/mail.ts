export interface MailAttachment {
  filename: string;
  /** base64 */
  content: string;
}

// 送信できたら true、設定不足・API エラー・通信エラーで送れなかったら false を返す（例外は投げない）。
async function sendMail(
  to: string,
  subject: string,
  text: string,
  replyTo?: string,
  attachments: MailAttachment[] = []
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_FROM_EMAIL;

  if (!apiKey || !from) {
    console.warn("Resend env vars are not set; skipping mail");
    return false;
  }

  let res: Response;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        text,
        ...(replyTo ? { reply_to: replyTo } : {}),
        ...(attachments.length > 0 ? { attachments } : {}),
      }),
    });
  } catch (err) {
    console.error("Resend request failed (network):", err);
    return false;
  }

  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend request failed (${res.status}): ${body}`);
    return false;
  }
  return true;
}

export async function sendNotificationMail(
  subject: string,
  text: string,
  attachments: MailAttachment[] = []
): Promise<boolean> {
  const to = process.env.NOTIFY_TO_EMAIL;
  if (!to) {
    console.warn("NOTIFY_TO_EMAIL is not set; skipping notification mail");
    return false;
  }
  return sendMail(to, subject, text, undefined, attachments);
}

// replyTo を渡すと、お客様の「返信」がそのアドレスに届く。
export async function sendConfirmationMail(
  to: string,
  subject: string,
  text: string,
  replyTo?: string
): Promise<boolean> {
  return sendMail(to, subject, text, replyTo);
}
