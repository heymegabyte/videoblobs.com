import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/api/topic/subscribe (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/topic/subscribe')
      .send({
        token: 'fdsfsdjk34',
        topic: 'blah',
      })
      .expect(200);
  });

  it('/api/topic/unsubscribe (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/topic/unsubscribe')
      .send({
          token: 'blafjdskfsd',
          topic: 'blah',
      })
      .expect(200);
  });
});
