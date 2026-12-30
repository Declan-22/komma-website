<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';
</script>

<LegalPage
	title="Security"
	intro='Welcome to Komma! This Security overview explains how Komma ("we", "us", or "our") protects your audio, transcripts, and notes through an offline-first, native desktop architecture.'
>
	<section>
		<h2>1. Local-First Architecture</h2>

		<div class="subsection">
			<h3>1.1 Zero-Upload Audio Processing</h3>
			<ul>
				<li>
					<strong>On-Device Capture:</strong> Microphone and system audio are captured directly through
					native operating system APIs and routed straight into local inference models.
				</li>
				<li>
					<strong>No Cloud Servers:</strong> Audio is never streamed to remote transcription endpoints,
					never stored in cloud buckets, and never routed through third-party meeting bots.
				</li>
				<li>
					<strong>Air-Gapped Operation:</strong> Once your chosen local models are downloaded, Komma
					runs with zero internet access required.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>1.2 Native Rust Execution</h3>
			<ul>
				<li>
					<strong>Reduced Attack Surface:</strong> Komma is built natively in Rust with GPUI rather than
					an Electron browser wrapper, eliminating Chromium and Node.js runtime vulnerabilities.
				</li>
				<li>
					<strong>Bounded Memory Footprint:</strong> Komma idles around 30 MB of RAM and stays under
					200 MB while transcribing or enhancing, unloading models when not in use.
				</li>
			</ul>
		</div>
	</section>

	<section>
		<h2>2. Device Storage and Permissions</h2>

		<div class="subsection">
			<h3>2.1 Local Storage Protection</h3>
			<ul>
				<li>
					<strong>OS-Level Encryption:</strong> Notes, transcripts, and speaker embeddings are stored
					only inside your local user profile directory and inherit your system's full-disk encryption
					(such as macOS FileVault or Windows BitLocker).
				</li>
				<li>
					<strong>User Access Controls:</strong> Local workspace files are protected by your operating
					system's account permissions and can be erased at any time.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>2.2 Minimal Permissions</h3>
			<ul>
				<li>
					<strong>Audio Access:</strong> Microphone and system audio permissions are used strictly while
					you actively hold your voice typing shortcut or run a note transcription.
				</li>
				<li>
					<strong>Input Simulation:</strong> Accessibility permissions are used solely to paste
					transcribed voice typing text into your currently focused application.
				</li>
			</ul>
		</div>
	</section>

	<section>
		<h2>3. Reporting Security Issues</h2>

		<div class="subsection">
			<h3>3.1 Responsible Disclosure</h3>
			<ul>
				<li>
					<strong>Report a Vulnerability:</strong> If you discover a security issue in the Komma
					application or website, please contact us directly on
					<a href="https://x.com/komma_so" target="_blank" rel="noopener noreferrer">X (@komma_so)</a>.
				</li>
				<li>
					<strong>Prompt Response:</strong> We review every security report promptly and work to verify
					and resolve confirmed issues as quickly as possible.
				</li>
			</ul>
		</div>
	</section>
</LegalPage>
