import type { RequestHandler } from './$types';
import { getEnvVar, getKvNamespace } from '#lib/server/polar.ts';

const TRIAL_DURATION_SECS = 7 * 24 * 60 * 60;
const TRIAL_KEY_TTL_SECS = 180 * 24 * 60 * 60;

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

	const serverNow = Math.floor(Date.now() / 1000);
	let startedAt = serverNow;

	const kv = await getKvNamespace(platform, 'KOMMA_TRIALS');
	if (kv) {
		const kvKey = `trial:v1:${machineId.toLowerCase()}`;
		try {
			const existing = await kv.get(kvKey);
			if (existing) {
				const parsed = Number.parseInt(existing, 10);
				if (Number.isFinite(parsed) && parsed > 0) {
					startedAt = parsed;
				}
			} else {
				await kv.put(kvKey, String(serverNow), { expirationTtl: TRIAL_KEY_TTL_SECS });
			}
		} catch (err) {
			console.error('Failed to read/write trial anchor in KOMMA_TRIALS KV:', err);
			// Degrade safely on transient KV quota or availability errors rather than
			// returning unhandled HTTP 500 responses.
		}
	}

	const expiresAt = startedAt + TRIAL_DURATION_SECS;
	const secret = await getEnvVar(platform, 'KOMMA_TRIAL_SECRET');
	const sig = secret
		? await signTrialPayload(secret, machineId.toLowerCase(), startedAt, expiresAt, serverNow)
		: '';

	return Response.json({
		machine_id: machineId.toLowerCase(),
		started_at: startedAt,
		expires_at: expiresAt,
		server_now: serverNow,
		expired: serverNow >= expiresAt,
		sig
	});
};
