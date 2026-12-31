import type { RequestHandler } from './$types';
import { getEnvVar, getKvNamespace, type KVNamespaceLike } from '#lib/server/polar.ts';

const VALID_TARGETS = [
	'windows-x64',
	'windows-arm64',
	'macos-arm64',
	'macos-x64',
	'linux-x64',
	'linux-arm64'
] as const;
type DownloadTarget = (typeof VALID_TARGETS)[number];

const TARGET_ENV_KEYS: Record<DownloadTarget, string> = {
	'windows-x64': 'DOWNLOAD_URL_WINDOWS_X64',
	'windows-arm64': 'DOWNLOAD_URL_WINDOWS_ARM64',
	'macos-arm64': 'DOWNLOAD_URL_MACOS_ARM64',
	'macos-x64': 'DOWNLOAD_URL_MACOS_X64',
	'linux-x64': 'DOWNLOAD_URL_LINUX_X64',
	'linux-arm64': 'DOWNLOAD_URL_LINUX_ARM64'
};

const DEFAULT_URLS: Partial<Record<DownloadTarget, string>> = {
	'windows-x64': 'https://releases.komma.so/v0.1.1/Komma-Setup-windows-x64.exe',
	'windows-arm64': 'https://releases.komma.so/v0.1.1/Komma-Setup-windows-arm64.exe',
	'macos-arm64': 'https://releases.komma.so/v0.1.1/Komma-macos-arm64.dmg',
	'linux-x64': 'https://releases.komma.so/v0.1.1/Komma-linux-x64.tar.gz',
	'linux-arm64': 'https://releases.komma.so/v0.1.1/Komma-linux-arm64.tar.gz'
};

function isValidTarget(value: string): value is DownloadTarget {
	return (VALID_TARGETS as readonly string[]).includes(value);
}

async function incrementKey(kv: KVNamespaceLike, key: string): Promise<void> {
	const current = await kv.get(key);
	const next = (Number.parseInt(current ?? '0', 10) || 0) + 1;
	await kv.put(key, String(next));
}

/**
 * Privacy-first server-side download tracker + redirect.
 * Counts aggregate downloads per platform and per day in Cloudflare KV (no IPs or PII stored),
 * then 302-redirects to the hosted installer binary on releases.komma.so.
 */
export const GET: RequestHandler = async ({ params, platform }) => {
	const target = (params.target ?? '').toLowerCase();
	if (!isValidTarget(target)) {
		return Response.json(
			{ error: `Unknown download target. Expected one of: ${VALID_TARGETS.join(', ')}` },
			{ status: 400 }
		);
	}

	const installerUrl = (await getEnvVar(platform, TARGET_ENV_KEYS[target])) ?? DEFAULT_URLS[target];
	if (!installerUrl) {
		return Response.json(
			{ error: 'Installer for this architecture is not available yet.' },
			{ status: 503 }
		);
	}

	const kv = await getKvNamespace(platform, 'KOMMA_TRIALS');
	if (kv) {
		const today = new Date().toISOString().slice(0, 10);
		await Promise.allSettled([
			incrementKey(kv, 'downloads:v1:total'),
			incrementKey(kv, `downloads:v1:target:${target}`),
			incrementKey(kv, `downloads:v1:day:${today}`)
		]);
	}

	return new Response(null, {
		status: 302,
		headers: {
			Location: installerUrl,
			'Cache-Control': 'no-store'
		}
	});
};
