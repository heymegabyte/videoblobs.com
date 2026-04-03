import { IsFQDN, IsString, IsOptional } from 'class-validator';

export class CommentEditDTO {
    @IsOptional()
    @IsFQDN()
    public readonly attachment?: string;
    @IsString()
    public readonly commentId: string;
    @IsString()
    public readonly conversationId: string;
    @IsString()
    public readonly message: string;
}
