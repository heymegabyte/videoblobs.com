import { IsString } from 'class-validator';

export class CommentDeleteDTO {
    @IsString()
    public readonly commentId: string;
    @IsString()
    public readonly conversationId: string;
}
