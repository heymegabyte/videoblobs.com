import {registerDecorator, ValidationOptions, ValidationArguments} from 'class-validator';

export function IsTrue(property: any, validationOptions?: ValidationOptions) {
   return (object: object, propertyName: string) => {
        registerDecorator({
            name: 'IsTrue',
            target: object.constructor,
            propertyName,
            constraints: [property],
            options: validationOptions,
            validator: {
                validate(value: any, args: ValidationArguments): any {
                    if (typeof args.constraints[0] === 'function') {
                        return !!args.constraints[0].apply(null, [value]);
                    }
                }
            }
        });
   };
}
