import { RELEASES_BASE_URL, RELEASE_VERSION } from './kommaSpecs.ts';

export type DesktopOs = 'macos' | 'windows' | 'linux';

/** Flip to `true` once your first release is live on Cloudflare R2 (`releases.komma.so`). */
export const DOWNLOADS_LIVE = true;

export { RELEASES_BASE_URL, RELEASE_VERSION };

export const DOWNLOAD_URLS = {
	macosArm64: '/api/download/macos-arm64',
	macosX64: '/api/download/macos-x64',
	windowsX64: '/api/download/windows-x64',
	windowsArm64: '/api/download/windows-arm64',
	linuxX64: '/api/download/linux-x64',
	linuxArm64: '/api/download/linux-arm64',
	linuxInstallScript: `${RELEASES_BASE_URL}/install.sh`
} as const;

export const LINUX_INSTALL_CMD = `curl -fsSL ${DOWNLOAD_URLS.linuxInstallScript} | sh`;

export function detectDesktopOs(): DesktopOs {
	if (typeof navigator === 'undefined') return 'windows';
	const nav = navigator as Navigator & {
		userAgentData?: { platform?: string };
	};
	const platform = nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent;
	if (/mac/i.test(platform)) return 'macos';
	if (/linux/i.test(platform) && !/android/i.test(navigator.userAgent)) return 'linux';
	return 'windows';
}
