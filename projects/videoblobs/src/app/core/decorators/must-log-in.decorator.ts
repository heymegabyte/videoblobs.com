import { AppInjector } from '@base/core/app.injector';
import { ComponentService } from '@base/core/services/component.service';
import { User } from '@base/core/user.static';
import { AuthService } from '@base/core/services/auth.service';

export function MustLogIn(translateKey = 'LoginModal.MustBeLoggedIn') {
  async function displayLogin() {
    const authService: AuthService = AppInjector.get(AuthService);
    const components: ComponentService = AppInjector.get(ComponentService);
    await Promise.all([authService.mediatedCredentialLogin(), components.toast(translateKey)]);
  }
  return function(target, key, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      if (!User.uid) {
        displayLogin();
        return;
      } else {
        return original.apply(this, args);
      }
    };
    return descriptor;
  };
}
