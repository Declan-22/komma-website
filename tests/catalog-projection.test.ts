import assert from 'node:assert/strict';
import test from 'node:test';
import {
	COMPARISONS,
	getComparisonBySlug,
	getComparisonCards,
	getRelatedComparisons
} from '../src/lib/server/comparisons.ts';
import {
	USE_CASES,
	getRelatedUseCases,
	getUseCaseBySlug,
	getUseCaseCards
} from '../src/lib/server/useCases.ts';

test('getComparisonCards projects only slug, category, headline, and cardSummary', () => {
	const cards = getComparisonCards();
	assert.equal(cards.length, COMPARISONS.length);

	for (const card of cards) {
		assert.deepEqual(Object.keys(card).sort(), ['cardSummary', 'category', 'headline', 'slug']);
	}
});

test('getRelatedComparisons projects only slug and headline and skips unknown slugs', () => {
	const links = getRelatedComparisons(['otter-ai', 'does-not-exist', 'granola']);
	assert.equal(links.length, 2);

	for (const link of links) {
		assert.deepEqual(Object.keys(link).sort(), ['headline', 'slug']);
	}
	assert.equal(links[0].slug, 'otter-ai');
	assert.equal(links[1].slug, 'granola');
});

test('getUseCaseCards projects only slug, role, and cardSummary', () => {
	const cards = getUseCaseCards();
	assert.equal(cards.length, USE_CASES.length);

	for (const card of cards) {
		assert.deepEqual(Object.keys(card).sort(), ['cardSummary', 'role', 'slug']);
	}
});

test('getRelatedUseCases projects only slug and role and skips unknown slugs', () => {
	const links = getRelatedUseCases(['lawyers', 'unknown-role', 'doctors']);
	assert.equal(links.length, 2);

	for (const link of links) {
		assert.deepEqual(Object.keys(link).sort(), ['role', 'slug']);
	}
	assert.equal(links[0].slug, 'lawyers');
	assert.equal(links[1].slug, 'doctors');
});

test('slug lookups return undefined for unknown slugs', () => {
	assert.equal(getComparisonBySlug('unknown-tool'), undefined);
	assert.equal(getUseCaseBySlug('unknown-role'), undefined);
});
