import { GoneException, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import * as firebase from 'firebase-admin';

import { AppConfig } from './app.config';
import { AppStatusCode } from './shared/constants/enums.constant';
import { AppLogger } from './shared/services/logger.service';

@Injectable()
export class AppService {
  public app;
  public db;
  public fcm;
  public storage;
  private isFirebase: boolean = false;

  constructor(private log: AppLogger) {
    this.isFirebase = !!process.env.GCLOUD_PROJECT;
    if (this.isFirebase) {
      this.log.log('Firebase for Cloud app initializing');
      this.app = firebase.initializeApp();
    } else if (!firebase.apps.length) {
      this.log.log('Firebase app initializing');
      this.app = firebase.initializeApp({
        credential: AppConfig.firebase.accountKey,
        databaseURL: AppConfig.firebase.app.databaseURL
      });
    }
    this.db = this.app.firestore();
    this.fcm = this.app.messaging();
    this.storage = this.app.storage();
  }

  public badRequest(message: string, code: AppStatusCode, error: any): void {
    this.log.error(message, error);
    throw new HttpException(
      {
        code,
        status: HttpStatus.BAD_REQUEST,
        error: message,
        debug: error
      },
      400
    );
  }

  public goneException(message: string, code: AppStatusCode, error?: any): void {
    this.log.error(message, error);
    throw new GoneException({
      code,
      status: HttpStatus.GONE,
      error: message
    });
  }

  public unauthorizedException(message: string, code: AppStatusCode, error: any): void {
    this.log.error(message, error);
    throw new UnauthorizedException({
      code,
      status: HttpStatus.UNAUTHORIZED,
      error: message
    });
  }
}
