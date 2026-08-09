import type { Request } from 'express';
import {
	Counter,
	Histogram,
	collectDefaultMetrics,
	register
} from 'prom-client';

const httpMetricLabels = ['method', 'route', 'status_code'] as const;
const requestDurationBuckets = [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10];

collectDefaultMetrics({ register });

export const httpRequestsTotal = new Counter({
	help: 'Total number of HTTP requests.',
	labelNames: httpMetricLabels,
	name: 'http_requests_total',
	registers: [register]
});

export const httpRequestDurationSeconds = new Histogram({
	buckets: requestDurationBuckets,
	help: 'Duration of HTTP requests in seconds.',
	labelNames: httpMetricLabels,
	name: 'http_request_duration_seconds',
	registers: [register]
});

export const httpErrorsTotal = new Counter({
	help: 'Total number of HTTP error responses.',
	labelNames: httpMetricLabels,
	name: 'http_errors_total',
	registers: [register]
});

const normalizeRouteLabel = (value: string): string => {
	const normalized = value.replace(/\/+/g, '/').replace(/\/$/, '');

	return normalized.length > 0 ? normalized : '/';
};

export const getRouteLabel = (req: Request): string => {
	if (typeof req.route?.path === 'string') {
		return normalizeRouteLabel(`${req.baseUrl}${req.route.path}`);
	}

	if (Array.isArray(req.route?.path) && req.route.path.length > 0) {
		return normalizeRouteLabel(`${req.baseUrl}${req.route.path[0]}`);
	}

	return 'unmatched';
};

export { register };