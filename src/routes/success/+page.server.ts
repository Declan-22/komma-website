import type { PageServerLoad } from './$types';
import { getEnvVar, getPolarClient, POLAR_ORGANIZATION_ID } from '#lib/server/polar.ts';

export interface ReceiptData {
	checkoutId: string | null;
	receiptNumber: string;
	customerEmail: string | null;
	amountFormatted: string;
	currency: string;
	dateFormatted: string;
	status: 'paid' | 'pending' | 'preview';
}

export interface LicenseDetails {
	licenseKey: string | null;
	activationsLimit: number;
}

const DEFAULT_ACTIVATIONS_LIMIT = 2;
const MAX_LICENSE_KEY_LOOKUPS = 5;

function emptyLicensePromise(): Promise<LicenseDetails> {
	return Promise.resolve({
		licenseKey: null,
		activationsLimit: DEFAULT_ACTIVATIONS_LIMIT
	});
}

const CHECKOUT_ID_UUID_RE =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidCheckoutId(value: string): boolean {
	return CHECKOUT_ID_UUID_RE.test(value);
}

function formatReceiptNumber(id: string): string {
	const cleaned = id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
	return cleaned.slice(-6).padStart(6, '0');
}

function formatAmount(cents: number | null | undefined, currency: string): string {
	const value = typeof cents === 'number' ? cents / 100 : 39;
	try {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: currency.toUpperCase()
		}).format(value);
	} catch {
		return `$${value.toFixed(2)}`;
	}
}

function extractLicenseKeyId(properties: unknown): string | null {
	if (
		properties &&
		typeof properties === 'object' &&
		'license_key_id' in properties &&
		typeof properties.license_key_id === 'string' &&
		properties.license_key_id.length > 0
	) {
		return properties.license_key_id;
	}
	return null;
}

async function resolveLicenseDetails(
	polar: Awaited<ReturnType<typeof getPolarClient>>,
	platform: App.Platform | undefined,
	customerId: string
): Promise<LicenseDetails> {
	try {
		const orgId = (await getEnvVar(platform, 'POLAR_ORGANIZATION_ID')) ?? POLAR_ORGANIZATION_ID;
		const grantsResp = await polar.benefitGrants.list({
			organization_id: orgId,
			customer_id: customerId,
			is_granted: true,
			limit: MAX_LICENSE_KEY_LOOKUPS
		});

		const seenIds = new Set<string>();
		const candidateIds: string[] = [];
		for (const grant of grantsResp.items ?? []) {
			if (grant.customer_id !== customerId || !grant.is_granted || grant.is_revoked) {
				continue;
			}
			const licenseKeyId = extractLicenseKeyId(grant.properties);
			if (!licenseKeyId || seenIds.has(licenseKeyId)) {
				continue;
			}
			seenIds.add(licenseKeyId);
			candidateIds.push(licenseKeyId);
			if (candidateIds.length >= MAX_LICENSE_KEY_LOOKUPS) {
				break;
			}
		}

		if (candidateIds.length === 0) {
			return { licenseKey: null, activationsLimit: DEFAULT_ACTIVATIONS_LIMIT };
		}

		const settled = await Promise.allSettled(
			candidateIds.map((licenseKeyId) => polar.licenseKeys.get(licenseKeyId))
		);

		for (const outcome of settled) {
			if (outcome.status !== 'fulfilled') {
				continue;
			}
			const lk = outcome.value;
			if (
				lk.customer_id === customerId &&
				lk.organization_id === orgId &&
				typeof lk.key === 'string' &&
				lk.key.length > 0
			) {
				const activationsLimit =
					typeof lk.limit_activations === 'number' && lk.limit_activations > 0
						? lk.limit_activations
						: DEFAULT_ACTIVATIONS_LIMIT;
				return {
					licenseKey: lk.key,
					activationsLimit
				};
			}
		}

		return { licenseKey: null, activationsLimit: DEFAULT_ACTIVATIONS_LIMIT };
	} catch (err) {
		console.error('Failed to resolve Polar license key:', err);
		return { licenseKey: null, activationsLimit: DEFAULT_ACTIVATIONS_LIMIT };
	}
}

export const load: PageServerLoad = async ({
	url,
	platform,
	setHeaders
}): Promise<{ receipt: ReceiptData; license: Promise<LicenseDetails> }> => {
	setHeaders({
		'Cache-Control': 'no-store',
		'Referrer-Policy': 'no-referrer'
	});

	const checkoutId = url.searchParams.get('checkout_id');
	const nowFormatted = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	}).format(new Date());

	if (!checkoutId) {
		return {
			receipt: {
				checkoutId: null,
				receiptNumber: '000001',
				customerEmail: null,
				amountFormatted: '$39.00',
				currency: 'USD',
				dateFormatted: nowFormatted,
				status: 'preview'
			},
			license: emptyLicensePromise()
		};
	}

	const fallbackReceipt: ReceiptData = {
		checkoutId,
		receiptNumber: formatReceiptNumber(checkoutId),
		customerEmail: null,
		amountFormatted: '$39.00',
		currency: 'USD',
		dateFormatted: nowFormatted,
		status: 'pending'
	};

	if (!isValidCheckoutId(checkoutId)) {
		return { receipt: fallbackReceipt, license: emptyLicensePromise() };
	}

	const accessToken = await getEnvVar(platform, 'POLAR_ACCESS_TOKEN');
	if (!accessToken) {
		return { receipt: fallbackReceipt, license: emptyLicensePromise() };
	}

	try {
		const polar = await getPolarClient(platform);
		const checkout = await polar.checkouts.get(checkoutId);

		const customerEmail =
			typeof checkout.customer_email === 'string' ? checkout.customer_email : null;
		const customerId =
			typeof checkout.customer_id === 'string' ? checkout.customer_id : null;
		const currency =
			typeof checkout.currency === 'string' ? checkout.currency.toUpperCase() : 'USD';
		const amount =
			typeof checkout.total_amount === 'number'
				? checkout.total_amount
				: typeof checkout.amount === 'number'
					? checkout.amount
					: 3900;
		const checkoutStatus = typeof checkout.status === 'string' ? checkout.status : '';
		const isPaid = checkoutStatus === 'succeeded' || checkoutStatus === 'confirmed';

		const license =
			isPaid && customerId
				? resolveLicenseDetails(polar, platform, customerId)
				: emptyLicensePromise();

		return {
			receipt: {
				checkoutId,
				receiptNumber: formatReceiptNumber(checkoutId),
				customerEmail,
				amountFormatted: formatAmount(amount, currency),
				currency,
				dateFormatted: nowFormatted,
				status: isPaid ? 'paid' : 'pending'
			},
			license
		};
	} catch (err) {
		console.error('Failed to load Polar checkout receipt:', err);
		return { receipt: fallbackReceipt, license: emptyLicensePromise() };
	}
};
