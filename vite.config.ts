import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';
import { wrapCloudflareAdapter } from './src/lib/server/cloudflareWorkerPatch.ts';

export default defineConfig(async ({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	for (const [key, value] of Object.entries(env)) {
		if (!(key in process.env)) {
			process.env[key] = value;
		}
	}

	const useCloudflare = Boolean(process.env.WORKERS_CI || process.env.CF_PAGES || process.env.CI);
	const resolvedAdapter = useCloudflare
		? wrapCloudflareAdapter((await import('@sveltejs/adapter-cloudflare')).default())
		: (await import('@sveltejs/adapter-auto')).default();

	return {
		plugins: [
			enhancedImages(),
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: resolvedAdapter
			})
		]
	};
});
