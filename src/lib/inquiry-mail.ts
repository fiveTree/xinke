import { getSiteConfig } from './site-config';

/**
 * 询盘邮件通知模块：通过 Resend API 发送。
 * - notifyInquiry：询盘提交后异步调用（提醒管理员 + 客户回执）
 * - sendTestEmail：后台「发送测试邮件」按钮
 *
 * 依赖环境变量：
 * - RESEND_API_KEY    必填，Resend 平台生成
 * - RESEND_FROM_EMAIL 选填，发件人（默认 inquiry@xinkepelletmill.com，需在 Resend 验证该域名）
 * 未配置 RESEND_API_KEY 时静默跳过（仅日志），不影响询盘入库。
 */

export interface InquiryRecord {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  message: string;
}

const RESEND_API = 'https://api.resend.com/emails';

function fromEmail(): string {
  return process.env.RESEND_FROM_EMAIL || 'inquiry@xinkepelletmill.com';
}

function esc(v: string): string {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

interface SendResult {
  ok: boolean;
  skipped?: boolean;
  error?: string;
}

async function sendViaResend(payload: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('[inquiry-mail] RESEND_API_KEY 未配置，跳过邮件发送');
    return { ok: false, skipped: true };
  }
  try {
    const res = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail(),
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error('[inquiry-mail] Resend 发送失败', res.status, text.slice(0, 500));
      return { ok: false, error: `Resend ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error('[inquiry-mail] Resend 调用异常:', err);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/** 管理员提醒邮件（中文外壳 + 客户英文信息），品牌 HTML 模板 */
function buildNotifyHtml(r: InquiryRecord): string {
  const rows = [
    ['姓名', r.name],
    ['Email', r.email],
    ['电话', r.phone || '—'],
    ['国家/地区', r.country || '—'],
    ['留言', r.message],
  ]
    .map(
      ([k, v]) =>
        `<tr>
          <td style="padding:10px 16px;border-bottom:1px solid #E6EDE5;background:#F4F7F3;font-weight:600;color:#0D3B2C;white-space:nowrap;vertical-align:top;">${esc(k)}</td>
          <td style="padding:10px 16px;border-bottom:1px solid #E6EDE5;color:#17211B;vertical-align:top;word-break:break-word;">${esc(v)}</td>
        </tr>`,
    )
    .join('');

  return `<div style="margin:0;padding:0;background:#F4F7F3;font-family:Arial,'Microsoft YaHei',sans-serif;">
    <div style="max-width:600px;margin:0 auto;padding:24px;">
      <div style="background:#18614D;padding:20px 28px;border-top:4px solid #E8A319;">
        <p style="margin:0;color:#fff;font-size:20px;font-weight:bold;">新询盘提醒 · New Inquiry</p>
        <p style="margin:6px 0 0;color:#D9E2DA;font-size:13px;">xinkepelletmill.com</p>
      </div>
      <div style="background:#ffffff;border:1px solid #D9E2DA;border-top:none;padding:8px 0;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.6;">
          ${rows}
        </table>
      </div>
      <div style="background:#ffffff;padding:18px 28px 26px;border:1px solid #D9E2DA;border-top:none;">
        <p style="margin:0;font-size:14px;color:#17211B;">
          前往后台「询盘管理」处理：<a href="https://www.xinkepelletmill.com/admin/inquiries" style="color:#18614D;font-weight:bold;">点击查看询盘详情</a>
        </p>
      </div>
    </div>
  </div>`;
}

/** 客户回执邮件（英文，外贸场景），可自定义正文模板 */
function buildReceiptHtml(r: InquiryRecord, customText: string): string {
  const name = r.name.trim() || 'there';
  let body =
    customText ||
    `Thank you for reaching out to XINKE Heavy Industry.

Your inquiry has been received, and our team will respond to you by email within 24 hours (Monday-Saturday, Beijing time).

If you need any additional documents, such as the quotation or the product catalog, feel free to reply to this email directly.`;

  body = body.replace(/{customerName}/g, name).replace(/\n/g, '<br/>');

  return `<div style="margin:0;padding:0;background:#F4F7F3;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:600px;margin:0 auto;padding:24px;">
      <div style="background:#18614D;padding:20px 28px;border-top:4px solid #E8A319;">
        <p style="margin:0;color:#fff;font-size:20px;font-weight:bold;">Thank you for your inquiry</p>
        <p style="margin:6px 0 0;color:#D9E2DA;font-size:13px;">XINKE Heavy Industry · Zhengzhou, China</p>
      </div>
      <div style="background:#ffffff;border:1px solid #D9E2DA;border-top:none;padding:28px;font-size:14px;line-height:1.8;color:#17211B;">
        <p>Dear ${esc(name)},</p>
        <p>${body}</p>
        <p style="margin-top:24px;padding-top:16px;border-top:1px solid #E6EDE5;font-size:13px;color:#5b6b62;">
          Tel / WhatsApp: +86 189 3785 0121<br/>
          Email: llcz2025@gmail.com<br/>
          www.xinkepelletmill.com
        </p>
      </div>
    </div>
  </div>`;
}

/**
 * 询盘提交后触发：向管理员发送提醒 + 向客户发送回执。
 * 内部全部容错，任何失败仅记日志，绝不抛出（不影响询盘主流程）。
 */
export async function notifyInquiry(record: InquiryRecord): Promise<void> {
  try {
    const cfg = await getSiteConfig();

    // 1) 管理员提醒（多收件人）
    for (const email of cfg.inquiry_notify_emails) {
      await sendViaResend({
        to: email,
        subject: `【XINKE 新询盘】${record.name} · ${record.country || 'Unknown'}`,
        html: buildNotifyHtml(record),
      });
    }

    // 2) 客户回执
    if (cfg.inquiry_receipt_enabled) {
      await sendViaResend({
        to: record.email,
        subject: 'Thank you for your inquiry - XINKE Heavy Industry',
        html: buildReceiptHtml(record, cfg.inquiry_receipt_text),
      });
    }
  } catch (err) {
    console.error('[inquiry-mail] notifyInquiry failed:', err);
  }
}

/** 后台「发送测试邮件」：发到指定邮箱，返回可展示结果 */
export async function sendTestEmail(to: string): Promise<{ ok: boolean; message: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, message: '未配置 RESEND_API_KEY，请先在 Vercel 环境变量中添加后重新部署' };
  }
  const result = await sendViaResend({
    to,
    subject: '【XINKE】测试邮件 · Test Email',
    html: buildNotifyHtml({ name: 'Test', email: to, phone: '', country: 'CN', message: '这是一封测试邮件，用于确认询盘邮件提醒功能正常。' }),
  });
  if (result.ok) return { ok: true, message: `已发送到 ${to}，请查收邮箱（含垃圾箱）` };
  if (result.skipped) return { ok: false, message: 'RESEND_API_KEY 未配置' };
  return { ok: false, message: `发送失败：${result.error}。常见原因：发件域名未在 Resend 验证 / 发件人地址不正确` };
}