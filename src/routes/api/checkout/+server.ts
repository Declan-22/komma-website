import type { RequestHandler } from './$types';
import { getEnvVar, getPolarClient, getSiteOrigin } from '#lib/server/polar.ts';
import { resolveClientIp } from '#lib/server/rate-limit.ts';

export const GET: RequestHandler = async ({ request, platform, getClientAddress }) => {
	const url = new URL(request.url);
	const defaultProductId =
		(await getEnvVar(platform, 'POLAR_PRODUCT_ID')) ?? '5fa4f9c1-eee7-4c39-8dae-c9273fa911c8';
	const products = [defaultProductId];

	if (products.length === 0) {
		return Response.json(
			{
				error: 'Polar checkout is not configured yet. Set POLAR_PRODUCT_ID in environment variables.'
			},
			{ status: 503 }
		);
	}

	let fallbackAddress: string | undefined;
	try {
		fallbackAddress = typeof getClientAddress === 'function' ? getClientAddress() : undefined;
	} catch {
		fallbackAddress = undefined;
	}

	const resolvedIp = await resolveClientIp(request, platform, fallbackAddress);
	const ipAddress = resolvedIp === 'unknown' ? undefined : resolvedIp;

	const origin = await getSiteOrigin(platform);
	const successUrl = `${origin}/success?checkout_id={CHECKOUT_ID}`;
	const returnUrl = `${origin}/pricing`;
	const theme = url.searchParams.get('theme');

	const accessToken = await getEnvVar(platform, 'POLAR_ACCESS_TOKEN');
	if (!accessToken) {
		return Response.json(
			{ error: 'POLAR_ACCESS_TOKEN is not configured in Cloudflare Workers Secrets.' },
			{ status: 503 }
		);
	}

	try {
		const polar = await getPolarClient(platform);
		const checkout = await polar.checkouts.create({
			products,
			success_url: successUrl,
			return_url: returnUrl,
			allow_discount_codes: true,
			customer_email: url.searchParams.get('customer_email') ?? undefined,
			customer_ip_address: ipAddress
		});

		const redirectUrl = new URL(checkout.url);
		if (theme === 'light' || theme === 'dark') {
			redirectUrl.searchParams.set('theme', theme);
		}

		return Response.redirect(redirectUrl.toString(), 302);
	} catch (error) {
		console.error('Polar checkout creation failed:', error);
		return Response.json({ error: 'Unable to create Polar checkout session' }, { status: 500 });
	}
};
