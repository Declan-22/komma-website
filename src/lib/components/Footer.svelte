<script lang="ts">
	import kommaWordmark from '#lib/assets/komma-wordmark.png';

	const year = new Date().getFullYear();
</script>

<footer class="footer-wrap">
	<div class="footer-card">
		<div class="footer-brand">
			<a href="/" class="brand-link" aria-label="Komma home">
				<img src={kommaWordmark} alt="Komma" class="brand-logo" />
			</a>

			<p class="legal">
				© {year} Komma. All rights reserved.
			</p>

			<div class="socials" aria-label="Social links">
				<a
					href="https://x.com/komma_so"
					target="_blank"
					rel="noopener noreferrer"
					class="social-link"
					aria-label="X"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="17"
						height="17"
						viewBox="0 0 24 24"
						fill="currentColor"
						aria-hidden="true"
					>
						<path
							d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
						/>
					</svg>
				</a>
			</div>
		</div>

		<div class="footer-columns">
			<div class="footer-col">
				<h2 class="col-title">Resources</h2>
				<ul class="col-list">
					<li><a href="/pricing" class="col-link">Pricing</a></li>
					<li><a href="/models" class="col-link">Models</a></li>
					<li><a href="/vs" class="col-link">Comparisons</a></li>
					<li><a href="/use-cases" class="col-link">Use Cases</a></li>
					<li><a href="/blog" class="col-link">Blog</a></li>
					<li><a href="/support" class="col-link">Support</a></li>
				</ul>
			</div>

			<div class="footer-col">
				<h2 class="col-title">Terms &amp; Privacy</h2>
				<ul class="col-list">
					<li><a href="/privacy" class="col-link">Privacy Policy</a></li>
					<li><a href="/terms" class="col-link">Terms of Service</a></li>
					<li><a href="/security" class="col-link">Security</a></li>
				</ul>
			</div>
		</div>
	</div>
</footer>

<style>
	.footer-wrap {
		width: var(--rail-width);
		max-width: 100%;
		margin: 0 auto;
		padding: clamp(24px, 3.5vw, 40px) clamp(16px, 3vw, 32px) 0;
	}

	.footer-card {
		background-color: var(--bg-secondary);
		border-radius: 20px 20px 0 0;
		padding: 52px 56px max(64px, env(safe-area-inset-bottom));
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 48px;
	}

	.footer-brand {
		max-width: 340px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	.brand-link {
		display: inline-flex;
		align-items: center;
	}

	.brand-logo {
		height: 24px;
		width: auto;
		display: block;
		filter: var(--logo-filter);
		opacity: 0.72;
		transition: opacity 140ms ease;
	}

	.brand-link:hover .brand-logo {
		opacity: 1;
	}

	.legal {
		margin: 18px 0 0;
		font-size: 0.875rem;
		line-height: 1.6;
		color: var(--text-muted);
	}

	.socials {
		margin-top: 28px;
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.social-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		color: var(--text-muted);
		transition: color 140ms ease;
	}

	.social-link:hover {
		color: var(--text-primary);
	}

	.footer-columns {
		display: flex;
		align-items: flex-start;
		gap: 148px;
		padding-right: 48px;
	}

	.footer-col {
		display: flex;
		flex-direction: column;
	}

	.col-title {
		margin: 0 0 18px;
		font-size: 0.9375rem;
		font-weight: 400;
		color: var(--text-primary);
	}

	.col-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.col-link {
		font-size: 0.9375rem;
		color: var(--text-muted);
		transition: color 140ms ease;
	}

	.col-link:hover {
		color: var(--text-primary);
	}

	@media (max-width: 900px) {
		.footer-columns {
			gap: 88px;
			padding-right: 16px;
		}
	}

	@media (max-width: 768px) {
		.footer-wrap {
			padding: 20px 12px 0;
		}

		.footer-card {
			flex-direction: column;
			padding: 36px 24px max(44px, env(safe-area-inset-bottom));
			gap: 36px;
			border-radius: 16px 16px 0 0;
		}

		.footer-columns {
			width: 100%;
			gap: 56px;
			padding-right: 0;
			flex-wrap: wrap;
		}
	}
</style>
