import { environment } from '@environment';
import { LoggerService } from '@base/core/services/logger.service';

export interface FunctionLoggerOptions {
  logger?: any;
  withArgs?: boolean | string[];
  withTime?: boolean;
}

const STRIP_COMMENTS = /((\/\/.*$)|(\/\*[\s\S]*?\*\/))/gm;
const ARGUMENT_NAMES = /([^\s,]+)/g;

const defaultFunctionLoggerOptions: any = {
  logger: LoggerService.log,
  withArgs: true,
  withTime: true
};

const defaultClassOptions: any = {
  loggerOptions: defaultFunctionLoggerOptions
};

export const getMonkeyPatchMethod = function(method: Function, methodName: string, options: any): Function {
  return function(...args) {
    log(true, this, methodName, method, args, options);
    const result = method.apply(this, args);
    log(false, this, methodName, method, args, options);
    return result;
  };
};

export function DisableMethodLogger(): Function {
  return function(target, methodName: string, descriptor) {
    if (descriptor === undefined) {
      descriptor = Object.getOwnPropertyDescriptor(target, methodName);
    }
    const originalMethod = descriptor.value;
    originalMethod.__loggerMonkeyPatchCompleted = true;
    return descriptor;
  };
}

export function Service(options = defaultClassOptions): Function {
  if (environment.logger.method) {
    return function(target) {
      Object.getOwnPropertyNames(target.prototype)
        .filter(function(methodName: string): boolean {
          return !options.loggedMethodsNames || options.loggedMethodsNames.indexOf(methodName) !== -1;
        })
        .forEach(function(methodName: string): void {
          const originalMethod = target.prototype[methodName];

          // set by method logger decorator for disabling the method log
          if (typeof originalMethod !== 'function' || originalMethod.__loggerMonkeyPatchCompleted === true) {
            return;
          }

          target.prototype[methodName] = getMonkeyPatchMethod(originalMethod, methodName, options.loggerOptions);
        });
    };
  } else {
    return function(target) {
      return target;
    };
  }
}

function getArgsStrings(argValues: any[], func: Function, options: FunctionLoggerOptions): string[] {
  const fnStr = func.toString().replace(STRIP_COMMENTS, '');
  const argNames: string[] | null = fnStr.slice(fnStr.indexOf('(') + 1, fnStr.indexOf(')')).match(ARGUMENT_NAMES);
  if (argNames === null) {
    return [];
  } else {
    const requiredArgNames = options.withArgs instanceof Array ? options.withArgs : argNames;
    return requiredArgNames
      .map(function(argName: string): number {
        return argNames.indexOf(argName);
      })
      .map(function(argNameIndex: number): string {
        if (argNameIndex === -1 || argNameIndex >= argValues.length) {
          return '';
        } else {
          return `[${argNames[argNameIndex]}=${argValues[argNameIndex]}]`;
        }
      });
  }
}

function getClassName(instance): string {
  return instance.constructor ? instance.constructor.name : null;
}

function getTime(): string {
  return new Date().toLocaleString().replace(',', '');
}

function log(
  isStart: boolean,
  targetInstance,
  functionName,
  originalFunction,
  functionArgsVals,
  options: FunctionLoggerOptions
): void {
  const time = options.withTime ? `[${getTime()}]` : '';
  const className = getClassName(targetInstance);
  const classNameStr = className ? `${className}::` : '';
  const args = options.withArgs ? getArgsStrings(functionArgsVals, originalFunction, options) : null;
  options.logger(`${time}\t${classNameStr}${functionName}\t${isStart ? 'START' : 'END'}`);

  if (args && args.length) {
    options.logger(`\tFunction arguments:\t${args.join(' ')}`);
  }
}
