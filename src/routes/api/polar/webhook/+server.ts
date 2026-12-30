import { webhooks } from '@polar-sh/sdk/2026-10';
import type { RequestHandler } from './$types';
import { getEnvVar, getPolarClient } from '#lib/server/polar.ts';

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function buildReceiptEmailHtml(params: {
	licenseKey: string;
	receiptNumber: string;
	customerEmail: string;
	dateStr: string;
}): string {
	const key = escapeHtml(params.licenseKey);
	const receiptNo = escapeHtml(params.receiptNumber);
	const email = escapeHtml(params.customerEmail);
	const dateStr = escapeHtml(params.dateStr);

	return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Your Komma License Key</title>
</head>
<body style="margin:0;padding:36px 16px;background-color:#f6f6f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#141413;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#fefdf9;border:1px solid #e4e3dc;border-radius:20px;overflow:hidden;">
    <tr>
      <td style="padding:38px 38px 32px;">
        <p style="margin:0 0 32px;font-size:13px;line-height:1.6;color:#6e6e68;">
          Thank you for supporting independent, offline-first software. Your license covers up to 2 personal computers across Windows and macOS.
        </p>

        <h1 style="margin:0 0 26px;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:400;line-height:1.08;letter-spacing:-0.025em;color:#141413;">
          Thank you for<br />purchasing Komma.
        </h1>

        <div style="border-top:1px dashed #141413;margin:24px 0 18px;"></div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:14px;">
          <tr>
            <td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:600;letter-spacing:0.04em;color:#141413;">
              RECEIPT N&ordm; ${receiptNo}
            </td>
            <td align="right" style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:600;letter-spacing:0.08em;color:#5b9949;">
              ACTIVATED
            </td>
          </tr>
        </table>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.75;">
          <tr>
            <td width="78" style="color:#141413;font-weight:600;letter-spacing:0.03em;">ITEM</td>
            <td style="color:#2b2b29;">Komma Desktop &middot; License key</td>
          </tr>
          <tr>
            <td width="78" style="color:#141413;font-weight:600;letter-spacing:0.03em;">TOTAL</td>
            <td style="color:#2b2b29;">$39.00 USD</td>
          </tr>
          <tr>
            <td width="78" style="color:#141413;font-weight:600;letter-spacing:0.03em;">DATE</td>
            <td style="color:#2b2b29;">${dateStr}</td>
          </tr>
          <tr>
            <td width="78" style="color:#141413;font-weight:600;letter-spacing:0.03em;">SEATS</td>
            <td style="color:#2b2b29;">2 personal computers (Windows &amp; macOS)</td>
          </tr>
          <tr>
            <td width="78" style="color:#141413;font-weight:600;letter-spacing:0.03em;">EMAIL</td>
            <td style="color:#2b2b29;">${email}</td>
          </tr>
        </table>

        <div style="margin:22px 0 0;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:600;letter-spacing:0.04em;color:#141413;margin-bottom:6px;">
            LICENSE KEY
          </div>
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:15px;font-weight:600;letter-spacing:0.04em;color:#2b2b29;word-break:break-all;">
            ${key}
          </div>
        </div>

        <div style="border-top:1px dashed #141413;margin:24px 0 22px;"></div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <a href="https://komma.so/download" style="display:inline-block;padding:10px 20px;background-color:#9fd2ed;color:#141413;text-decoration:none;font-size:14px;font-weight:500;border-radius:12px;">
                Download Komma
              </a>
            </td>
          </tr>
        </table>

        <p style="margin:20px 0 0;text-align:center;font-size:12px;line-height:1.5;color:#888882;">
          Need help? Reply to this email or contact <a href="mailto:support@komma.so" style="color:#141413;text-decoration:underline;">support@komma.so</a>.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendLicenseEmailViaResend(
	resendApiKey: string,
	to: string,
	licenseKey: string,
	receiptNumber: string
) {
	const dateStr = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	}).format(new Date());

	const html = buildReceiptEmailHtml({
		licenseKey,
		receiptNumber,
		customerEmail: to,
		dateStr
	});

	const resp = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${resendApiKey}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			from: 'Komma <billing@komma.so>',
			reply_to: 'support@komma.so',
			to: [to],
			subject: 'Your Komma license key',
			html
		})
	});

	if (!resp.ok) {
		const errText = await resp.text().catch(() => '');
		console.error('Resend email delivery failed:', resp.status, errText);
	}
}

export const POST: RequestHandler = async ({ request, platform }) => {
	const webhookSecret = await getEnvVar(platform, 'POLAR_WEBHOOK_SECRET');
	if (!webhookSecret) {
		return Response.json({ error: 'POLAR_WEBHOOK_SECRET not configured' }, { status: 500 });
	}

	const body = await request.text();
	const headers = {
		'webhook-id': request.headers.get('webhook-id') ?? '',
		'webhook-timestamp': request.headers.get('webhook-timestamp') ?? '',
		'webhook-signature': request.headers.get('webhook-signature') ?? ''
	};

	let event: webhooks.WebhookPayload;
	try {
		event = await webhooks.validateEvent(body, headers, webhookSecret);
	} catch (error) {
		if (error instanceof webhooks.PolarWebhookVerificationError) {
			return Response.json({ received: false }, { status: 403 });
		}
		if (error instanceof webhooks.PolarWebhookUnknownTypeError) {
			return Response.json({ received: true }, { status: 202 });
		}
		if (error instanceof webhooks.PolarWebhookError) {
			return Response.json({ received: false }, { status: 400 });
		}
		throw error;
	}

	if (event.type === 'benefit_grant.created') {
		const resendApiKey = await getEnvVar(platform, 'RESEND_API_KEY');
		if (resendApiKey) {
			const grant = event.data as unknown as {
				id?: string;
				customer?: { email?: string | null };
				properties?: { license_key_id?: string; display_key?: string };
			};
			const customerEmail = grant.customer?.email ?? null;
			const licenseKeyId = grant.properties?.license_key_id;
			let fullKey: string | null = null;

			if (licenseKeyId) {
				try {
					const polar = await getPolarClient(platform);
					const lk = (await (
						polar as unknown as {
							licenseKeys: { get: (id: string) => Promise<{ key?: string }> };
						}
					).licenseKeys.get(licenseKeyId)) as { key?: string };
					if (typeof lk?.key === 'string') {
						fullKey = lk.key;
					}
				} catch (err) {
					console.error('Failed to fetch full Polar license key:', err);
				}
			}

			if (customerEmail && fullKey) {
				const receiptNumber = (grant.id ?? '000001')
					.replace(/[^a-zA-Z0-9]/g, '')
					.toUpperCase()
					.slice(-6)
					.padStart(6, '0');
				await sendLicenseEmailViaResend(resendApiKey, customerEmail, fullKey, receiptNumber);
			}
		}
	}

	return Response.json({ received: true }, { status: 202 });
};
