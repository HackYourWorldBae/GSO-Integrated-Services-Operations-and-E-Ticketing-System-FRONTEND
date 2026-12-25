import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import apiClient, { cancelPendingRequests } from '@/api/client';

describe('API client behavior', () => {
  let originalAdapter;

  beforeEach(() => {
    originalAdapter = apiClient.defaults.adapter;
  });

  afterEach(() => {
    cancelPendingRequests('test cleanup');
    apiClient.defaults.adapter = originalAdapter;
  });

  it('aborts in-flight GET requests on cancelPendingRequests without aborting POST/PATCH/PUT/DELETE mutations', async () => {
    const captured = {};
    const resolvers = {};

    apiClient.defaults.adapter = (config) => {
      const key = `${(config.method || 'get').toUpperCase()} ${config.url}`;
      captured[key] = config;
      return new Promise((resolve) => {
        resolvers[key] = () => resolve({ data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config });
      });
    };

    const getPromise = apiClient.get('/test/read');
    const postPromise = apiClient.post('/test/create', { name: 'x' });
    const patchPromise = apiClient.patch('/test/update', { name: 'y' });
    const putPromise = apiClient.put('/test/replace', { name: 'z' });
    const deletePromise = apiClient.delete('/test/remove');

    // Allow request interceptors to run
    await Promise.resolve();
    await Promise.resolve();

    cancelPendingRequests('route change');

    expect(captured['GET /test/read']?.signal?.aborted).toBe(true);
    expect(Boolean(captured['POST /test/create']?.signal?.aborted)).toBe(false);
    expect(Boolean(captured['PATCH /test/update']?.signal?.aborted)).toBe(false);
    expect(Boolean(captured['PUT /test/replace']?.signal?.aborted)).toBe(false);
    expect(Boolean(captured['DELETE /test/remove']?.signal?.aborted)).toBe(false);

    // Settle all promises cleanly (aborted GET may reject via response interceptor)
    Object.values(resolvers).forEach((fn) => fn());
    await Promise.allSettled([getPromise]);
    const mutationResponses = await Promise.all([postPromise, patchPromise, putPromise, deletePromise]);
    mutationResponses.forEach((res) => expect(res.status).toBe(200));
  });

  it('does not trim or mutate password and secret fields in JSON request payloads', async () => {
    let receivedData = null;

    apiClient.defaults.adapter = async (config) => {
      receivedData = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      return { data: { status: true }, status: 200, statusText: 'OK', headers: {}, config };
    };

    const payload = {
      username: '  user@bsu.edu.ph  ',
      password: '  P@ss word  ',
      nested: { secret: '  abc  ' },
    };

    await apiClient.post('/auth/login', payload);

    expect(receivedData).toEqual(payload);
    expect(receivedData.username).toBe('  user@bsu.edu.ph  ');
    expect(receivedData.password).toBe('  P@ss word  ');
    expect(receivedData.nested.secret).toBe('  abc  ');
  });
});
