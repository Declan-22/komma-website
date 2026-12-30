export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

export interface BreadcrumbItem {
	name: string;
	href: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: `https://komma.so${item.href === '/' ? '/' : item.href.replace(/\/$/, '')}`
		}))
	};
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
	return {
		'@type': 'FAQPage',
		mainEntity: faqs.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer
			}
		}))
	};
}

export function buildPageStructuredData(breadcrumbs: BreadcrumbItem[], faqs: FaqItem[]) {
	return JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': [buildBreadcrumbJsonLd(breadcrumbs), buildFaqJsonLd(faqs)]
	});
}
