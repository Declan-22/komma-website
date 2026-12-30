import { createPolar, type Environment } from '@polar-sh/sdk/2026-10';

export const POLAR_ORGANIZATION_ID = '97567633-8b51-41a5-9259-55a928d0a294';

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

export interface KVNamespaceLike {
	get(key: string): Promise<string | null>;
	put(key: string, value: string): Promise<void>;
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
