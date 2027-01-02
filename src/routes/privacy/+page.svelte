<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';
</script>

<LegalPage
	title="Privacy Policy"
	metaTitle="Privacy Policy: 0 KB Cloud Audio Upload | Komma"
	metaDescription="How Komma handles data across its offline-first desktop app and website: 0 KB cloud audio upload, local notes and voiceprints, and minimal web metadata."
	intro='Welcome to Komma! This Privacy Policy explains how Komma ("we", "us", or "our") handles information when you download or use our desktop application and website (collectively, "Komma").'
>
	<section>
		<h2>1. Information We Collect</h2>

		<div class="subsection">
			<h3>1.1 Information That Stays on Your Device</h3>
			<ul>
				<li>
					<strong>Audio and Recordings:</strong> Microphone and system audio captured during voice typing
					or meeting notes is processed strictly in local memory on your computer. We never upload, store,
					or receive your audio.
				</li>
				<li>
					<strong>Notes and Transcripts:</strong> Your jotted notes, AI-enhanced notes, verbatim
					transcripts, and spaces are saved locally in your application data folder on disk.
				</li>
				<li>
					<strong>Speaker Voiceprints:</strong> When speaker memory is enabled, Komma stores compact
					mathematical speaker embeddings locally so recurring voices can be recognized in future notes.
				</li>
				<li>
					<strong>Voice Typing History:</strong> Recent local dictations are kept on your device so you
					can re-copy or paste them from the floating HUD.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>1.2 Information Collected Automatically</h3>
			<ul>
				<li>
					<strong>Website Preferences:</strong> Our website saves your light or dark theme selection in
					your browser's local storage so your preference persists across visits.
				</li>
				<li>
					<strong>Update and Download Requests:</strong> When you download Komma, install local model
					files, or check for software updates, standard web request metadata (such as IP address and
					operating system) may be processed to deliver the requested files.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>1.3 Information We Do Not Collect</h3>
			<ul>
				<li>
					<strong>Zero Cloud Audio or Transcripts:</strong> We do not collect, log, or train models on
					your voice, transcripts, speaker profiles, or notes.
				</li>
				<li>
					<strong>No Advertising Trackers:</strong> We do not sell your personal information or embed
					third-party advertising trackers in Komma.
				</li>
			</ul>
		</div>
	</section>

	<section>
		<h2>2. How We Use Information</h2>

		<div class="subsection">
			<h3>2.1 Delivering the Software</h3>
			<ul>
				<li>
					<strong>Model Downloads:</strong> Network requests initiated by you are used solely to fetch
					the local speech recognition, diarization, and note-synthesis models you choose to install.
				</li>
				<li>
					<strong>License Verification:</strong> If you activate a paid license, we process your license
					key strictly to verify entitlement on your device.
				</li>
				<li>
					<strong>Support Requests:</strong> If you contact us for help, we use the information you
					share only to respond to and resolve your request.
				</li>
			</ul>
		</div>
	</section>

	<section>
		<h2>3. Your Control and Deletion</h2>

		<div class="subsection">
			<h3>3.1 Managing Local Data</h3>
			<ul>
				<li>
					<strong>Full Local Ownership:</strong> Because your workspace lives on your computer, you can
					export, back up, or permanently delete notes, speaker profiles, and dictation history at any
					time directly inside Komma or by removing your local data directory.
				</li>
				<li>
					<strong>Contact Us:</strong> If you have questions about this Privacy Policy, email us at
					<a href="mailto:support@komma.so">support@komma.so</a>.
				</li>
			</ul>
		</div>
	</section>
</LegalPage>
