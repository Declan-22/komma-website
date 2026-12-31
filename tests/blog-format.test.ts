import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { formatBlogDate } from '../src/lib/data/blogFormat.ts';

test('formatBlogDate formats ISO dates in UTC en-US long format', () => {
	assert.equal(formatBlogDate('2026-04-06'), 'April 6, 2026');
	assert.equal(formatBlogDate('2026-12-31T23:30:00.000Z'), 'December 31, 2026');
});

test('blogFormat.ts remains client-safe with no parser or glob imports', () => {
	const source = readFileSync(new URL('../src/lib/data/blogFormat.ts', import.meta.url), 'utf8');
	assert.doesNotMatch(source, /from\s+['"]marked['"]/);
	assert.doesNotMatch(source, /from\s+['"]yaml['"]/);
	assert.doesNotMatch(source, /import\.meta\.glob/);
});
