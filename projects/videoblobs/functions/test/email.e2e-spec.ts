import { Test, TestingModule } from '@nestjs/testing';
import * as firebase from 'firebase';
import * as request from 'supertest';

import { AppConfig } from './../src/app.config';
import { AppModule } from './../src/app.module';
import { AppService } from './../src/app.service';

describe('EmailController (e2e)', () => {
  let app;
  let appServiceRef;
  let hasInit = false;
  let token;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    if (!hasInit) {
      hasInit = true;
      firebase.initializeApp(AppConfig.firebase.app);
      await firebase
        .auth()
        .signInWithEmailAndPassword('e2e@test.com', 'e2epassword');
      token = await firebase
        .auth()
        .currentUser.getIdToken();
      appServiceRef = app.get(AppService);
    } else {
      const appService = app.get(AppService);
      appService.app = appServiceRef.app;
      appService.db = appServiceRef.db;
      appService.fcm = appServiceRef.fcm;
      appService.storage = appServiceRef.storage;
    }
  });

  /*it('/api/email/add-tag (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/add-tag')
      .set('Authorization', 'Bearer ' + token)
      .send({
          email: 'e2e@test.com',
          tag: 'feedback-given',
      })
      .expect(201);
  });

  it('/api/email/join-group (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/join-group')
      .set('Authorization', 'Bearer ' + token)
      .send({
          email: 'e2e@test.com',
          group: 'all-videos',
      })
      .expect(201);
  });

  it('/api/email/leave-group (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/leave-group')
      .set('Authorization', 'Bearer ' + token)
      .send({
          email: 'e2e@test.com',
          group: 'all-videos',
      })
      .expect(201);
  });

  it('/api/email/remove-tag (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/remove-tag')
      .set('Authorization', 'Bearer ' + token)
      .send({
          email: 'e2e@test.com',
          tag: 'feedback-given',
      })
      .expect(201);
  });*/

  it('/api/email/subscribe (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/subscribe')
      .send({
          email: 'e2e@test.com',
          mergeFields: {
            firstName: 'Brian',
            phoneNumber: '(412) 345-3338',
          },
      })
      .expect(201);
  });

  /*it('/api/email/unsubscribe (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/unsubscribe')
      .send({
        email: 'e2e@test.com',
      })
      .expect(201);
  });

  it('/api/email/update (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/email/update')
      .set('Authorization', 'Bearer ' + token)
      .send({
          newEmail: 'e2ee@test.com',
          email: 'e2e@test.com',
      })
      .expect(201);
  });*/
});
