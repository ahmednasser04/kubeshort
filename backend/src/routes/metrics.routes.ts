import { Router } from 'express';

import { register } from '../metrics/prometheus';

export const metricsRouter = Router();

metricsRouter.get('/', async (_req, res) => {
	res.setHeader('Content-Type', register.contentType);
	res.end(await register.metrics());
});