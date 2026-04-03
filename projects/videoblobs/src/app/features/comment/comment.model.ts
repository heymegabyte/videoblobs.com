import { CommentData, CommentDeleteDTO, CommentEditDTO } from '@base/constants';

export class CommentMessage {
  public attachment: string;
  public conversationId: string;
  public deleted: boolean;
  public deleteTime: Date;
  public doc: any;
  public downvotes: number;
  public editTime: Date;
  public id: string;
  public message: string;
  public original: CommentData;
  public publishTime: Date;
  public rating: number;
  public replies: number;
  public upvotes: number;
  public uuid: string;

  constructor(data: CommentData, conversationId: string) {
    this.original = data;
    this.conversationId = conversationId;
    if (data.attachment) {
      this.attachment = data.attachment;
    }
    this.deleted = !!data.deleted;
    if (data.deleteTime) {
      this.deleteTime = new Date(data.deleteTime);
    }
    this.downvotes = data.downvotes ? data.downvotes : 0;
    if (data.editTime) {
      this.editTime = new Date(data.editTime);
    }
    this.id = data.id ? data.id : 'Invalid ID';
    this.message = data.message ? data.message : 'No comment.';
    this.publishTime = data.publishTime ? new Date(data.publishTime) : new Date();
    this.rating = data.rating ? data.rating : 0;
    this.replies = data.replies ? data.replies : 0;
    this.upvotes = data.upvotes ? data.upvotes : 0;
    this.uuid = data.uuid ? data.uuid : 'Invalid UUID';
  }

  /*public get data(): CommentData {
        const comment: CommentData = {
            downvotes: this.downvotes,
            id: this.id,
            message: this.message,
            publishTime: this.publishTime.getTime(),
            rating: this.rating,
            replies: this.replies,
            upvotes: this.upvotes,
            uuid: this.uuid
        };
        if (this.attachment) {
            comment.attachment = this.attachment;
        }
        if (this.editTime) {
            comment.editTime = this.editTime.getTime();
        }
        return comment;
    }*/

  public get dataDelete(): CommentDeleteDTO {
    const comment: CommentDeleteDTO = {
      commentId: this.id,
      conversationId: this.conversationId
    };
    return comment;
  }

  public get dataEdit(): CommentEditDTO {
    const comment: CommentEditDTO = {
      commentId: this.id,
      conversationId: this.conversationId,
      message: this.message
    };
    if (this.attachment) {
      comment.attachment = this.attachment;
    }
    return comment;
  }

  public loadNewData(data: CommentMessage) {
    if (data.attachment) {
      this.attachment = data.attachment;
    }
    this.deleted = !!data.deleted;
    if (data.deleteTime) {
      this.deleteTime = new Date(data.deleteTime);
    }
    this.downvotes = data.downvotes ? data.downvotes : 0;
    if (data.editTime) {
      this.editTime = new Date(data.editTime);
    }
    this.message = data.message ? data.message : 'No comment.';
    this.rating = data.rating ? data.rating : 0;
    this.replies = data.replies ? data.replies : 0;
    this.upvotes = data.upvotes ? data.upvotes : 0;
  }
}
