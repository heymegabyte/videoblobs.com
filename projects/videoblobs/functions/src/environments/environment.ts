import { environment as sharedEnvironment } from './environment.shared';

export const environment = {
  ...sharedEnvironment,
  enableTracing: false,
  features: {
    serviceWorker: false
  },
  logger: {
    debug: true,
    initialized: false,
    method: false
  },
  origin: 'http://localhost:8100',
  production: false,
  updateCheckInterval: 30 * 1000
};

export default environment;
