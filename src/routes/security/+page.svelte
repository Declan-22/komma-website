<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';
	import { SECURITY_PAGE_INTRO, SECURITY_SECTIONS } from '#lib/data/security.ts';
</script>

<LegalPage
	title="Security"
	metaTitle="Security Architecture & Local Privacy | Komma"
	metaDescription="How Komma protects your audio, transcripts, and notes with an offline-first Rust desktop architecture, 0 KB cloud upload, and SHA-256 model verification."
	intro={SECURITY_PAGE_INTRO}
>
	{#each SECURITY_SECTIONS as section (section.id)}
		<section>
			<h2>{section.title}</h2>

			{#each section.subsections as subsection (subsection.id)}
				<div class="subsection">
					<h3>{subsection.title}</h3>
					<ul>
						{#each subsection.items as item (item.label)}
							<li>
								<strong>{item.label}:</strong>
								{item.description}{#if item.email}{' '}<a href="mailto:{item.email}">{item.email}</a
									>.{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>
	{/each}
</LegalPage>
