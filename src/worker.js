import { AsyncLocalStorage } from 'node:async_hooks';
import { httpServerHandler } from 'cloudflare:node';
import { MongoClient } from 'mongodb';
import { createApp } from './app.js';

// Each request owns its connection; sockets are never shared across requests.
const requests = new AsyncLocalStorage();
const app = createApp(async () => {
  const state = requests.getStore();
  const { MONGODB_URI, MONGODB_DB } = state.env;
  if (!MONGODB_URI || !MONGODB_DB) {
    throw new Error('Configure MONGODB_URI and MONGODB_DB in Worker settings.');
  }
  state.client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 1,
  });
  await state.client.connect();
  return state.client.db(MONGODB_DB);
});

app.listen(3000);
const handler = httpServerHandler({ port: 3000 });

export default {
  async fetch(request, env, ctx) {
    const state = { env, client: undefined };
    return requests.run(state, async () => {
      try {
        return await handler.fetch(request, env, ctx);
      } finally {
        if (state.client) await state.client.close();
      }
    });
  },
};
