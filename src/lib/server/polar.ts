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

interface CloudflareWorkersModule {
	env?: Record<string, unknown>;
	waitUntil?: (promise: Promise<unknown>) => void;
}

let cfWorkersPromise: Promise<CloudflareWorkersModule | undefined> | null = null;

async function getCloudflareWorkers(): Promise<CloudflareWorkersModule | undefined> {
	if (!cfWorkersPromise) {
		cfWorkersPromise = (async () => {
			try {
				const specifier = 'cloudflare:workers';
				return (await import(/* @vite-ignore */ specifier)) as CloudflareWorkersModule;
			} catch {
				return undefined;
			}
		})();
	}
	return cfWorkersPromise;
}

async function getCloudflareEnv(): Promise<Record<string, unknown> | undefined> {
	const mod = await getCloudflareWorkers();
	return mod?.env;
}

export async function runInBackground(
	platform: App.Platform | undefined,
	task: () => Promise<unknown>
): Promise<void> {
	const runTask = (): Promise<void> =>
		Promise.resolve()
			.then(task)
			.then(
				() => undefined,
				(err) => {
					console.error('Background task failed unexpectedly:', err);
				}
			);

	if (typeof platform?.ctx?.waitUntil === 'function') {
		platform.ctx.waitUntil(runTask());
		return;
	}

	const cfWorkers = await getCloudflareWorkers();
	if (typeof cfWorkers?.waitUntil === 'function') {
		cfWorkers.waitUntil(runTask());
		return;
	}

	await runTask();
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
		| 'STATS_RATE_LIMITER'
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
