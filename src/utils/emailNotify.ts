export const OWNER_EMAIL = '25090486@vnu.edu.vn';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${OWNER_EMAIL}`;

export interface CommentEmailPayload {
  section: string;
  author: string;
  senderContact?: string;
  rating?: number;
  comment: string;
  createdAt: string;
}

export interface EmailSendResult {
  ok: boolean;
  needsActivation?: boolean;
}

/**
 * Sends a comment/feedback notification directly from the browser to the
 * owner's inbox via FormSubmit (works on static GitHub Pages with no backend).
 * Note: FormSubmit requires one-time activation via a confirmation email on
 * the very first submission.
 */
export async function sendCommentEmail(
  payload: CommentEmailPayload,
): Promise<EmailSendResult> {
  try {
    const body: Record<string, string> = {
      _subject: `[pa with AI] Nhận xét mới — ${payload.section} (${payload.author})`,
      _template: 'table',
      _captcha: 'false',
      'Mục nhận xét': payload.section,
      'Người gửi': payload.author,
      'Email / Liên hệ người gửi': payload.senderContact?.trim() || 'Không cung cấp',
      'Điểm đánh giá': payload.rating ? `${payload.rating} / 5 sao` : '—',
      'Nội dung nhận xét': payload.comment,
      'Thời gian gửi': payload.createdAt,
    };

    if (
      payload.senderContact &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.senderContact.trim())
    ) {
      body._replyto = payload.senderContact.trim();
    }

    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = (await res.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };

    const msg = typeof data.message === 'string' ? data.message.toLowerCase() : '';
    if (msg.includes('activat')) {
      return { ok: true, needsActivation: true };
    }

    const succeeded =
      res.ok && (data.success === true || data.success === 'true' || !data.message);
    return { ok: succeeded };
  } catch {
    return { ok: false };
  }
}
