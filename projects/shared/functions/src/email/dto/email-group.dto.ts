import { IsEmail, ValidateNested, IsString } from 'class-validator';

import { AppConfig } from '../../app.config';
import { Groups } from '../constants/groups.constant';
import { IsTrue } from '../../shared/validators/is-true.validator';
import { MergeFieldsDTO } from './merge-fields.dto';

export class EmailGroupDTO {
    @IsEmail()
    readonly email: string;
    @IsString()
    @IsTrue(value => Groups[AppConfig.url][value])
    readonly group: string;
    @ValidateNested()
    readonly mergeFields: MergeFieldsDTO;
}
