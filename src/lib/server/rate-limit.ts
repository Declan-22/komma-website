import { getEnvVar, getRateLimiter, isCloudflareRuntime } from '#lib/server/polar.ts';

export interface RateLimitPolicy {
	binding:
		| 'TRIAL_RATE_LIMITER'
		| 'DOWNLOAD_RATE_LIMITER'
		| 'CHECKOUT_RATE_LIMITER'
		| 'SUCCESS_RATE_LIMITER'
		| 'STATS_RATE_LIMITER';
	bucket: string;
	limit: number;
	periodSecs: number;
}

export const RATE_LIMIT_POLICIES = {
	trial: {
		binding: 'TRIAL_RATE_LIMITER',
		bucket: 'trial',
		limit: 10,
		periodSecs: 60
	},
	download: {
		binding: 'DOWNLOAD_RATE_LIMITER',
		bucket: 'download',
		limit: 30,
		periodSecs: 60
	},
	checkout: {
		binding: 'CHECKOUT_RATE_LIMITER',
		bucket: 'checkout',
		limit: 10,
		periodSecs: 60
	},
	success: {
		binding: 'SUCCESS_RATE_LIMITER',
		bucket: 'success',
		limit: 20,
		periodSecs: 60
	},
	stats: {
		binding: 'STATS_RATE_LIMITER',
		bucket: 'stats',
		limit: 10,
		periodSecs: 60
	}
} as const satisfies Record<string, RateLimitPolicy>;

interface WindowCounter {
	count: number;
	resetAtMs: number;
}

const MAX_IN_MEMORY_BUCKETS = 10_000;
const inMemoryBuckets = new Map<string, WindowCounter>();

export function resetInMemoryRateLimiter(): void {
	inMemoryBuckets.clear();
}

export interface GetClientIpOptions {
	platform?: App.Platform;
	trustCloudflareHeaders?: boolean;
	trustedProxyHops?: number;
}

export function parseTrustedProxyHops(value: string | number | undefined): number {
	if (typeof value === 'number') {
		return Number.isSafeInteger(value) && value > 0 ? value : 0;
	}
	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (!/^\d+$/.test(trimmed)) {
			return 0;
		}
		const parsed = Number.parseInt(trimmed, 10);
		return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
	}
	return 0;
}

export function getClientIp(
	request: Request,
	fallbackAddress?: string,
	options?: GetClientIpOptions
): string {
	const trustCloudflare =
		typeof options?.trustCloudflareHeaders === 'boolean'
			? options.trustCloudflareHeaders
			: Boolean(options?.platform?.env);

	if (trustCloudflare) {
		const cfIp = request.headers.get('cf-connecting-ip')?.trim();
		if (cfIp) {
			return cfIp;
		}
	}

	const trustedProxyHops = parseTrustedProxyHops(
		options?.trustedProxyHops ?? options?.platform?.env?.TRUSTED_PROXY_HOPS
	);
	if (trustedProxyHops > 0) {
		const forwardedFor = request.headers.get('x-forwarded-for');
		if (forwardedFor) {
			const hops = forwardedFor
				.split(',')
				.map((part) => part.trim())
				.filter((part) => part.length > 0);
			if (hops.length >= trustedProxyHops) {
				return hops[hops.length - trustedProxyHops];
			}
		}
	}

	const fallback = fallbackAddress?.trim();
	return fallback || 'unknown';
}

export async function resolveClientIp(
	request: Request,
	platform: App.Platform | undefined,
	fallbackAddress?: string
): Promise<string> {
	const trustCloudflareHeaders = await isCloudflareRuntime(platform);
	const trustedProxyHops = parseTrustedProxyHops(await getEnvVar(platform, 'TRUSTED_PROXY_HOPS'));
	return getClientIp(request, fallbackAddress, {
		platform,
		trustCloudflareHeaders,
		trustedProxyHops
	});
}

function checkInMemoryRateLimit(
	key: string,
	limit: number,
	periodSecs: number,
	nowMs = Date.now()
): { allowed: boolean; retryAfterSecs: number } {
	const windowMs = periodSecs * 1000;

	if (inMemoryBuckets.size >= MAX_IN_MEMORY_BUCKETS) {
		for (const [entryKey, entry] of inMemoryBuckets) {
			if (entry.resetAtMs <= nowMs) {
				inMemoryBuckets.delete(entryKey);
			}
		}
		if (inMemoryBuckets.size >= MAX_IN_MEMORY_BUCKETS) {
			const oldestKey = inMemoryBuckets.keys().next().value;
			if (oldestKey !== undefined) {
				inMemoryBuckets.delete(oldestKey);
			}
		}
	}

	const existing = inMemoryBuckets.get(key);
	if (!existing || existing.resetAtMs <= nowMs) {
		inMemoryBuckets.set(key, { count: 1, resetAtMs: nowMs + windowMs });
		return { allowed: true, retryAfterSecs: periodSecs };
	}

	if (existing.count >= limit) {
		const retryAfterSecs = Math.max(1, Math.ceil((existing.resetAtMs - nowMs) / 1000));
		return { allowed: false, retryAfterSecs };
	}

	existing.count += 1;
	return {
		allowed: true,
		retryAfterSecs: Math.max(1, Math.ceil((existing.resetAtMs - nowMs) / 1000))
	};
}

export interface RateLimitCheckResult {
	allowed: boolean;
	retryAfterSecs: number;
	clientIp: string;
}

export async function checkRateLimit(
	request: Request,
	platform: App.Platform | undefined,
	policy: RateLimitPolicy,
	fallbackAddress?: string
): Promise<RateLimitCheckResult> {
	const clientIp = await resolveClientIp(request, platform, fallbackAddress);
	const limiter = await getRateLimiter(platform, policy.binding);

	if (limiter) {
		try {
			const { success } = await limiter.limit({ key: `${policy.bucket}:${clientIp}` });
			return {
				allowed: success,
				retryAfterSecs: policy.periodSecs,
				clientIp
			};
		} catch (err) {
			console.error(`Rate limiter binding ${policy.binding} failed; falling back to local limiter:`, err);
		}
	}

	const fallback = checkInMemoryRateLimit(
		`${policy.bucket}:${clientIp}`,
		policy.limit,
		policy.periodSecs
	);
	return {
		allowed: fallback.allowed,
		retryAfterSecs: fallback.retryAfterSecs,
		clientIp
	};
}
