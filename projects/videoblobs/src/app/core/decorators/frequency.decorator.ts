export function Frequency(uid: string, time: number): MethodDecorator {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const original = descriptor.value;
    descriptor.value = function(...args) {
      const lastExecutionTime = localStorage.getItem('Frequency' + uid);
      if (lastExecutionTime) {
        const executionTime = parseInt(lastExecutionTime, 10);
        if (isNaN(executionTime)) {
          localStorage.setItem('Frequency' + uid, new Date().getTime().toString());
          return original.apply(this, args);
        } else {
          if (new Date().getTime() - executionTime > time) {
            localStorage.setItem('Frequency' + uid, new Date().getTime().toString());
            return original.apply(this, args);
          } else {
            // Ignore request
          }
        }
      } else {
        localStorage.setItem('Frequency' + uid, new Date().getTime().toString());
        return original.apply(this, args);
      }
    };
    return descriptor;
  };
}
