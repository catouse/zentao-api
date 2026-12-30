import { afterEach, beforeEach, expect, test } from 'bun:test';
import { ZentaoClient, getModuleActionParams, request, setGlobalOptions, type BuiltinRequestName } from '../src/index';
import { resetModuleDefinitions } from '../src/modules/registry';

beforeEach(() => {
  resetModuleDefinitions();
  setGlobalOptions({ version: '22.7' });
});

afterEach(() => {
  resetModuleDefinitions();
  setGlobalOptions({ version: undefined });
});

const space = { id: 10, name: '研发空间', code: 'dev', desc: '', acl: 'open', auth: 'extend' };
const repos = [
  { id: 21, name: 'demo', url: { http: 'https://git.example.com/dev/demo.git', ssh: 'git@git.example.com:dev/demo.git' } },
  { id: 22, name: 'no-clone-url', url: {} },
];
const createParams = { space: 10, product: [12], name: 'demo' };
const sshParams = { name: 'coder', publicKey: 'ssh-ed25519 <test-public-key> coder' };

test('coder lists use the documented routes, pagination and result fields after a reset', async () => {
  const received: { method: string; path: string; query: Record<string, string>; token: string | null }[] = [];
  let emptyProduct = false;
  const server = Bun.serve({ port: 0, fetch(req) {
    const url = new URL(req.url);
    received.push({ method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), token: req.headers.get('Token') });
    if (url.pathname === '/api.php/v2/products/12/repos') return Response.json({ status: 'success', repos: emptyProduct ? [] : repos });
    const pageID = Number(url.searchParams.get('pageID'));
    return Response.json({
      status: 'success',
      [url.pathname.endsWith('/spaces') ? 'spaces' : 'repos']: pageID === 99 ? [] : url.pathname.endsWith('/spaces') ? [space] : repos,
      pager: { pageID, recPerPage: Number(url.searchParams.get('recPerPage')), recTotal: 35, pageTotal: 4 },
    });
  } });
  try {
    const client = new ZentaoClient({ baseUrl: server.url.href, token: 'test-token' });
    await expect(request('space', {}, { client })).resolves.toMatchObject({
      status: 'success', data: [space], pager: { total: 35, page: 1, recPerPage: 20 },
    });
    await expect(request('repo/list', { spaceID: 10, page: 2, orderBy: 'name_desc' }, { client, recPerPage: '10' }))
      .resolves.toMatchObject({ status: 'success', data: repos, pager: { total: 35, page: 2, recPerPage: 10 } });
    const productRepos = await request('product/repos', { productID: 12, pageID: 2, orderBy: 'name_desc' }, { client, recPerPage: '10' });
    expect(productRepos.data).toEqual(repos);
    expect(productRepos.pager).toBeUndefined();
    await expect(request('repo', { spaceID: 10, pageID: 99 }, { client }))
      .resolves.toMatchObject({ status: 'success', data: [], pager: { total: 35, page: 99, recPerPage: 20 } });
    await expect(request('space/list', { pageID: 99 }, { client }))
      .resolves.toMatchObject({ status: 'success', data: [], pager: { total: 35, page: 99, recPerPage: 20 } });
    emptyProduct = true;
    await expect(request('product/repos', { productID: 12 }, { client })).resolves.toMatchObject({ status: 'success', data: [] });
    expect(received).toEqual([
      { method: 'GET', path: '/api.php/v2/spaces', query: { pageID: '1', recPerPage: '20' }, token: 'test-token' },
      { method: 'GET', path: '/api.php/v2/spaces/10/repos', query: { pageID: '2', recPerPage: '10', orderBy: 'name_desc' }, token: 'test-token' },
      { method: 'GET', path: '/api.php/v2/products/12/repos', query: {}, token: 'test-token' },
      { method: 'GET', path: '/api.php/v2/spaces/10/repos', query: { pageID: '99', recPerPage: '20', orderBy: 'id_desc' }, token: 'test-token' },
      { method: 'GET', path: '/api.php/v2/spaces', query: { pageID: '99', recPerPage: '20' }, token: 'test-token' },
      { method: 'GET', path: '/api.php/v2/products/12/repos', query: {}, token: 'test-token' },
    ]);
  } finally { server.stop(true); }
});

test.each(['flat', 'object', 'json'])('coder writes send JSON bodies and preserve IDs and messages with %s input', async input => {
  const received: { method: string; path: string; contentType: string | null; body: unknown }[] = [];
  const created = { status: 'success', id: 21, message: '保存成功' };
  const sshCreated = { status: 'success', message: '保存成功' };
  const server = Bun.serve({ port: 0, async fetch(req) {
    const url = new URL(req.url);
    received.push({ method: req.method, path: url.pathname + url.search, contentType: req.headers.get('Content-Type'), body: await req.json() });
    return Response.json(url.pathname.endsWith('/repos') ? created : sshCreated);
  } });
  const paramsFor = (params: Record<string, unknown>) => input === 'flat' ? params : { data: input === 'json' ? JSON.stringify(params) : params };
  try {
    const client = new ZentaoClient(server.url.href);
    await expect(request('repo/create', paramsFor(createParams), { client }))
      .resolves.toMatchObject({ status: 'success', data: created, message: '保存成功' });
    const privateRepo = { ...createParams, name: 'demo_private', desc: '项目代码库', acl: 'private', members: ['alice', 'bob'] };
    await request('repo/create', paramsFor(privateRepo), { client });
    await expect(request('my/createSSH', paramsFor(sshParams), { client }))
      .resolves.toMatchObject({ status: 'success', data: '保存成功', message: '保存成功' });
    expect(received).toEqual([
      { method: 'POST', path: '/api.php/v2/repos', contentType: 'application/json', body: { ...createParams, desc: '', acl: 'open', members: [] } },
      { method: 'POST', path: '/api.php/v2/repos', contentType: 'application/json', body: privateRepo },
      { method: 'POST', path: '/api.php/v2/my/sshkeys', contentType: 'application/json', body: sshParams },
    ]);
    expect(await request('repo/create', paramsFor(createParams), { client, raw: true })).toEqual(created);
    expect(await request('my/createSSH', paramsFor(sshParams), { client, raw: true })).toEqual(sshCreated);
  } finally { server.stop(true); }
});

test('coder actions reject missing path and body fields before sending a request', async () => {
  let received = 0;
  const server = Bun.serve({ port: 0, fetch() { received++; return Response.json({ status: 'success' }); } });
  try {
    const client = new ZentaoClient(server.url.href);
    const cases: [string, Record<string, unknown>, string][] = [
      ['repo/list', {}, 'spaceID'],
      ['product/repos', {}, 'productID'],
      ['repo/create', { product: [12], name: 'demo' }, 'space'],
      ['repo/create', { space: 10, name: 'demo' }, 'product'],
      ['repo/create', { space: 10, product: [12] }, 'name'],
      ['my/createSSH', { publicKey: sshParams.publicKey }, 'name'],
      ['my/createSSH', { name: 'coder' }, 'publicKey'],
    ];
    for (const [name, params, field] of cases) {
      await expect(request(name, params, { client })).rejects.toMatchObject({ code: 'E_MISSING_PARAM', message: `Missing required parameter: ${field}` });
    }
    expect(received).toBe(0);
  } finally { server.stop(true); }
});

const actions: [string, Record<string, unknown>][] = [
  ['space/list', {}],
  ['repo/list', { spaceID: 10 }],
  ['repo/create', createParams],
  ['product/repos', { productID: 12 }],
  ['my/createSSH', sshParams],
];

test.each(actions)('%s retains business and form failures instead of reporting success', async (name, params) => {
  let result: unknown;
  const server = Bun.serve({ port: 0, fetch: () => Response.json(result) });
  try {
    const client = new ZentaoClient(server.url.href);
    const message = { publicKey: ['公钥格式错误'] };
    for (const status of [{ status: 'fail' }, { result: 'fail' }, { status: 'success', result: 'fail' }]) {
      result = { ...status, message };
      await expect(request(name, params, { client })).resolves.toMatchObject({ status: 'fail', rawMessage: message, raw: { ...status, status: 'fail', message } });
      await expect(request(name, params, { client, throwOnFail: true })).rejects.toMatchObject({ code: 'E_API_FAILED' });
      expect(await request(name, params, { client, raw: true })).toEqual(result);
    }
    for (result of [{ error: 'Access not allowed' }, {}, [], null, 'Saved']) {
      await expect(request(name, params, { client })).resolves.toMatchObject({ status: 'fail' });
    }
  } finally { server.stop(true); }
});

test.each(actions)('%s propagates HTTP errors and rejects non-JSON HTTP 200 responses', async (name, params) => {
  let response = new Response('Service unavailable', { status: 503 });
  const server = Bun.serve({ port: 0, fetch: () => response.clone() });
  try {
    const client = new ZentaoClient(server.url.href);
    for (const status of [400, 403, 404, 503]) {
      response = Response.json({ status: 'fail', message: 'Request failed' }, { status });
      await expect(request(name, params, { client })).rejects.toMatchObject({ code: 'E_HTTP_ERROR', details: { status } });
    }
    const responseText = 'ERROR: coder API not found.';
    response = new Response(responseText, { headers: { 'Content-Type': 'text/html' } });
    await expect(request(name, params, { client })).resolves.toMatchObject({ status: 'fail', raw: { httpStatus: 200, responseText } });
  } finally { server.stop(true); }
});

test('23.1 lists keep their own filters, result fields and pagination', async () => {
  setGlobalOptions({ version: '23.1' });
  const page = { pageID: '1', recPerPage: '20' };
  const pager = { pageID: 1, recPerPage: 20, recTotal: 1 };
  const filters = { repoID: 21, spaceID: 10, objectID: 5, allRepo: 1, mode: 'creator', param: 'alice' };
  const cases: [BuiltinRequestName, Record<string, unknown>, string, Record<string, string>, string][] = [
    ['space/members', { spaceID: 10 }, '/spaces/10/members', {}, 'members'],
    ['repo/listAll', {}, '/repos', { ...page, orderBy: 'id_desc' }, 'repoList'],
    ['repo/listAll', { spaceID: 10, orderBy: 'name_asc' }, '/repos', { ...page, orderBy: 'name_asc', spaceID: '10' }, 'repoList'],
    ['repo/webhooks', { repoID: 21 }, '/repos/21/webhooks', { ...page, orderBy: 'createdDate_desc' }, 'webhooks'],
    ['repo/webhookLogs', { repoID: 21, webhookID: 2 }, '/repos/21/webhooks/2/executions', { ...page, orderBy: 'created_desc' }, 'logs'],
    ['ppm/list', {}, '/ppms', { ...page, orderBy: 'id_desc', mode: 'status', param: 'opened' }, 'ppmList'],
    ['ppm/list', filters, '/ppms', {
      ...page, orderBy: 'id_desc', repoID: '21', spaceID: '10', objectID: '5', allRepo: '1', mode: 'creator', param: 'alice',
    }, 'ppmList'],
  ];
  let reply: unknown;
  const received: unknown[] = [];
  const server = Bun.serve({ port: 0, fetch(req) {
    const url = new URL(req.url);
    received.push([req.method, url.pathname, Object.fromEntries(url.searchParams)]);
    return Response.json(reply);
  } });
  try {
    const client = new ZentaoClient(server.url.href);
    for (const [name, params, path, query, field] of cases) {
      const rows = [{ id: 1, name: field }];
      const paged = field !== 'members';
      reply = { status: 'success', [field]: rows, ...(paged && { pager }) };
      const result = await request(name, params, { client });
      expect(received.pop(), name).toEqual(['GET', '/api.php/v2' + path, query]);
      expect(result.data, name).toEqual(rows);
      expect(result.pager, name).toEqual(paged ? { page: 1, recPerPage: 20, total: 1 } : undefined);
    }
    expect(received).toHaveLength(0);
  } finally { server.stop(true); }
});

test('space details fill partial edits and commit details retain the diff, including an empty first commit diff', async () => {
  setGlobalOptions({ version: 'ipd6.1' });
  const detail = { ...space, manager: ['alice'], member: ['bob'] };
  const commit = { sha: 'abc123', title: 'New feature' };
  const received: string[] = [];
  let diff = '+change';
  let edit: unknown;
  const server = Bun.serve({ port: 0, async fetch(req) {
    const url = new URL(req.url);
    received.push(req.method + ' ' + url.pathname + url.search);
    if (req.method === 'PUT') {
      edit = await req.json();
      return Response.json({ status: 'success', id: 10 });
    }
    return Response.json(url.pathname.includes('/commits/')
      ? { status: 'success', commit, diff } : { status: 'success', space: detail });
  } });
  try {
    const client = new ZentaoClient(server.url.href);
    expect((await request('space/10', {}, { client })).data).toEqual(detail);
    await request('space/update', { spaceID: 10, name: '平台' }, { client, autoFill: true });
    expect(edit).toEqual({ name: '平台', code: 'dev', manager: ['alice'], desc: '', acl: 'open', auth: 'extend' });
    const params = { repoID: 21, revision: commit.sha };
    expect((await request('repo/getCommit', params, { client })).data).toEqual({ commit, diff });
    diff = '';
    expect((await request('repo/getCommit', { ...params, revision: 'feature/api' }, { client })).data).toEqual({ commit, diff });
    expect(received).toEqual([
      'GET /api.php/v2/spaces/10', 'GET /api.php/v2/spaces/10', 'PUT /api.php/v2/spaces/10',
      'GET /api.php/v2/repos/21/commits/abc123', 'GET /api.php/v2/repos/21/commits/feature%2Fapi',
    ]);
  } finally { server.stop(true); }
});

test('23.1 writes separate path parameters from JSON, preserve nested values and return receipts', async () => {
  setGlobalOptions({ version: 'biz14.1' });
  const provider = { type: 'GitLab', id: 6, host: 'https://git.example.com', slug: 'group/demo', projectID: '42' };
  const members = { account: ['dev1', 'dev2'], role: ['member', 'member'], group: [[3], []], repo: [[], [21]] };
  const hook = { name: 'Build', targetURL: 'https://example.com/hook', SSL: false, triggerEvent: 1, customEvent: ['branch_created'] };
  const branch = { branchFrom: 'main', branchName: 'feature/api', linkObjectType: 'task', linkObjectID: 7 };
  const ppm = { repoID: 21, sourceBranch: branch.branchName, targetBranch: 'main', title: 'API', reviewer: ['alice'] };
  const imports = { spaceID: 10, name: 'demo', acl: 'private', mirror: false, product: '12', provider, members: ['alice'] };
  const cases: [BuiltinRequestName, string, Record<string, unknown>, Record<string, unknown>?][] = [
    ['space/create', 'POST /spaces', {}, { name: '研发', code: 'dev', manager: ['alice'], auth: 'reset' }],
    ['space/delete', 'DELETE /spaces/10', { spaceID: 10 }],
    ['space/manageMembers', 'PUT /spaces/10/members', { spaceID: 10 }, members],
    ['space/removeMember', 'DELETE /spaces/10/members/dev%2Bops%40example.com', { spaceID: 10, account: 'dev+ops@example.com' }],
    ['repo/update', 'PUT /repos/21', { repoID: 21, space: 99 }, { product: [12], acl: 'open', defaultBranch: 'main' }],
    ['repo/delete', 'DELETE /repos/21', { repoID: 21 }],
    ['repo/createBranch', 'POST /repos/21/branches', { repoID: 21 }, branch],
    ['repo/import', 'POST /repos/import', {}, imports],
    ['repo/createWebhook', 'POST /repos/21/webhooks', { repoID: 21 }, hook],
    ['repo/updateWebhook', 'PUT /repos/21/webhooks/2', { repoID: 21, webhookID: 2 }, hook],
    ['ppm/create', 'POST /ppms', {}, ppm],
    ['ppm/update', 'PUT /ppms/3', { ppmID: 3, reviewer: ['bob'], sourceBranch: 'other' }, { title: 'SDK', desc: 'Updated' }],
    ['ppm/review', 'POST /ppms/3/review', { ppmID: 3 }, { decision: 'rejected', opinion: 'Add tests', setReviewer: 'alice,bob' }],
    ['ppm/close', 'POST /ppms/3/close', { ppmID: 3 }],
  ];
  const receipt = { status: 'success', id: 3, message: '保存成功' };
  const received: unknown[] = [];
  const server = Bun.serve({ port: 0, async fetch(req) {
    const url = new URL(req.url);
    const body = await req.text();
    received.push([req.method + ' ' + url.pathname.slice('/api.php/v2'.length) + url.search, body ? JSON.parse(body) : undefined]);
    return Response.json(receipt);
  } });
  try {
    const client = new ZentaoClient(server.url.href);
    for (const [name, route, params, body] of cases) {
      const result = await request(name, { ...params, ...body }, { client });
      expect(received.pop(), name).toEqual([route, body]);
      expect(result.data, name).toEqual(receipt);
    }
    const data = { space: 10, name: 'demo' };
    const changes = { product: [12], acl: 'open', defaultBranch: 'main' };
    await request('repo/update', { repoID: 21, data, ...changes }, { client });
    expect(received.pop()).toEqual(['PUT /repos/21', { ...data, ...changes }]);
    expect(received).toHaveLength(0);
    expect(getModuleActionParams('repo', 'import').find(p => p.name === 'provider')).toMatchObject({ type: 'object', required: true });
  } finally { server.stop(true); }
});

test('23.1 coder actions check required inputs and keep form error fields', async () => {
  setGlobalOptions({ version: 'max9.1' });
  let calls = 0;
  const failure = { result: 'fail', message: { opinion: ['必须填写评审意见'] } };
  const server = Bun.serve({ port: 0, fetch() { calls++; return Response.json(failure); } });
  try {
    const client = new ZentaoClient(server.url.href);
    const cases: [BuiltinRequestName, Record<string, unknown>, string][] = [
      ['space/manageMembers', { spaceID: 1, account: [], role: [], group: [] }, 'repo'],
      ['space/removeMember', { spaceID: 1 }, 'account'],
      ['repo/getCommit', { repoID: 1 }, 'revision'],
      ['repo/import', { spaceID: 1, name: 'demo', acl: 'open' }, 'provider'],
      ['repo/updateWebhook', { repoID: 1, name: 'Build', targetURL: 'https://example.com' }, 'webhookID'],
      ['ppm/review', { ppmID: 1 }, 'decision'],
    ];
    for (const [name, params, field] of cases) {
      await expect(request(name, params, { client })).rejects.toMatchObject({ code: 'E_MISSING_PARAM', params: { param: field } });
    }
    await expect(request('space/removeMember', { spaceID: 1, account: '..' }, { client })).rejects.toMatchObject({ code: 'E_INVALID_PARAM' });
    expect(calls).toBe(0);
    const review = { ppmID: 1, decision: 'rejected' };
    await expect(request('ppm/review', review, { client })).resolves.toMatchObject({ status: 'fail', rawMessage: failure.message });
    await expect(request('ppm/review', review, { client, raw: true })).resolves.toEqual(failure);
  } finally { server.stop(true); }
});
