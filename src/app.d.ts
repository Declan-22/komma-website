// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
interface CloudflareKV {
	get(key: string): Promise<string | null>;
	put(key: string, value: string): Promise<void>;
}

declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		interface Platform {
			env?: {
				POLAR_ACCESS_TOKEN?: string;
				POLAR_PRODUCT_ID?: string;
				POLAR_ENVIRONMENT?: string;
				POLAR_ORGANIZATION_ID?: string;
				KOMMA_TRIAL_SECRET?: string;
				KOMMA_TRIALS?: CloudflareKV;
			};
		}
	}
}

export {};
