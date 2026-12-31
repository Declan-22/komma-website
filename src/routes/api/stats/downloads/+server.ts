import type { RequestHandler } from './$types';
import { getEnvVar, getKvNamespace } from '#lib/server/polar.ts';

const TARGETS = [
	'windows-x64',
	'windows-arm64',
	'macos-arm64',
	'macos-x64',
	'linux-x64',
	'linux-arm64'
] as const;

function getLastNDays(days: number): string[] {
	const out: string[] = [];
	const now = new Date();
	for (let i = 0; i < days; i++) {
		const d = new Date(now.getTime() - i * 86_400_000);
		out.push(d.toISOString().slice(0, 10));
	}
	return out;
}

/**
 * Private aggregate download counter endpoint.
 * Authenticate with `?key=<STATS_SECRET>` (or `Authorization: Bearer <STATS_SECRET>`).
 * Falls back to `POLAR_WEBHOOK_SECRET` if `STATS_SECRET` is not set.
 */
export const GET: RequestHandler = async ({ request, platform }) => {
	const expectedSecret =
		(await getEnvVar(platform, 'STATS_SECRET')) ??
		(await getEnvVar(platform, 'POLAR_WEBHOOK_SECRET'));

	if (!expectedSecret) {
		return Response.json({ error: 'Stats secret is not configured' }, { status: 503 });
	}

	const url = new URL(request.url);
	const authHeader = request.headers.get('authorization');
	const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
	const provided = bearer ?? url.searchParams.get('key');

	if (!provided || provided !== expectedSecret) {
		return Response.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const kv = await getKvNamespace(platform, 'KOMMA_TRIALS');
	if (!kv) {
		return Response.json({ error: 'KV namespace is not bound' }, { status: 503 });
	}

	const days = getLastNDays(14);
	const [totalRaw, targetRaws, dayRaws] = await Promise.all([
		kv.get('downloads:v1:total'),
		Promise.all(TARGETS.map((t) => kv.get(`downloads:v1:target:${t}`))),
		Promise.all(days.map((d) => kv.get(`downloads:v1:day:${d}`)))
	]);

	const byTarget: Record<string, number> = {};
	TARGETS.forEach((t, idx) => {
		byTarget[t] = Number.parseInt(targetRaws[idx] ?? '0', 10) || 0;
	});

	const last14Days: Record<string, number> = {};
	days.forEach((d, idx) => {
		const count = Number.parseInt(dayRaws[idx] ?? '0', 10) || 0;
		if (count > 0) {
			last14Days[d] = count;
		}
	});

	return Response.json(
		{
			total: Number.parseInt(totalRaw ?? '0', 10) || 0,
			by_target: byTarget,
			last_14_days: last14Days
		},
		{
			headers: {
				'Cache-Control': 'no-store'
			}
		}
	);
};
