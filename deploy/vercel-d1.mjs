export function vercelD1(env, send = fetch) {
  const { CF_D1_ACCOUNT_ID: account, CF_D1_DATABASE_ID: database, CF_D1_API_TOKEN: token } = env;
  if (!/^[a-f0-9]{32}$/i.test(account || '') || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(database || '') || !token) return null;
  const endpoint = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/d1/database/' + database + '/query';
  async function query(payload) {
    const response = await send(endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    const count = Array.isArray(payload) ? payload.length : 1;
    if (!response.ok || data.success !== true || !Array.isArray(data.result) || data.result.length !== count ||
        data.result.some(part => part.success !== true || !Array.isArray(part.results))) throw new Error('D1 query failed.');
    return data.result;
  }
  return {
    prepare(sql) {
      return {
        bind(...values) {
          const statement = { sql, params: values.map(value => value == null ? null : String(value)) };
          const execute = async () => (await query(statement))[0];
          return { statement, first: async () => (await execute()).results[0] ?? null, all: execute, run: execute };
        },
      };
    },
    batch(statements) {
      return query(statements.map(entry => entry.statement));
    },
  };
}
