import { bindings, defineConfig } from '@cloudflare/config';

export default defineConfig({
	worker: {
		name: 'komma-website',
		compatibilityDate: '2026-12-17',
		compatibilityFlags: ['nodejs_compat'],
		assets: {
			runWorkerFirst: ['/vs/*', '/use-cases/*', '/blog/*']
		},
		env: {
			KOMMA_TRIALS: bindings.kv({ id: '06dd2ec56a4a4ef084f43ae9b69324fd' }),
			TRIAL_RATE_LIMITER: bindings.rateLimit({
				namespace: '1001',
				simple: { limit: 10, period: 60 }
			}),
			DOWNLOAD_RATE_LIMITER: bindings.rateLimit({
				namespace: '1002',
				simple: { limit: 30, period: 60 }
			}),
			CHECKOUT_RATE_LIMITER: bindings.rateLimit({
				namespace: '1003',
				simple: { limit: 10, period: 60 }
			}),
			SUCCESS_RATE_LIMITER: bindings.rateLimit({
				namespace: '1004',
				simple: { limit: 20, period: 60 }
			}),
			STATS_RATE_LIMITER: bindings.rateLimit({
				namespace: '1005',
				simple: { limit: 10, period: 60 }
			}),
			DOWNLOAD_ANALYTICS: bindings.analyticsEngineDataset({ name: 'komma_downloads' }),
			SITE_ORIGIN: bindings.text('https://komma.so'),
			POLAR_ENVIRONMENT: bindings.text('production'),
			POLAR_ORGANIZATION_ID: bindings.text('97567633-8b51-41a5-9259-55a928d0a294'),
			POLAR_PRODUCT_ID: bindings.text('5fa4f9c1-eee7-4c39-8dae-c9273fa911c8'),
			DOWNLOAD_URL_WINDOWS_X64: bindings.text(
				'https://releases.komma.so/v0.1.1/Komma-Setup-windows-x64.exe'
			),
			DOWNLOAD_URL_WINDOWS_ARM64: bindings.text(
				'https://releases.komma.so/v0.1.1/Komma-Setup-windows-arm64.exe'
			),
			DOWNLOAD_URL_MACOS_ARM64: bindings.text(
				'https://releases.komma.so/v0.1.1/Komma-macos-arm64.dmg'
			),
			DOWNLOAD_URL_LINUX_X64: bindings.text(
				'https://releases.komma.so/v0.1.1/Komma-linux-x64.tar.gz'
			),
			DOWNLOAD_URL_LINUX_ARM64: bindings.text(
				'https://releases.komma.so/v0.1.1/Komma-linux-arm64.tar.gz'
			)
		}
	}
});
