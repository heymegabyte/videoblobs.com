import { Module } from '@nestjs/common';

import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  controllers: [CommentController],
  imports: [SharedModule],
  providers: [CommentService]
})
export class CommentModule {}
