<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';
	import { PLATFORM_MANIFEST } from '#lib/data/kommaSpecs.ts';
</script>

<LegalPage
	title="Terms of Service"
	metaTitle="Terms of Service & Software License | Komma"
	metaDescription="Terms of Service for the Komma desktop app and website covering your software license, full ownership of local notes and recordings, and recording consent."
	intro='Welcome to Komma! These Terms of Service govern your access to and use of the Komma desktop application and website (collectively, "Komma"). By downloading or using Komma, you agree to these terms.'
>
	<section>
		<h2>1. Using Komma</h2>

		<div class="subsection">
			<h3>1.1 Software License</h3>
			<ul>
				<li>
					<strong>Grant of License:</strong> We grant you a personal, non-exclusive, non-transferable,
					revocable license to install and use Komma on compatible {PLATFORM_MANIFEST.summary} devices in
					accordance with your plan or license tier.
				</li>
				<li>
					<strong>Restrictions:</strong> You may not resell, redistribute, or reverse-engineer the
					application except where expressly permitted by applicable law.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>1.2 Your Content</h3>
			<ul>
				<li>
					<strong>Full Ownership:</strong> You retain complete ownership of everything you speak,
					dictate, transcribe, or write in Komma. We claim no rights or license over your notes or
					recordings.
				</li>
				<li>
					<strong>Local Backups:</strong> Because Komma stores your notes and transcripts locally on
					your computer, you are responsible for maintaining backups of your local files.
				</li>
			</ul>
		</div>
	</section>

	<section>
		<h2>2. Recording and AI Output</h2>

		<div class="subsection">
			<h3>2.1 Recording Consent</h3>
			<ul>
				<li>
					<strong>Legal Compliance:</strong> Recording calls, meetings, or conversations may be subject
					to one-party or all-party consent laws in your jurisdiction.
				</li>
				<li>
					<strong>Your Responsibility:</strong> Because Komma captures audio locally without joining
					calls as a visible bot, you are solely responsible for informing participants and obtaining
					any required consent before recording.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>2.2 Local Models and Accuracy</h3>
			<ul>
				<li>
					<strong>Review Important Output:</strong> Automated speech recognition, speaker diarization,
					and AI note enhancement can occasionally contain errors or misattributions. Always review
					important transcripts before relying on them for medical, legal, or financial decisions.
				</li>
				<li>
					<strong>Third-Party Model Weights:</strong> Downloadable open speech and language models used
					inside Komma remain subject to their respective model licenses.
				</li>
			</ul>
		</div>
	</section>

	<section>
		<h2>3. Disclaimers and Updates</h2>

		<div class="subsection">
			<h3>3.1 Limitation of Liability</h3>
			<ul>
				<li>
					<strong>Provided As Is:</strong> Komma is provided "as is" and "as available" without
					warranties of any kind, whether express or implied.
				</li>
				<li>
					<strong>Liability Cap:</strong> To the fullest extent permitted by law, Komma and its
					contributors are not liable for any indirect, incidental, special, consequential, or
					data-loss damages arising from your use of the software.
				</li>
			</ul>
		</div>

		<div class="subsection">
			<h3>3.2 Changes to These Terms</h3>
			<ul>
				<li>
					<strong>Revisions:</strong> We may update these Terms of Service as Komma evolves. Continued
					use of Komma after updated terms are posted constitutes acceptance of the revised terms.
				</li>
			</ul>
		</div>
	</section>
</LegalPage>
