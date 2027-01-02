import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compileMarkdown } from '../src/lib/server/blogMarkdown.ts';

test('compileMarkdown renders fenced code blocks with language as focusable named regions', () => {
	const { html } = compileMarkdown('```bash\necho "hello"\n```');

	assert.match(
		html,
		/^<pre tabindex="0" role="region" aria-label="Bash code example"><code class="language-bash">/
	);
	assert.match(html, /echo &quot;hello&quot;\n<\/code><\/pre>\n$/);
});

test('compileMarkdown falls back to generic aria-label for unlabeled and indented code blocks', () => {
	const fenced = compileMarkdown('```\nplain text\n```');
	assert.equal(
		fenced.html,
		'<pre tabindex="0" role="region" aria-label="Code example"><code>plain text\n</code></pre>\n'
	);

	const indented = compileMarkdown('    indented line\n');
	assert.equal(
		indented.html,
		'<pre tabindex="0" role="region" aria-label="Code example"><code>indented line\n</code></pre>\n'
	);
});

test('compileMarkdown escapes HTML inside code blocks and sanitizes untrusted lang info strings', () => {
	const escapedBody = compileMarkdown('```html\n<script>alert("xss")</script> & \'quote\'\n```');
	assert.match(
		escapedBody.html,
		/<pre tabindex="0" role="region" aria-label="Html code example"><code class="language-html">/
	);
	assert.equal(escapedBody.html.includes('<script>'), false);
	assert.equal(
		escapedBody.html.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;quote&#39;'),
		true
	);

	const extraInfo = compileMarkdown('```python title="demo"\nprint(1)\n```');
	assert.match(
		extraInfo.html,
		/^<pre tabindex="0" role="region" aria-label="Python code example"><code class="language-python">/
	);

	const injectedAttr = compileMarkdown('```bash"onfocus="alert(1)\necho ok\n```');
	assert.equal(injectedAttr.html.includes('onfocus="alert(1)"'), false);
	assert.match(
		injectedAttr.html,
		/^<pre tabindex="0" role="region" aria-label="Bash&quot;onfocus=&quot;alert\(1\) code example">/
	);
});

test('compileMarkdown preserves inline code, headings/TOC, and table-scroll wrappers', () => {
	const md = [
		'## Overview',
		'',
		'Use `inline_code()` safely.',
		'',
		'| Col A | Col B |',
		'| :--- | :--- |',
		'| 1 | 2 |'
	].join('\n');

	const { html, toc } = compileMarkdown(md);
	assert.deepEqual(toc, [{ id: 'overview', text: 'Overview', depth: 2 }]);
	assert.equal(html.includes('<h2 id="overview">Overview</h2>'), true);
	assert.equal(html.includes('<code>inline_code()</code>'), true);
	assert.equal(html.includes('<div class="table-scroll"><table>'), true);
	assert.equal(html.includes('tabindex="0"'), false);
});

test('compileMarkdown renders benchmark blog post bash block with keyboard focus attributes', () => {
	const raw = readFileSync(
		new URL('../src/content/blog/benchmarking-local-asr-windows-vulkan-vs-macos-metal.md', import.meta.url),
		'utf8'
	);
	const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
	const { html } = compileMarkdown(body);

	assert.equal(
		html.includes('<pre tabindex="0" role="region" aria-label="Bash code example"><code class="language-bash">'),
		true
	);
	assert.equal(html.includes('python3 -m pip install jiwer'), true);
});

test('blogMarkdown.ts is a pure helper without Vite glob or filesystem imports', () => {
	const source = readFileSync(new URL('../src/lib/server/blogMarkdown.ts', import.meta.url), 'utf8');
	assert.doesNotMatch(source, /import\.meta\.glob/);
	assert.doesNotMatch(source, /from\s+['"]node:fs['"]/);
});

test('blog [slug] stylesheet defines high-contrast :focus-visible outline for pre code blocks', () => {
	const svelteSource = readFileSync(
		new URL('../src/routes/blog/[slug]/+page.svelte', import.meta.url),
		'utf8'
	);
	assert.match(
		svelteSource,
		/\.prose\s+:global\(pre:focus-visible\)\s*\{[^}]*outline:\s*2px solid var\(--text-primary\);[^}]*outline-offset:\s*2px;/s
	);
});
