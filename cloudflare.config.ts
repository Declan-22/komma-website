import { bindings, defineConfig } from '@cloudflare/config';

export default defineConfig({
	worker: {
		name: 'komma-website',
		compatibilityDate: '2026-12-17',
		compatibilityFlags: ['nodejs_compat'],
		env: {
			KOMMA_TRIALS: bindings.kv({ id: '06dd2ec56a4a4ef084f43ae9b69324fd' }),
			POLAR_ENVIRONMENT: bindings.text('production'),
			POLAR_ORGANIZATION_ID: bindings.text('97567633-8b51-41a5-9259-55a928d0a294'),
			POLAR_PRODUCT_ID: bindings.text('5fa4f9c1-eee7-4c39-8dae-c9273fa911c8'),
			POLAR_ACCESS_TOKEN: bindings.secret(),
			POLAR_WEBHOOK_SECRET: bindings.secret(),
			RESEND_API_KEY: bindings.secret()
		}
	}
});
