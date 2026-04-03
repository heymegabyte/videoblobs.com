import { IsEmail, ValidateNested, IsString } from 'class-validator';

import { AppConfig } from '../../app.config';
import { IsTrue } from '../../shared/validators/is-true.validator';
import { MergeFieldsDTO } from './merge-fields.dto';
import { Tags } from '../constants/tags.constant';

export class EmailTagDTO {
    @IsEmail()
    readonly email: string;
    @ValidateNested()
    readonly mergeFields: MergeFieldsDTO;
    @IsString()
    @IsTrue(value => Tags[AppConfig.url][value])
    readonly tag: string;
}
