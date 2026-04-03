import { NetworkPlugin, NetworkStatus, WebPlugin } from '@capacitor/core';

declare let navigator: any;

export class NetworkPluginWeb extends WebPlugin implements NetworkPlugin {
  constructor() {
    super({
      name: 'Network',
      platforms: ['web']
    });
    this.registerWindowListener('networkChange', 'networkStatusChange');
    if (window) {
      window.addEventListener('online', () => {
        this.networkChange();
      });
      window.addEventListener('offline', () => {
        this.networkChange();
      });
    }
  }

  getStatus(): Promise<NetworkStatus> {
    return new Promise<NetworkStatus>((resolve, reject) => {
      if (navigator) {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (!connection) {
          return reject('NetInfo API not available in this browser');
        }
        const connected = navigator.onLine && (connection.type !== 'none' || connection.type >= 0);
        return resolve({
          connected: connected,
          connectionType: connected
            ? typeof connection.type === 'number'
              ? Object.getOwnPropertyNames(connection)[++connection.type]
              : connection.type || 'unknown'
            : 'none'
        });
      } else {
        return reject('window.navigator is not available in this browser');
      }
    });
  }

  private networkChange(): void {
    const event = new Event('networkChange');
    if (window) {
      window.dispatchEvent(event);
    }
  }
}

const Network = new NetworkPluginWeb();

export { Network };
