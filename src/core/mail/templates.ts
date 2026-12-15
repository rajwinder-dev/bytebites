export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export function buildPasswordResetEmail(params: {
  username: string;
  resetUrl: string;
  expiresMinutes?: number;
}): EmailTemplate {
  const { username, resetUrl, expiresMinutes = 60 } = params;

  return {
    subject: "Reset your ByteBites password",
    text: `Hi ${username || "there"},

We received a request to reset your ByteBites password.
Open the link below to choose a new password (valid for ${expiresMinutes} minutes):

${resetUrl}

If you didn't request this, you can safely ignore this email.

— The ByteBites Team`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1f2937; background: #faf9f6; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #ea580c;">ByteBites Password Reset</h2>
        <p style="margin: 0 0 16px; line-height: 1.6;">Hi <strong>${escapeHtml(username || "Chef")}</strong>,</p>
        <p style="margin: 0 0 20px; line-height: 1.6;">
          We received a request to reset your password. Click the button below to set a new password.
          This link expires in <strong>${expiresMinutes} minutes</strong>.
        </p>
        <a href="${escapeHtml(resetUrl)}" style="display: inline-block; padding: 12px 24px; background: #ea580c; color: #ffffff; text-decoration: none; font-weight: 600; border-radius: 8px;">
          Reset Password
        </a>
        <p style="margin: 20px 0 8px; font-size: 13px; color: #6b7280; word-break: break-all;">
          Or copy and paste this link into your browser:<br />
          ${escapeHtml(resetUrl)}
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="margin: 0; font-size: 12px; color: #9ca3af;">
          If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  };
}

export function buildWelcomeEmail(params: {
  username: string;
  appUrl: string;
}): EmailTemplate {
  const { username, appUrl } = params;

  return {
    subject: "Welcome to ByteBites!",
    text: `Hi ${username || "Chef"},

Welcome to ByteBites! You've received 25 starter AI credits so you can start generating recipes, planning your weekly meals, and building smart shopping lists right away.

Explore now: ${appUrl}

— The ByteBites Team`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1f2937; background: #faf9f6; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #ea580c;">Welcome to ByteBites!</h2>
        <p style="margin: 0 0 16px; line-height: 1.6;">Hi <strong>${escapeHtml(username || "Chef")}</strong>,</p>
        <p style="margin: 0 0 20px; line-height: 1.6;">
          Your account is ready with <strong>25 starter AI credits</strong>. Discover recipes, generate custom dishes with AI, plan your week, and organize your shopping list.
        </p>
        <a href="${escapeHtml(appUrl)}" style="display: inline-block; padding: 12px 24px; background: #ea580c; color: #ffffff; text-decoration: none; font-weight: 600; border-radius: 8px;">
          Open ByteBites
        </a>
      </div>
    `,
  };
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
