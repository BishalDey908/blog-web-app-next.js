import test from 'node:test';
import assert from 'node:assert/strict';
import { hasAmplifyDatabaseConfig, isDatabaseConfigured } from '../src/lib/prisma.js';

const KEYS = [
  'AMPLIFY_BACKEND_BRANCH_ARN',
  'AMPLIFY_DATABASE_HOST',
  'AMPLIFY_DATABASE_PORT',
  'AMPLIFY_DATABASE_NAME',
  'DATABASE_URL',
];

function withEnv(overrides, fn) {
  const previous = new Map();
  for (const key of KEYS) {
    previous.set(key, process.env[key]);
    delete process.env[key];
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value !== undefined) process.env[key] = value;
  }
  try {
    return fn();
  } finally {
    for (const key of KEYS) {
      const old = previous.get(key);
      if (old === undefined) delete process.env[key];
      else process.env[key] = old;
    }
  }
}

test('hasAmplifyDatabaseConfig returns true when all Amplify Gen 3 relay variables are valid', () => {
  withEnv(
    {
      AMPLIFY_BACKEND_BRANCH_ARN:
        'arn:aws:amplifygen3:ap-south-1:123456789012:app/demo/environment/production/branch/production',
      AMPLIFY_DATABASE_HOST: 'demo.db.amplify.app',
      AMPLIFY_DATABASE_PORT: '5432',
      AMPLIFY_DATABASE_NAME: 'amplify',
    },
    () => {
      assert.equal(hasAmplifyDatabaseConfig(), true);
      assert.equal(isDatabaseConfigured(), true);
    }
  );
});

test('hasAmplifyDatabaseConfig rejects partial config or invalid ports', () => {
  withEnv(
    {
      AMPLIFY_BACKEND_BRANCH_ARN:
        'arn:aws:amplifygen3:ap-south-1:123456789012:app/demo/environment/production/branch/production',
      AMPLIFY_DATABASE_HOST: 'demo.db.amplify.app',
      AMPLIFY_DATABASE_PORT: 'not-a-port',
      AMPLIFY_DATABASE_NAME: 'amplify',
    },
    () => {
      assert.equal(hasAmplifyDatabaseConfig(), false);
      assert.equal(isDatabaseConfigured(), false);
    }
  );
});

test('isDatabaseConfigured accepts DATABASE_URL fallback without Amplify vars', () => {
  withEnv({ DATABASE_URL: 'postgresql://user:pass@localhost:5432/zerotrace' }, () => {
    assert.equal(hasAmplifyDatabaseConfig(), false);
    assert.equal(isDatabaseConfigured(), true);
  });
});
