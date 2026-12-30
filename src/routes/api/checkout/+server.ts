import type { RequestHandler } from './$types';
import { getEnvVar, getPolarClient } from '#lib/server/polar.ts';

export const GET: RequestHandler = async ({ request, platform }) => {
	const url = new URL(request.url);
	const queryProducts = url.searchParams.getAll('products').filter(Boolean);
	const defaultProductId =
		(await getEnvVar(platform, 'POLAR_PRODUCT_ID')) ?? '5fa4f9c1-eee7-4c39-8dae-c9273fa911c8';
	const products = queryProducts.length > 0 ? queryProducts : [defaultProductId];

	if (products.length === 0) {
		return Response.json(
			{
				error:
					'Polar checkout is not configured yet. Set POLAR_PRODUCT_ID (or pass ?products=<id>) in environment variables.'
			},
			{ status: 503 }
		);
	}

	const ipAddress =
		request.headers.get('cf-connecting-ip') ??
		request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
		request.headers.get('x-real-ip') ??
		undefined;

	const origin = url.origin;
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
			customer_ip_address: ipAddress,
			discount_id: url.searchParams.get('discount_id') ?? undefined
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
