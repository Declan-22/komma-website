export const GTM_ID = 'GTM-K5HSDD6F';
export const GTM_SRC = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

export function isSuccessRoutePath(pathname: string): boolean {
	return pathname === '/success' || pathname.startsWith('/success/');
}

export function shouldLoadGtm(pathname: string, routeId?: string | null): boolean {
	if (routeId === '/success') {
		return false;
	}
	return !isSuccessRoutePath(pathname);
}
