import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { createServer, getServerPort } from '@devvit/web/server';
import { api } from './routes/api';
import { forms } from './routes/forms';
import { menu } from './routes/menu';
import { triggers } from './routes/triggers';
import { redis } from '@devvit/redis';
import type { MenuItemRequest, UiResponse } from '@devvit/web/shared';

const app = new Hono();
const internal = new Hono();

internal.route('/menu', menu);
internal.route('/form', forms);
internal.route('/triggers', triggers);

app.route('/api', api);
app.route('/internal', internal);

app.post('/internal/menu/redis-test', async (c) => {
  const _request = await c.req.json<MenuItemRequest>();
  const key = 'hello';
  await redis.set(key, 'world');
  const value = await redis.get(key);
  console.log(`${key}: ${value}`);
  // return c.json<UiResponse>({ status: 'ok' });
});

// app.post('/change-keywords-and-phrases', async (c) => {
//   try {
//     const existing = await redis.get('keywords') ?? '';
//     return c.json<UiResponse>(
//       {
//         showForm: {
//           name: 'nameForm',
//           form: {
//             fields: [
//               {
//                 type: 'string',
//                 name: 'name',
//                 label: 'Name',
//               },
//             ],
//           },
//           data: { keywords: existing } // Pre-populate from server
//         }
//         // showForm: {
//         //   type: 'string',
//         //   name: 'keywordEditor',
//         //   label: 'keywordEditor',
//         //   data: { keywords: existing },
//         // },
//       },
//       200
//     );
//   } catch (error) {
//     console.error(`Error loading keywords: ${error}`);
//     return c.json<UiResponse>({ showToast: 'Failed to load keywords' }, 400);
//   }
// });



serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort(),
});
