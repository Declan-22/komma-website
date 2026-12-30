import { createPolar, type Environment } from '@polar-sh/sdk/2026-10';

export const POLAR_ORGANIZATION_ID = '97567633-8b51-41a5-9259-55a928d0a294';

export function getEnvVar(platform: App.Platform | undefined, key: string): string | undefined {
	const fromPlatform = platform?.env?.[key as keyof NonNullable<App.Platform['env']>];
	if (typeof fromPlatform === 'string' && fromPlatform.trim().length > 0) {
		return fromPlatform.trim();
	}
	const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
	const fromProcess = proc?.env?.[key];
	if (typeof fromProcess === 'string' && fromProcess.trim().length > 0) {
		return fromProcess.trim();
	}
	return undefined;
}

export function getPolarClient(platform: App.Platform | undefined) {
	const accessToken = getEnvVar(platform, 'POLAR_ACCESS_TOKEN');
	if (!accessToken) {
		throw new Error('POLAR_ACCESS_TOKEN is required');
	}

	const environment = (getEnvVar(platform, 'POLAR_ENVIRONMENT') as Environment | undefined) || 'production';

	return createPolar({
		accessToken,
		environment
	});
}
