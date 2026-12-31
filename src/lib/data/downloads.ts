export type DesktopOs = 'macos' | 'windows' | 'linux';

/** Flip to `true` once your first release is live on Cloudflare R2 (`releases.komma.so`). */
export const DOWNLOADS_LIVE = false;

export const RELEASES_BASE_URL = 'https://releases.komma.so';

export const DOWNLOAD_URLS = {
	macosArm64: `${RELEASES_BASE_URL}/latest/Komma-macos-arm64.dmg`,
	macosX64: `${RELEASES_BASE_URL}/latest/Komma-macos-x64.dmg`,
	windowsX64: `${RELEASES_BASE_URL}/latest/Komma-Setup-windows-x64.exe`,
	windowsArm64: `${RELEASES_BASE_URL}/latest/Komma-Setup-windows-arm64.exe`,
	linuxX64: `${RELEASES_BASE_URL}/latest/Komma-linux-x64.tar.gz`,
	linuxArm64: `${RELEASES_BASE_URL}/latest/Komma-linux-arm64.tar.gz`,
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
