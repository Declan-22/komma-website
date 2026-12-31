export const GTM_ID = 'GTM-K5HSDD6F';
export const GTM_SRC = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

export function safeDecodePathname(pathname: string): string {
	return pathname
		.split('/')
		.map((segment) => {
			try {
				return decodeURIComponent(segment);
			} catch {
				return segment;
			}
		})
		.join('/');
}

export function isSuccessRoutePath(pathname: string): boolean {
	const decoded = safeDecodePathname(pathname);
	return decoded === '/success' || decoded.startsWith('/success/');
}

export function shouldLoadGtm(pathname: string, routeId?: string | null): boolean {
	if (routeId === '/success') {
		return false;
	}
	return !isSuccessRoutePath(pathname);
}
