import type { RequestHandler } from './$types';
import { getAnalyticsEngineDataset, getEnvVar } from '#lib/server/polar.ts';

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

async function resolveDownloadRedirect(
	params: { target?: string },
	platform: App.Platform | undefined
): Promise<{ target: DownloadTarget; installerUrl: string } | Response> {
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

	return { target, installerUrl };
}

function redirectResponse(installerUrl: string): Response {
	return new Response(null, {
		status: 302,
		headers: {
			Location: installerUrl,
			'Cache-Control': 'no-store'
		}
	});
}

/**
 * HEAD handler for link checkers and browser preflight probes.
 * Validates the target and returns the 302 redirect headers without recording download telemetry.
 */
export const HEAD: RequestHandler = async ({ params, platform }) => {
	const resolved = await resolveDownloadRedirect(params, platform);
	if (resolved instanceof Response) {
		return resolved;
	}

	return redirectResponse(resolved.installerUrl);
};

/**
 * Privacy-first server-side download tracker + redirect.
 * Records aggregate download events per platform and day in Cloudflare Workers Analytics Engine
 * (no IPs or PII stored), then 302-redirects to the hosted installer binary on releases.komma.so.
 */
export const GET: RequestHandler = async ({ params, platform, request }) => {
	const resolved = await resolveDownloadRedirect(params, platform);
	if (resolved instanceof Response) {
		return resolved;
	}

	if (request?.method !== 'HEAD') {
		try {
			const analytics = await getAnalyticsEngineDataset(platform, 'DOWNLOAD_ANALYTICS');
			if (analytics) {
				const today = new Date().toISOString().slice(0, 10);
				analytics.writeDataPoint({
					blobs: [resolved.target, today],
					doubles: [1],
					indexes: [resolved.target]
				});
			}
		} catch (err) {
			console.error('Failed to record download telemetry:', err);
			// Never block installer redirects if telemetry fails.
		}
	}

	return redirectResponse(resolved.installerUrl);
};
