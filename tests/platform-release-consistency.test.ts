import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { HOME_FAQ_ITEMS } from '../src/lib/data/faq.ts';
import {
	KOMMA_SPECS,
	PLATFORM_MANIFEST,
	RELEASE_TAG,
	RELEASE_TARGETS,
	RELEASE_VERSION
} from '../src/lib/data/kommaSpecs.ts';
import { buildLlmsFullMarkdown } from '../src/lib/data/llmsFull.ts';
import { buildLlmsTxtMarkdown } from '../src/lib/data/llmsTxt.ts';
import {
	SOFTWARE_OPERATING_SYSTEM,
	buildSoftwareApplication
} from '../src/lib/seo/structuredData.ts';
import { COMPARISONS, VS_HUB_FAQS } from '../src/lib/server/comparisons.ts';
import { USE_CASES, USE_CASES_HUB_FAQS } from '../src/lib/server/useCases.ts';
import { GET as downloadGet, HEAD as downloadHead } from '../src/routes/api/download/[target]/+server.ts';

const INTEL_MAC_PATTERN = /\bintel\b/i;

function readRepoFile(relativePath: string): string {
	return readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
}

function parseCloudflareDownloadBindings(source: string): Record<string, string> {
	const result: Record<string, string> = {};
	const regex = /(DOWNLOAD_URL_[A-Z0-9_]+):\s*bindings\.text\(\s*'([^']+)'\s*\)/g;
	for (const match of source.matchAll(regex)) {
		result[match[1]] = match[2];
	}
	return result;
}

test('release version and installer URLs stay in lockstep across manifest, cloudflare.config.ts, /download, and /api/download/[target]', async () => {
	const cloudflareConfig = readRepoFile('cloudflare.config.ts');
	const bindings = parseCloudflareDownloadBindings(cloudflareConfig);

	assert.equal(
		'DOWNLOAD_URL_MACOS_X64' in bindings,
		false,
		'cloudflare.config.ts must not configure DOWNLOAD_URL_MACOS_X64 until an Intel macOS binary ships'
	);

	const expectedTargets = Object.entries(RELEASE_TARGETS);
	assert.equal(Object.keys(bindings).length, expectedTargets.length);

	for (const [target, meta] of expectedTargets) {
		assert.equal(
			meta.url.includes(`/${RELEASE_TAG}/`),
			true,
			`RELEASE_TARGETS.${target}.url must reference ${RELEASE_TAG}`
		);
		assert.equal(
			bindings[meta.envKey],
			meta.url,
			`cloudflare.config.ts binding ${meta.envKey} drifted from RELEASE_TARGETS.${target}.url`
		);
		const getRes = await downloadGet({
			params: { target },
			platform: undefined,
			request: new Request(`https://komma.so/api/download/${target}`)
		} as unknown as Parameters<typeof downloadGet>[0]);
		assert.equal(getRes.status, 302, `GET /api/download/${target} should redirect`);
		assert.equal(
			getRes.headers.get('Location'),
			meta.url,
			`GET /api/download/${target} Location drifted from RELEASE_TARGETS.${target}.url`
		);

		const headRes = await downloadHead({
			params: { target },
			platform: undefined,
			request: new Request(`https://komma.so/api/download/${target}`, { method: 'HEAD' })
		} as unknown as Parameters<typeof downloadHead>[0]);
		assert.equal(headRes.status, 302, `HEAD /api/download/${target} should redirect`);
		assert.equal(
			headRes.headers.get('Location'),
			meta.url,
			`HEAD /api/download/${target} Location drifted from RELEASE_TARGETS.${target}.url`
		);
	}

	const downloadPage = readRepoFile('src/routes/download/+page.svelte');
	assert.equal(
		downloadPage.includes('RELEASE_VERSION'),
		true,
		'download/+page.svelte must consume RELEASE_VERSION from the canonical manifest'
	);
	assert.equal(
		/const\s+VERSION\s*=\s*['"][0-9.]+['"]/.test(downloadPage),
		false,
		'download/+page.svelte must not hardcode a literal VERSION string'
	);

	// Verify /api/download/macos-x64 still returns HTTP 503 for both GET and HEAD.
	const macosX64Get = await downloadGet({
		params: { target: 'macos-x64' },
		platform: undefined,
		request: new Request('https://komma.so/api/download/macos-x64')
	} as unknown as Parameters<typeof downloadGet>[0]);
	assert.equal(macosX64Get.status, 503);

	const macosX64Head = await downloadHead({
		params: { target: 'macos-x64' },
		platform: undefined,
		request: new Request('https://komma.so/api/download/macos-x64', { method: 'HEAD' })
	} as unknown as Parameters<typeof downloadHead>[0]);
	assert.equal(macosX64Head.status, 503);

	assert.equal(KOMMA_SPECS.version, RELEASE_VERSION);
});

test('SOFTWARE_OPERATING_SYSTEM and buildSoftwareApplication include Windows 10, Windows 11, macOS 13+ (Apple Silicon), and Linux', () => {
	const app = buildSoftwareApplication({ softwareVersion: RELEASE_VERSION });

	assert.equal(SOFTWARE_OPERATING_SYSTEM, PLATFORM_MANIFEST.operatingSystemSchema);
	assert.equal(app.operatingSystem.includes('Windows 10'), true);
	assert.equal(app.operatingSystem.includes('Windows 11'), true);
	assert.equal(app.operatingSystem.includes('macOS 13+ (Apple Silicon)'), true);
	assert.equal(app.operatingSystem.includes('Linux'), true);
	assert.equal(app.description.includes('Windows'), true);
	assert.equal(app.description.includes('macOS'), true);
	assert.equal(app.description.includes('Linux'), true);
	assert.equal(app.softwareVersion, RELEASE_VERSION);
});

test('canonical manifest, FAQs, pricing, terms, llms.txt, and llms-full.txt include Linux and reject Intel Mac claims', () => {
	const cloudflareConfig = readRepoFile('cloudflare.config.ts');
	const hasMacosX64 = cloudflareConfig.includes('DOWNLOAD_URL_MACOS_X64');
	assert.equal(hasMacosX64, false);

	// KOMMA_SPECS
	assert.equal(KOMMA_SPECS.platforms.includes('Linux'), true);
	assert.equal(KOMMA_SPECS.devices.includes('Linux'), true);
	assert.equal(KOMMA_SPECS.meetingBots.includes('ALSA / PipeWire'), true);
	assert.equal(INTEL_MAC_PATTERN.test(JSON.stringify(KOMMA_SPECS)), false);

	// Shared homepage FAQs
	const platformFaq = HOME_FAQ_ITEMS.find((item) => item.id === 'platforms');
	assert.ok(platformFaq);
	assert.equal(platformFaq.answer.includes('Linux'), true);
	assert.equal(platformFaq.answer.includes('Apple Silicon'), true);
	assert.equal(INTEL_MAC_PATTERN.test(JSON.stringify(HOME_FAQ_ITEMS)), false);

	// PricingSection and Terms consume PLATFORM_MANIFEST
	const pricingSection = readRepoFile('src/lib/components/PricingSection.svelte');
	assert.equal(pricingSection.includes('PLATFORM_MANIFEST'), true);
	const termsPage = readRepoFile('src/routes/terms/+page.svelte');
	assert.equal(termsPage.includes('PLATFORM_MANIFEST'), true);

	// /llms.txt
	const llmsTxt = buildLlmsTxtMarkdown({ comparisons: COMPARISONS, useCases: USE_CASES });
	assert.equal(llmsTxt.includes('Linux'), true, 'llms.txt must include Linux');
	assert.equal(llmsTxt.includes('ALSA / PipeWire'), true, 'llms.txt must include Linux audio backend');
	assert.equal(INTEL_MAC_PATTERN.test(llmsTxt), false, 'llms.txt must not claim Intel Mac support');

	// /llms-full.txt
	const llmsFull = buildLlmsFullMarkdown({ comparisons: COMPARISONS, useCases: USE_CASES });
	assert.equal(llmsFull.includes('Linux'), true, 'llms-full.txt must include Linux');
	assert.equal(llmsFull.includes('ALSA / PipeWire'), true, 'llms-full.txt must include Linux audio backend');
	assert.equal(INTEL_MAC_PATTERN.test(llmsFull), false, 'llms-full.txt must not claim Intel Mac support');
});

test('comparisons, use cases, and blog posts contain zero Intel Mac claims while macos-x64 is unconfigured', () => {
	assert.equal(
		INTEL_MAC_PATTERN.test(JSON.stringify({ VS_HUB_FAQS, COMPARISONS })),
		false,
		'comparisons.ts must not contain Intel Mac support claims'
	);
	assert.equal(
		INTEL_MAC_PATTERN.test(JSON.stringify({ USE_CASES_HUB_FAQS, USE_CASES })),
		false,
		'useCases.ts must not contain Intel Mac support claims'
	);

	const blogDir = new URL('../src/content/blog/', import.meta.url);
	const blogFiles = readdirSync(blogDir).filter((file) => file.endsWith('.md'));
	assert.ok(blogFiles.length >= 6);

	for (const file of blogFiles) {
		const content = readFileSync(new URL(file, blogDir), 'utf8');
		assert.equal(
			INTEL_MAC_PATTERN.test(content),
			false,
			`Blog post ${file} must not claim Intel Mac support while macos-x64 is unconfigured`
		);
		if (file !== 'how-speaker-diarization-works-locally.md') {
			assert.equal(
				content.includes('Linux'),
				true,
				`Blog post ${file} should include Linux alongside Windows and macOS`
			);
		}
	}
});

test('security.ts, comparisons.ts, and useCases.ts maintain Linux and Linux LUKS parity with PLATFORM_MANIFEST', () => {
	const securitySource = readRepoFile('src/lib/data/security.ts');
	assert.equal(securitySource.includes('Linux LUKS'), true, 'security.ts must include Linux LUKS');

	const fireflies = COMPARISONS.find((c) => c.slug === 'fireflies-ai');
	const granola = COMPARISONS.find((c) => c.slug === 'granola');
	const wispr = COMPARISONS.find((c) => c.slug === 'wispr-flow');
	const loom = COMPARISONS.find((c) => c.slug === 'loom');
	assert.ok(fireflies && granola && wispr && loom);
	assert.equal(JSON.stringify(fireflies).includes('Linux LUKS'), true);
	assert.equal(JSON.stringify(granola.faqs).includes('Linux'), true);
	assert.equal(wispr.cardSummary.includes('Linux'), true);
	assert.equal(JSON.stringify(loom.faqs).includes('Linux LUKS'), true);
	assert.equal(
		loom.faqs.find((f) => f.id === 'loom-devices')?.answer.includes('Linux'),
		true
	);

	const doctors = USE_CASES.find((u) => u.slug === 'doctors');
	const engineers = USE_CASES.find((u) => u.slug === 'engineers');
	const researchers = USE_CASES.find((u) => u.slug === 'researchers');
	assert.ok(doctors && engineers && researchers);
	assert.equal(JSON.stringify(doctors.privacyGuarantees).includes('Linux LUKS'), true);
	assert.equal(
		doctors.faqs.find((f) => f.id === 'doctors-hardware')?.answer.includes('Linux'),
		true
	);
	assert.equal(
		doctors.faqs.find((f) => f.id === 'doctors-two-devices')?.answer.includes('Linux'),
		true
	);
	assert.equal(JSON.stringify(engineers.privacyGuarantees).includes('Linux'), true);
	assert.equal(JSON.stringify(researchers.faqs).includes('Linux LUKS'), true);
});
