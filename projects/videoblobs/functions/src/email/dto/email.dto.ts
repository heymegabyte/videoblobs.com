import { IsEmail, ValidateNested } from 'class-validator';

import { MergeFieldsDTO } from './merge-fields.dto';

export class EmailDTO {
    @IsEmail()
    readonly email: string;
    @ValidateNested()
    readonly mergeFields: MergeFieldsDTO;
}
