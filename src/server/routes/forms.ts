import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { redis } from '@devvit/redis';

type ExampleFormValues = {
  message?: string;
};

export const forms = new Hono();

forms.post('/example-submit', async (c) => {
  const { message } = await c.req.json<ExampleFormValues>();
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  return c.json<UiResponse>(
    {
      showToast: trimmedMessage
        ? `Form says: ${trimmedMessage}`
        : 'Form submitted with no message',
    },
    200
  );
});

type KeywordFormValues = {
  keywordEditor?: string;
};

forms.post('/keyword-editor-submit', async (c) => {
  const { keywordEditor } = await c.req.json<KeywordFormValues>();
  const trimmed = typeof keywordEditor === 'string' ? keywordEditor.trim() : '';

  console.log('keywords from form:', keywordEditor);
  console.log('keywords after trim:', trimmed);

  const keywords = trimmed.split(',').map(k => k.trim().toLowerCase()).filter(k => k.length > 0);

  // const body = await c.req.json();
  // console.log('Full form body:', JSON.stringify(body));

  const raw = await redis.get('keywords');
  const existing = raw ? JSON.parse(raw) : [];

  // Merge and deduplicate
  const merged = [...new Set([...existing, ...keywords])];
  await redis.set('keywords', JSON.stringify(merged));

  const updated = await redis.get('keywords');

  console.log('Current keywords:', updated);
  
  return c.json<UiResponse>({
      showToast: keywordEditor ? 'Keywords/phrases saved: ' + keywords : 'Keywords/phrases were not saved',
    }, 
    200
  );
});
