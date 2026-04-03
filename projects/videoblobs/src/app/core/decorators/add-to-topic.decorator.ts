export function AddToTopic(key: string): MethodDecorator {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args: any[]) {
      return original.apply(this, args);
    };
    return descriptor;
  };
}
