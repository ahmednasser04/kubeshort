import type { RequestHandler } from 'express';

import {
	httpErrorsTotal,
	httpRequestDurationSeconds,
	httpRequestsTotal,
	getRouteLabel
} from '../metrics/prometheus';

export const prometheusMetrics: RequestHandler = (req, res, next) => {
	const startedAt = process.hrtime.bigint();

	res.on('finish', () => {
		const durationSeconds = Number(process.hrtime.bigint() - startedAt) / 1_000_000_000;
		const labels = {
			method: req.method,
			route: getRouteLabel(req),
			status_code: String(res.statusCode)
		};

		httpRequestsTotal.inc(labels);
		httpRequestDurationSeconds.observe(labels, durationSeconds);

		if (res.statusCode >= 400) {
			httpErrorsTotal.inc(labels);
		}
	});

	next();
};