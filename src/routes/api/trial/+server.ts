import type { RequestHandler } from './$types';
import { getEnvVar, getKvNamespace } from '#lib/server/polar.ts';

const TRIAL_DURATION_SECS = 7 * 24 * 60 * 60;
const TRIAL_KEY_TTL_SECS = 180 * 24 * 60 * 60;
const TRIAL_UNAVAILABLE_RETRY_AFTER_SECS = '60';

function trialUnavailableResponse(): Response {
	return Response.json(
		{ error: 'Trial service temporarily unavailable' },
		{
			status: 503,
			headers: {
				'Cache-Control': 'no-store',
				'Retry-After': TRIAL_UNAVAILABLE_RETRY_AFTER_SECS
			}
		}
	);
}

async function signTrialPayload(
	secret: string,
	machineId: string,
	startedAt: number,
	expiresAt: number,
	serverNow: number
): Promise<string> {
	const enc = new TextEncoder();
	const key = await crypto.subtle.importKey(
		'raw',
		enc.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	const msg = `${machineId}:${startedAt}:${expiresAt}:${serverNow}`;
	const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
	return Array.from(new Uint8Array(sigBuf))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

/**
 * Server-anchored immutable 7-day trial oracle for the Komma desktop app.
 * Persists `machine_id -> first_seen_unix_secs` in Cloudflare KV (KOMMA_TRIALS)
 * so uninstalling, deleting appdata, or rolling back the system clock never resets the trial.
 */
export const POST: RequestHandler = async ({ request, platform }) => {
	let body: { machine_id?: unknown };
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
	}

	const machineId = typeof body.machine_id === 'string' ? body.machine_id.trim() : '';
	if (!/^[a-f0-9]{32,128}$/i.test(machineId)) {
		return Response.json({ error: 'Invalid machine_id' }, { status: 400 });
	}

	const kv = await getKvNamespace(platform, 'KOMMA_TRIALS');
	const secret = await getEnvVar(platform, 'KOMMA_TRIAL_SECRET');
	if (!kv || !secret) {
		console.error('Trial service misconfigured: missing KOMMA_TRIALS or KOMMA_TRIAL_SECRET');
		return trialUnavailableResponse();
	}

	const normalizedMachineId = machineId.toLowerCase();
	const serverNow = Math.floor(Date.now() / 1000);
	const kvKey = `trial:v1:${normalizedMachineId}`;
	let startedAt: number;

	try {
		const existing = await kv.get(kvKey);
		if (existing != null) {
			const trimmed = existing.trim();
			if (!/^\d+$/.test(trimmed)) {
				console.error('Corrupted trial anchor in KOMMA_TRIALS KV:', { kvKey });
				return trialUnavailableResponse();
			}
			const parsed = Number.parseInt(trimmed, 10);
			if (!Number.isSafeInteger(parsed) || parsed <= 0) {
				console.error('Invalid trial anchor in KOMMA_TRIALS KV:', { kvKey });
				return trialUnavailableResponse();
			}
			startedAt = parsed;
		} else {
			await kv.put(kvKey, String(serverNow), { expirationTtl: TRIAL_KEY_TTL_SECS });
			startedAt = serverNow;
		}
	} catch (err) {
		console.error('Failed to read/write trial anchor in KOMMA_TRIALS KV:', err);
		return trialUnavailableResponse();
	}

	const expiresAt = startedAt + TRIAL_DURATION_SECS;
	const sig = await signTrialPayload(secret, normalizedMachineId, startedAt, expiresAt, serverNow);

	return Response.json({
		machine_id: normalizedMachineId,
		started_at: startedAt,
		expires_at: expiresAt,
		server_now: serverNow,
		expired: serverNow >= expiresAt,
		sig
	});
};
