import { Body, Controller, Post, Req, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';

import { CommentDeleteDTO } from './dto/comment-delete.dto';
import { CommentEditDTO } from './dto/comment-edit.dto';
import { CommentPostDTO } from './dto/comment-post.dto';
import { CommentService } from './comment.service';
import { IsUserGuard } from '../shared/guards/is-user.guard';
import { OwnsCommentGuard } from '../shared/guards/owns-comment.guard';
import { UserRequest } from '../shared/interfaces/user-request.interface';

@Controller('api/comment')
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Post('delete')
  @UseGuards(OwnsCommentGuard)
  @UsePipes(ValidationPipe)
  public async deleteComment(@Body() body: CommentDeleteDTO, @Req() req: UserRequest) {
    await this.commentService.deleteComment(body);
  }

  @Post('edit')
  @UseGuards(OwnsCommentGuard)
  @UsePipes(ValidationPipe)
  public async editComment(@Body() body: CommentEditDTO, @Req() req: UserRequest) {
    await this.commentService.editComment(body);
  }

  @Post('post')
  @UseGuards(IsUserGuard)
  @UsePipes(ValidationPipe)
  public async postComment(@Body() body: CommentPostDTO, @Req() req: UserRequest) {
    return await this.commentService.postComment(body, req);
  }
}
