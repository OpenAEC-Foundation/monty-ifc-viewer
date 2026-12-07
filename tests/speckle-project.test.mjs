import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/core/speckle-project.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
});
const { parseStreamParams, resolveModels } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);
const server = 'https://speckle.example.com';
const projectId = '5e0fe816a2';
const modelId = '1e024f2485';
const objectId = '6092c069f93aa63dbb900424b3ca8ab2';
const branch = (name, object = objectId) => ({ name, commits: { items: object ? [{ referencedObject: object }] : [] } });
const reply = data => new Response(JSON.stringify({ data }));

test('parses shared model/version links and legacy project/name links', () => {
  assert.deepEqual(parseStreamParams(`?url=${encodeURIComponent(`${server}/projects/${projectId}/models/${modelId}@7af331d0be`)}`), {
    projectId, modelId: `${modelId}@7af331d0be`,
  });
  assert.deepEqual(parseStreamParams(`?project=${projectId}&model=CLT%20woning`), {
    projectId, modelId: 'CLT woning', objectId: undefined,
  });
  for (const url of ['invalid', `http://example.com/projects/${projectId}`, `https://user:password@example.com/projects/${projectId}`, `${server}/projects/${projectId}/models/${modelId},other`]) {
    assert.equal(parseStreamParams(`?url=${encodeURIComponent(url)}`), null);
  }
  assert.equal(parseStreamParams(''), null);
});

test('resolves a shared model ID with the model API, using its real display name', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, `${server}/graphql`);
    const body = JSON.parse(options.body);
    assert.deepEqual(body.variables, { projectId, modelId });
    assert.match(body.query, /model\(id: \$modelId\)/);
    return reply({ project: { model: { name: 'CLT woning', versions: { items: [{ referencedObject: objectId }] } } } });
  });
  assert.deepEqual(await resolveModels(server, { projectId, modelId }), [{ name: 'CLT woning', objectId }]);
});

test('a pinned version does not silently load the newest version', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.variables.versionId, '7af331d0be');
    assert.match(body.query, /version\(id: \$versionId\)/);
    return reply({ project: { model: { name: 'CLT', version: { referencedObject: objectId } } } });
  });
  assert.deepEqual(await resolveModels(server, { projectId, modelId: `${modelId}@7af331d0be` }), [{ name: 'CLT', objectId }]);
});

test('legacy branch names including quotes remain GraphQL variables', async t => {
  const name = 'CLT "as built"';
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const body = JSON.parse(options.body);
    assert.equal(body.variables.branchName, name);
    assert.ok(!body.query.includes(name));
    return reply({ stream: { branch: branch(name) } });
  });
  assert.deepEqual(await resolveModels(server, { projectId, modelId: name }), [{ name, objectId }]);
});

test('loads subsequent branch pages and skips empty branches', async t => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    const { variables } = JSON.parse(options.body);
    calls++;
    assert.equal(variables.cursor, calls === 1 ? null : 'next-page');
    return reply({ stream: { branches: calls === 1
      ? { cursor: 'next-page', items: Array.from({ length: 100 }, (_, i) => branch(`model ${i}`, i === 0 ? null : objectId)) }
      : { cursor: null, items: [branch('last')] } } });
  });
  const models = await resolveModels(server, { projectId });
  assert.equal(calls, 2);
  assert.equal(models.length, 100);
  assert.equal(models.at(-1).name, 'last');
});

test('direct object links need no GraphQL request', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('unexpected fetch'));
  assert.deepEqual(await resolveModels(server, { projectId, objectId }), [{ name: 'Object', objectId }]);
});

test('distinguishes transport, GraphQL, missing-project and empty-project failures', async t => {
  const cases = [
    [async () => new Response('', { status: 403 }), /HTTP 403/],
    [async () => new Response(JSON.stringify({ errors: [{ message: 'Access denied' }], data: { stream: null } })), /Access denied/],
    [async () => reply({ stream: null }), /Project niet gevonden/],
    [async () => reply({ stream: { branches: { cursor: null, items: [branch('empty', null)] } } }), /Geen modellen met een gepubliceerde versie/],
    [async () => { throw new Error('network'); }, /niet bereikbaar/],
  ];
  for (const [fetch, expected] of cases) {
    t.mock.method(globalThis, 'fetch', fetch);
    await assert.rejects(resolveModels(server, { projectId }), expected);
    t.mock.restoreAll();
  }
});

test('missing model versions and repeated pagination fail visibly', async t => {
  t.mock.method(globalThis, 'fetch', async () => reply({ project: { model: { name: 'Empty', versions: { items: [] } } } }));
  await assert.rejects(resolveModels(server, { projectId, modelId }), /bevat nog geen objecten/);
  t.mock.restoreAll();
  t.mock.method(globalThis, 'fetch', async () => reply({ stream: { branches: {
    cursor: 'stuck', items: Array.from({ length: 100 }, () => branch('model')),
  } } }));
  await assert.rejects(resolveModels(server, { projectId }), /dezelfde pagina/);
});
