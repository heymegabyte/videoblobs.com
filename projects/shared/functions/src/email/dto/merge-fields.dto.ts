import { IsString, IsFQDN, IsNumber, IsOptional } from 'class-validator';

export class MergeFieldsDTO {
    @IsOptional()
    @IsString()
    readonly displayName?: string;
    @IsOptional()
    @IsNumber()
    readonly lastSeen?: number;
    @IsOptional()
    @IsString()
    readonly language?: string;
    @IsOptional()
    @IsString()
    readonly phoneNumber?: string;
    @IsOptional()
    @IsFQDN()
    readonly photoURL?: string;
    @IsOptional()
    @IsString()
    readonly uid?: string;
    @IsOptional()
    @IsString()
    readonly username?: string;
}
