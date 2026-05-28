import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';
import { redis } from '@devvit/redis';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

// menu.post('/change-keywords-and-phrases', async (c) => {
//   try {
//     const raw = await redis.get('keywords');
//     const existing = raw ? JSON.parse(raw) : [];
//     const existingText = existing.length > 0
//       ? `Current keywords: ${existing.sort().join(', ')}`
//       : 'No keywords saved yet';

//     return c.json<UiResponse>(
//       {
//         showForm: {
//           name: 'keywordEditor',
//           form: {
//             fields: [
//               {
//                 type: 'string',
//                 name: 'keywordEditor',
//                 label: 'Update keywords or phrases',
//               },
//             ],
//           },
//           data: { existingKeywords: existingText } // Pre-populate from server
//         },
//       },
//       200
//     );
//   } catch (error) {
//     console.error(`Error loading keywords: ${error}`);
//     return c.json<UiResponse>({ showToast: 'Failed to load keywords' }, 400);
//   }
// });

menu.post('/change-keywords-and-phrases', async (c) => {
  try {
    const existing = await redis.get('keywords') ?? '';
    return c.json<UiResponse>({
        showForm: {
          name: 'keywordEditor',
          form: {
            fields: [
              {
                type: 'string',
                name: 'keywordEditor',
                label: 'Update keywords or phrases',
              },
            ],
          },
          data: { keywords: existing } // Pre-populate from server
        }
      },
      200
    );
  } catch (error) {
    console.error(`Error loading keywords: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to load keywords' }, 400);
  }
});

menu.post('/debug-redis', async (c) => {
  const value = await redis.get('keywords');
  return c.json<UiResponse>(
    { 
      showToast: value ?? 'No keywords present', 
    },
    200
  );
});
