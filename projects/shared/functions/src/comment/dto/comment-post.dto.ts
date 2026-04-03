import { IsFQDN, IsString, IsOptional } from 'class-validator';

export class CommentPostDTO {
    @IsOptional()
    @IsFQDN()
    public readonly attachment?: string;
    @IsString()
    public readonly conversationId: string;
    @IsString()
    public readonly message: string;
    @IsString()
    public readonly replyTo: string;
}
