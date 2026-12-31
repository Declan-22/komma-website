import { createPolar, type Environment } from '@polar-sh/sdk/2026-10';

export const POLAR_ORGANIZATION_ID = '97567633-8b51-41a5-9259-55a928d0a294';
export const SITE_ORIGIN = 'https://komma.so';

const LOCAL_DEV_HOSTS = new Set(['localhost', '127.0.0.1']);

export async function getSiteOrigin(platform: App.Platform | undefined): Promise<string> {
	const configured = await getEnvVar(platform, 'SITE_ORIGIN');
	if (!configured) {
		return SITE_ORIGIN;
	}

	try {
		const parsed = new URL(configured);
		const isHttps = parsed.protocol === 'https:';
		const isLocalHttp = parsed.protocol === 'http:' && LOCAL_DEV_HOSTS.has(parsed.hostname);

		if (
			(isHttps || isLocalHttp) &&
			parsed.origin !== 'null' &&
			!parsed.username &&
			!parsed.password
		) {
			return parsed.origin;
		}
	} catch {
		// Fall through to safe canonical fallback below.
	}

	console.warn(`Invalid SITE_ORIGIN configuration; falling back to ${SITE_ORIGIN}`);
	return SITE_ORIGIN;
}

let cfEnvPromise: Promise<Record<string, unknown> | undefined> | null = null;

async function getCloudflareEnv(): Promise<Record<string, unknown> | undefined> {
	if (!cfEnvPromise) {
		cfEnvPromise = (async () => {
			try {
				const specifier = 'cloudflare:workers';
				const mod = (await import(/* @vite-ignore */ specifier)) as {
					env?: Record<string, unknown>;
				};
				return mod.env;
			} catch {
				return undefined;
			}
		})();
	}
	return cfEnvPromise;
}

export async function isCloudflareRuntime(platform: App.Platform | undefined): Promise<boolean> {
	if (platform?.env) {
		return true;
	}
	return Boolean(await getCloudflareEnv());
}

export async function getEnvVar(
	platform: App.Platform | undefined,
	key: string
): Promise<string | undefined> {
	const fromPlatform = platform?.env?.[key as keyof NonNullable<App.Platform['env']>];
	if (typeof fromPlatform === 'string' && fromPlatform.trim().length > 0) {
		return fromPlatform.trim();
	}

	const cfEnv = await getCloudflareEnv();
	const fromCf = cfEnv?.[key];
	if (typeof fromCf === 'string' && fromCf.trim().length > 0) {
		return fromCf.trim();
	}

	const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
	const fromProcess = proc?.env?.[key];
	if (typeof fromProcess === 'string' && fromProcess.trim().length > 0) {
		return fromProcess.trim();
	}

	return undefined;
}

export interface KVPutOptions {
	expiration?: number;
	expirationTtl?: number;
}

export interface KVNamespaceLike {
	get(key: string): Promise<string | null>;
	put(key: string, value: string, options?: KVPutOptions): Promise<void>;
}

export interface RateLimiterLike {
	limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface AnalyticsEngineDataPoint {
	blobs?: string[];
	doubles?: number[];
	indexes?: string[];
}

export interface AnalyticsEngineDatasetLike {
	writeDataPoint(event?: AnalyticsEngineDataPoint): void;
}

export async function getKvNamespace(
	platform: App.Platform | undefined,
	key: 'KOMMA_TRIALS'
): Promise<KVNamespaceLike | undefined> {
	if (platform?.env?.[key]) {
		return platform.env[key];
	}
	const cfEnv = await getCloudflareEnv();
	const binding = cfEnv?.[key] as KVNamespaceLike | undefined;
	return binding && typeof binding.get === 'function' ? binding : undefined;
}

export async function getRateLimiter(
	platform: App.Platform | undefined,
	key:
		| 'TRIAL_RATE_LIMITER'
		| 'DOWNLOAD_RATE_LIMITER'
		| 'CHECKOUT_RATE_LIMITER'
		| 'SUCCESS_RATE_LIMITER'
): Promise<RateLimiterLike | undefined> {
	if (platform?.env?.[key]) {
		return platform.env[key];
	}
	const cfEnv = await getCloudflareEnv();
	const binding = cfEnv?.[key] as RateLimiterLike | undefined;
	return binding && typeof binding.limit === 'function' ? binding : undefined;
}

export async function getAnalyticsEngineDataset(
	platform: App.Platform | undefined,
	key: 'DOWNLOAD_ANALYTICS'
): Promise<AnalyticsEngineDatasetLike | undefined> {
	if (platform?.env?.[key]) {
		return platform.env[key];
	}
	const cfEnv = await getCloudflareEnv();
	const binding = cfEnv?.[key] as AnalyticsEngineDatasetLike | undefined;
	return binding && typeof binding.writeDataPoint === 'function' ? binding : undefined;
}

export async function getPolarClient(platform: App.Platform | undefined) {
	const accessToken = await getEnvVar(platform, 'POLAR_ACCESS_TOKEN');
	if (!accessToken) {
		throw new Error('POLAR_ACCESS_TOKEN is required');
	}

	const environment =
		((await getEnvVar(platform, 'POLAR_ENVIRONMENT')) as Environment | undefined) || 'production';

	return createPolar({
		accessToken,
		environment
	});
}
