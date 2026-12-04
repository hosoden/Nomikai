import { describe, expect, it } from 'vitest';
import { basicAuthMiddleware } from './index.js';

describe('basicAuthMiddleware', () => {
  it('rejects requests without credentials when auth is configured', () => {
    process.env.BASIC_AUTH_USERNAME = 'campapp';
    process.env.BASIC_AUTH_PASSWORD = 'secret';

    const req = { headers: {} };
    const res = {
      statusCode: 200,
      headers: {},
      set(name, value) {
        this.headers[name] = value;
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      send() {
        return this;
      }
    };

    let called = false;
    basicAuthMiddleware(req, res, () => {
      called = true;
    });

    expect(called).toBe(false);
    expect(res.statusCode).toBe(401);
  });

  it('allows requests when credentials match', () => {
    process.env.BASIC_AUTH_USERNAME = 'campapp';
    process.env.BASIC_AUTH_PASSWORD = 'secret';

    const req = {
      headers: {
        authorization: 'Basic ' + Buffer.from('campapp:secret').toString('base64')
      }
    };
    const res = {
      statusCode: 200,
      headers: {},
      set() {},
      status(code) {
        this.statusCode = code;
        return this;
      },
      send() {
        return this;
      }
    };

    let called = false;
    basicAuthMiddleware(req, res, () => {
      called = true;
    });

    expect(called).toBe(true);
    expect(res.statusCode).toBe(200);
  });
});
