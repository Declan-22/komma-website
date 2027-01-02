// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
interface CloudflareKVPutOptions {
	expiration?: number;
	expirationTtl?: number;
}

interface CloudflareKV {
	get(key: string): Promise<string | null>;
	put(key: string, value: string, options?: CloudflareKVPutOptions): Promise<void>;
}

interface CloudflareRateLimitResult {
	success: boolean;
}

interface CloudflareRateLimiter {
	limit(options: { key: string }): Promise<CloudflareRateLimitResult>;
}

interface CloudflareAnalyticsEngineDataPoint {
	blobs?: string[];
	doubles?: number[];
	indexes?: string[];
}

interface CloudflareAnalyticsEngineDataset {
	writeDataPoint(event?: CloudflareAnalyticsEngineDataPoint): void;
}

declare global {
	interface Window {
		dataLayer?: Record<string, unknown>[];
	}

	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		interface Platform {
			env?: {
				SITE_ORIGIN?: string;
				POLAR_ACCESS_TOKEN?: string;
				POLAR_PRODUCT_ID?: string;
				POLAR_ENVIRONMENT?: string;
				POLAR_ORGANIZATION_ID?: string;
				POLAR_WEBHOOK_SECRET?: string;
				RESEND_API_KEY?: string;
				KOMMA_TRIAL_SECRET?: string;
				KOMMA_TRIALS?: CloudflareKV;
				TRIAL_RATE_LIMITER?: CloudflareRateLimiter;
				DOWNLOAD_RATE_LIMITER?: CloudflareRateLimiter;
				CHECKOUT_RATE_LIMITER?: CloudflareRateLimiter;
				SUCCESS_RATE_LIMITER?: CloudflareRateLimiter;
				STATS_RATE_LIMITER?: CloudflareRateLimiter;
				DOWNLOAD_ANALYTICS?: CloudflareAnalyticsEngineDataset;
				STATS_SECRET?: string;
				CF_ACCOUNT_ID?: string;
				CF_ANALYTICS_API_TOKEN?: string;
				DOWNLOAD_ANALYTICS_DATASET?: string;
				TRUSTED_PROXY_HOPS?: string;
			};
			ctx?: {
				waitUntil(promise: Promise<unknown>): void;
			};
		}
	}
}

export {};
