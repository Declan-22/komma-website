import { getRateLimiter } from '#lib/server/polar.ts';

export interface RateLimitPolicy {
	binding: 'TRIAL_RATE_LIMITER' | 'DOWNLOAD_RATE_LIMITER' | 'CHECKOUT_RATE_LIMITER';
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

export function getClientIp(request: Request, fallbackAddress?: string): string {
	const cfIp = request.headers.get('cf-connecting-ip')?.trim();
	if (cfIp) {
		return cfIp;
	}

	const forwardedFor = request.headers.get('x-forwarded-for');
	if (forwardedFor) {
		const first = forwardedFor.split(',')[0]?.trim();
		if (first) {
			return first;
		}
	}

	const fallback = fallbackAddress?.trim();
	return fallback || 'unknown';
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
	const clientIp = getClientIp(request, fallbackAddress);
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
