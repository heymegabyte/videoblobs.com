import { IsEmail, ValidateNested } from 'class-validator';

import { MergeFieldsDTO } from './merge-fields.dto';

export class EmailUpdateDTO {
    @IsEmail()
    readonly email: string;
    @ValidateNested()
    readonly mergeFields: MergeFieldsDTO;
    @IsEmail()
    readonly newEmail: string;
}
