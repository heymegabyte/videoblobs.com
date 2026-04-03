import { environment as sharedEnvironment } from './environment.shared';

export const environment = {
  ...sharedEnvironment,
  enableTracing: false,
  features: {
    serviceWorker: true
  },
  logger: {
    debug: true,
    initialized: false,
    method: false
  },
  origin: 'https://videoblobs.com',
  production: true,
  updateCheckInterval: 60 * 1000
};

export default environment;
