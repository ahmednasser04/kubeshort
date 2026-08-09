import type { Server } from 'node:http';

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/env', () => ({
	env: {
		databaseUrl: 'postgresql://user:password@localhost:5432/kubeshort',
		frontendUrl: 'http://localhost:5173',
		isProduction: false,
		nodeEnv: 'test',
		port: 3000,
		publicBaseUrl: null,
		shortCodeLength: 8
	}
}));

describe('Prometheus metrics endpoint', () => {
	let server: Server;
	let baseUrl = '';

	beforeAll(async () => {
		const { default: app } = await import('../src/app');

		server = app.listen(0);

		await new Promise<void>((resolve) => {
			server.once('listening', resolve);
		});

		const address = server.address();

		if (!address || typeof address === 'string') {
			throw new Error('Failed to resolve the test server port.');
		}

		baseUrl = `http://127.0.0.1:${address.port}`;
	});

	afterAll(async () => {
		await new Promise<void>((resolve, reject) => {
			server.close((error) => {
				if (error) {
					reject(error);
					return;
				}

				resolve();
			});
		});
	});

	it('returns Prometheus metrics for requests and default Node.js collectors', async () => {
		const healthResponse = await fetch(`${baseUrl}/health`);
		expect(healthResponse.status).toBe(200);

		const missingResponse = await fetch(`${baseUrl}/missing`);
		expect(missingResponse.status).toBe(404);

		const response = await fetch(`${baseUrl}/metrics`);
		const body = await response.text();

		expect(response.status).toBe(200);
		expect(response.headers.get('content-type')).toContain('text/plain');
		expect(body).toContain('http_requests_total{method="GET",route="/health",status_code="200"} 1');
		expect(body).toContain('http_request_duration_seconds_count{method="GET",route="/health",status_code="200"} 1');
		expect(body).toContain('http_errors_total{method="GET",route="unmatched",status_code="404"} 1');
		expect(body).toContain('process_cpu_user_seconds_total');
	});
});