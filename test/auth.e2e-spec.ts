import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  const creds = { email: 'Alice@Example.com', password: 'correct-horse' };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('registers, logs in and reads the profile', async () => {
    const reg = await request(app.getHttpServer())
      .post('/auth/register')
      .send(creds)
      .expect(201);
    expect(reg.body.accessToken).toEqual(expect.any(String));
    expect(reg.body.user.email).toBe('alice@example.com');
    expect(reg.body.user.passwordHash).toBeUndefined();

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ ...creds, email: 'alice@example.com' })
      .expect(200);

    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(me.body.id).toBe(reg.body.user.id);
  });

  it('rejects duplicate registration', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(creds)
      .expect(201);
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(creds)
      .expect(409);
  });

  it('rejects a wrong password', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(creds)
      .expect(201);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ ...creds, password: 'wrong-password' })
      .expect(401);
  });

  it('validates the request body', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: 'short' })
      .expect(400);
  });

  it('blocks protected routes without a valid token', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', 'Bearer garbage')
      .expect(401);
  });

  it('keeps public routes open', async () => {
    await request(app.getHttpServer()).get('/').expect(200);
  });
});
