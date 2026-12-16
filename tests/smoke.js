const base = 'http://localhost:5000/api';
const stamp = Date.now();
let pass = 0;
let fail = 0;

async function call(method, path, token, body) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // no JSON body
  }
  return { status: res.status, json };
}

function check(name, ok) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (ok) pass++;
  else fail++;
}

async function register(label) {
  return call('POST', '/auth/register', null, {
    name: `User ${label}`,
    email: `user${label}_${stamp}@example.com`,
    password: 'Passw0rd123',
  });
}

async function main() {
  const regA = await register('A');
  const regB = await register('B');
  const a = regA.json?.token;
  const b = regB.json?.token;
  const aId = regA.json?.user?.id || regA.json?.user?._id;
  if (!a || !b) {
    console.log('Could not register test users:', regA.status, regB.status);
    return;
  }

  let r = await call('POST', '/applications', a, {
    company: 'Acme',
    role: 'Dev',
    status: 'applied',
    appliedDate: '2026-12-10',
  });
  check('create -> 201', r.status === 201);
  const id = r.json?.data?._id;

  r = await call('POST', '/applications', a, { role: 'Dev' });
  check('create without company -> 400', r.status === 400);

  r = await call('POST', '/applications', a, { company: 'X', role: 'Y', status: 'banana' });
  check('invalid status -> 400', r.status === 400);

  r = await call('POST', '/applications', a, {
    company: 'Sneaky',
    role: 'Y',
    user: '000000000000000000000000',
  });
  check('user field in body is ignored', r.status === 201 && r.json.data.user === aId);

  r = await call('GET', '/applications', a);
  check('list returns own items with pagination', r.status === 200 && r.json.pagination?.total === 2);

  r = await call('GET', '/applications?status=applied', a);
  check('filter by status', r.json?.data?.length === 1);

  r = await call('GET', '/applications?search=acm', a);
  check('search finds Acme', r.json?.data?.length === 1);

  r = await call('GET', `/applications?search=${encodeURIComponent('(.*')}`, a);
  check('special characters in search do not crash', r.status === 200);

  r = await call('GET', '/applications?limit=1000', a);
  check('limit is clamped to 50', r.status === 200 && r.json.pagination.limit === 50);

  r = await call('GET', '/applications?sort=banana', a);
  check('bad sort value -> 400', r.status === 400);

  r = await call('GET', `/applications/${id}`, a);
  check('get own -> 200', r.status === 200);

  r = await call('GET', `/applications/${id}`, b);
  check("get another user's -> 404", r.status === 404);

  r = await call('PUT', `/applications/${id}`, b, { company: 'Hacked' });
  check("update another user's -> 404", r.status === 404);

  r = await call('PATCH', `/applications/${id}/status`, b, { status: 'offer' });
  check("status change on another user's -> 404", r.status === 404);

  r = await call('DELETE', `/applications/${id}`, b);
  check("delete another user's -> 404", r.status === 404);

  r = await call('GET', '/applications', b);
  check("user B's list is empty", r.json?.pagination?.total === 0);

  r = await call('GET', '/applications/not-an-id', a);
  check('invalid id -> 400', r.status === 400);

  r = await call('GET', '/applications');
  check('no token -> 401', r.status === 401);

  r = await call('PUT', `/applications/${id}`, a, { company: 'Acme Corp' });
  check('update own -> 200 and saved', r.status === 200 && r.json.data.company === 'Acme Corp');

  r = await call('PUT', `/applications/${id}`, a, {});
  check('empty PUT body -> 400', r.status === 400);

  r = await call('PUT', `/applications/${id}`, a, { company: 'x'.repeat(101) });
  check('too-long company -> 400', r.status === 400);

  r = await call('PATCH', `/applications/${id}/status`, a, { status: 'interview' });
  check('status change -> 200', r.status === 200 && r.json.data.status === 'interview');

  r = await call('PATCH', `/applications/${id}/status`, a, { status: 'banana' });
  check('bad status -> 400', r.status === 400);

  r = await call('DELETE', `/applications/${id}`, a);
  check('delete own -> 200', r.status === 200);

  r = await call('DELETE', `/applications/${id}`, a);
  check('delete again -> 404', r.status === 404);

  console.log(`\n${pass} passed, ${fail} failed`);
}

main().catch((e) => console.error('Script error:', e));