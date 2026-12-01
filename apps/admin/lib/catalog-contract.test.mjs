/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { POST_TOPIC_LABELS } from './post-topics.ts';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
test(
  'admin topic labels match every current app topic and server ID',
  {
    skip:
      !existsSync(new URL('../../../../app/src/features/topics/topics.ts', import.meta.url)) ||
      !existsSync(
        new URL('../../../../../backend/src/modules/posts/post-topics.ts', import.meta.url),
      ),
  },
  () => {
    const app = read('../../../../app/src/features/topics/topics.ts');
    const entries = [...app.matchAll(/t\('([^']+)', '([^']+)'/g)].map((match) => [
      match[1],
      match[2],
    ]);
    assert.equal(entries.length, 54);
    assert.deepEqual(POST_TOPIC_LABELS, Object.fromEntries(entries));
    const server = read('../../../../../backend/src/modules/posts/post-topics.ts');
    const ids = server.split('] as const;')[0];
    for (const [id, label] of entries) {
      assert.ok(ids.includes(`'${id}'`));
      assert.ok(server.includes(`'${id}': '${label}'`));
    }
  },
);
