import { AppInjector } from '@base/core/app.injector';
import { AuthService } from '@base/core/services/auth.service';
import { ComponentService } from '@base/core/services/component.service';
import { PushService } from '@base/core/services/push.service';
import { ToastButton } from '@ionic/core';
import { User } from '@base/core/user.static';

export function RequestPushPermission() {
  return function(target, key, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      if (!User.uid && (PushService.messagingBlocked || !PushService.messagingSupported)) {
        const authService: AuthService = AppInjector.get(AuthService);
        const components: ComponentService = AppInjector.get(ComponentService);
        const buttons: ToastButton[] = [
          {
            icon: 'log-in',
            text: 'Notifications.Login',
            side: 'end',
            handler: () => {
              authService.mediatedCredentialLogin();
            }
          }
        ];
        if (PushService.messagingBlocked) {
          components.snackbar(
            buttons,
            'Notifications.MessagingBlocked',
            null,
            'Notifications.MessagingBlockedTitle',
            null,
            'middle',
            6000
          );
        } else if (!PushService.messagingSupported) {
          components.snackbar(
            buttons,
            'Notifications.MessagingNotSupported',
            null,
            'Notifications.MessagingNotSupportedTitle',
            null,
            'middle',
            6000
          );
        }
      } else {
        PushService.requestPermission.next();
        return original.apply(this, args);
      }
    };
    return descriptor;
  };
}
