// Runs every day at 00:00 UTC (see devvit.json "scheduler") and posts the new Daily Build.
import { Hono } from 'hono';
import { createPost } from '../core/post';

export const scheduler = new Hono();

scheduler.post('/daily-post', async (c) => {
  try {
    const post = await createPost();
    return c.json({ status: 'success', postId: post.id });
  } catch (error) {
    console.error(`Daily post failed: ${error}`);
    return c.json({ status: 'error', message: 'Failed to create the daily post' }, 500);
  }
});
