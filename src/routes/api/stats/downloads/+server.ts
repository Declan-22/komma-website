import type { RequestHandler } from './$types';
import { getEnvVar } from '#lib/server/polar.ts';

const TARGETS = [
	'windows-x64',
	'windows-arm64',
	'macos-arm64',
	'macos-x64',
	'linux-x64',
	'linux-arm64'
] as const;

const DEFAULT_ANALYTICS_DATASET = 'komma_downloads';

interface AnalyticsEngineSqlResponse<Row> {
	data?: Row[];
}

interface TargetCountRow {
	target?: string;
	count?: number | string;
}

interface DayCountRow {
	day?: string;
	count?: number | string;
}

function parseCount(value: number | string | undefined): number {
	const parsed = typeof value === 'number' ? value : Number(value);
	return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
}

async function queryAnalyticsEngine<Row>(
	accountId: string,
	apiToken: string,
	sql: string
): Promise<Row[]> {
	const response = await fetch(
		`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/analytics_engine/sql`,
		{
			method: 'POST',
			headers: {
				Authorization: `Bearer ${apiToken}`,
				'Content-Type': 'text/plain'
			},
			body: sql
		}
	);

	if (!response.ok) {
		throw new Error(`Analytics Engine SQL query failed with status ${response.status}`);
	}

	const payload = (await response.json()) as AnalyticsEngineSqlResponse<Row>;
	return Array.isArray(payload.data) ? payload.data : [];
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

	const accountId = await getEnvVar(platform, 'CF_ACCOUNT_ID');
	const apiToken = await getEnvVar(platform, 'CF_ANALYTICS_API_TOKEN');
	if (!accountId || !apiToken) {
		return Response.json(
			{ error: 'Download analytics query credentials are not configured' },
			{ status: 503 }
		);
	}

	const configuredDataset =
		(await getEnvVar(platform, 'DOWNLOAD_ANALYTICS_DATASET')) ?? DEFAULT_ANALYTICS_DATASET;
	if (!/^[a-zA-Z0-9_]+$/.test(configuredDataset)) {
		return Response.json({ error: 'Invalid analytics dataset name' }, { status: 500 });
	}

	const targetSql = `SELECT blob1 AS target, SUM(_sample_interval * double1) AS count FROM ${configuredDataset} GROUP BY target FORMAT JSON`;
	const dailySql = `SELECT blob2 AS day, SUM(_sample_interval * double1) AS count FROM ${configuredDataset} WHERE timestamp >= NOW() - INTERVAL '14' DAY GROUP BY day ORDER BY day DESC FORMAT JSON`;

	let targetRows: TargetCountRow[];
	let dayRows: DayCountRow[];
	try {
		[targetRows, dayRows] = await Promise.all([
			queryAnalyticsEngine<TargetCountRow>(accountId, apiToken, targetSql),
			queryAnalyticsEngine<DayCountRow>(accountId, apiToken, dailySql)
		]);
	} catch (err) {
		console.error('Failed to query download analytics:', err);
		return Response.json({ error: 'Failed to query download analytics' }, { status: 503 });
	}

	const byTarget: Record<string, number> = {};
	for (const target of TARGETS) {
		byTarget[target] = 0;
	}

	let total = 0;
	for (const row of targetRows) {
		const count = parseCount(row.count);
		total += count;
		if (row.target && row.target in byTarget) {
			byTarget[row.target] = count;
		}
	}

	const last14Days: Record<string, number> = {};
	for (const row of dayRows) {
		const count = parseCount(row.count);
		if (row.day && count > 0) {
			last14Days[row.day] = count;
		}
	}

	return Response.json(
		{
			total,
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
