import assert from 'node:assert/strict';
import test from 'node:test';
import { SUPPORT_FAQS, SUPPORT_TOPICS } from '../src/lib/data/support.ts';
import { buildSupportStructuredData } from '../src/lib/seo/structuredData.ts';

test('SUPPORT_TOPICS covers all five core troubleshooting topics with actionable steps', () => {
	const ids = SUPPORT_TOPICS.map((topic) => topic.id);
	assert.deepEqual(ids, [
		'windows-wasapi',
		'macos-core-audio',
		'gpu-acceleration',
		'offline-model-verification',
		'polar-license-activation'
	]);

	for (const topic of SUPPORT_TOPICS) {
		assert.ok(topic.title.trim().length > 0);
		assert.ok(topic.summary.trim().length > 0);
		assert.ok(topic.steps.length >= 3, `Expected at least 3 steps for ${topic.id}`);
		for (const step of topic.steps) {
			assert.ok(step.title.trim().length > 0);
			assert.ok(step.detail.trim().length > 0);
		}
	}
});

test('buildSupportStructuredData with SUPPORT_FAQS emits one FAQPage matching visible Q&As verbatim', () => {
	const raw = buildSupportStructuredData({
		name: 'Support | Komma',
		description: 'Self-serve troubleshooting hub for Komma.',
		pathname: '/support',
		email: 'support@komma.so',
		faqs: SUPPORT_FAQS
	});

	const parsed = JSON.parse(raw) as {
		'@context': string;
		'@graph': Array<Record<string, unknown>>;
	};

	assert.equal(parsed['@context'], 'https://schema.org');
	const faqNodes = parsed['@graph'].filter((node) => node['@type'] === 'FAQPage');
	assert.equal(faqNodes.length, 1);

	const mainEntity = faqNodes[0].mainEntity as Array<{
		'@type': string;
		name: string;
		acceptedAnswer: { '@type': string; text: string };
	}>;

	assert.equal(mainEntity.length, SUPPORT_FAQS.length);
	for (let i = 0; i < SUPPORT_FAQS.length; i++) {
		assert.equal(mainEntity[i]['@type'], 'Question');
		assert.equal(mainEntity[i].name, SUPPORT_FAQS[i].question);
		assert.equal(mainEntity[i].acceptedAnswer['@type'], 'Answer');
		assert.equal(mainEntity[i].acceptedAnswer.text, SUPPORT_FAQS[i].answer);
	}
});
