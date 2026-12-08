// Rig Rush: Daily Build. Plain JSON routes used by the game (src/client/game.js).
// Redis keys:
//   rr:res:<day>:<user>  -> JSON of that player's ranked daily result (one ranked try per day)
//   rr:lb:<day>          -> sorted set, member = username, score = 0..100
//   rr:streak:<user>     -> JSON { last: day, n: streak }
import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';

export const rr = new Hono();

const EPOCH = Date.UTC(2026, 11, 1); // Daily #1 = 1 Dec 2026 UTC (must match game.js)
export const today = () => Math.floor((Date.now() - EPOCH) / 86400000) + 1;

type Entry = { member: string; score: number };
type Streak = { last: number; n: number };

async function board(day: number, username?: string) {
  const key = `rr:lb:${day}`;
  const [top, players] = await Promise.all([
    redis.zRange(key, 0, 9, { by: 'rank', reverse: true }),
    redis.zCard(key),
  ]);
  let rank = 0;
  if (username) {
    const r = await redis.zRank(key, username);
    if (r !== undefined && r !== null) rank = players - r;
  }
  const entries: Entry[] = top.map((e) => ({ member: e.member, score: e.score }));
  return { top: entries, players, rank };
}

async function getStreak(username: string): Promise<Streak> {
  const raw = await redis.get(`rr:streak:${username}`);
  return raw ? (JSON.parse(raw) as Streak) : { last: 0, n: 0 };
}

rr.get('/init', async (c) => {
  const day = today();
  const username = (await reddit.getCurrentUsername()) ?? undefined;
  const raw = username ? await redis.get(`rr:res:${day}:${username}`) : undefined;
  const lb = await board(day, raw ? username : undefined);
  const st = username ? await getStreak(username) : { last: 0, n: 0 };
  return c.json({
    type: 'init',
    day,
    username: username ?? 'anonymous',
    result: raw ? JSON.parse(raw) : null,
    streak: st.last >= day - 1 ? st.n : 0,
    ...lb,
  });
});

rr.post('/submit', async (c) => {
  const day = today();
  const username = await reddit.getCurrentUsername();
  if (!username) return c.json({ status: 'error', message: 'log in to save your build' }, 401);

  const body = await c.req.json<{ day: number; result: { score: number } & Record<string, unknown> }>();
  if (body.day !== day) return c.json({ status: 'error', message: 'day mismatch' }, 400);
  const score = Math.max(0, Math.min(100, Math.round(Number(body.result?.score) || 0)));

  const resKey = `rr:res:${day}:${username}`;
  if (await redis.get(resKey)) {
    const st = await getStreak(username);
    return c.json({ type: 'submit', duplicate: true, streak: st.n, ...(await board(day, username)) });
  }
  const st = await getStreak(username);
  const n = st.last === day - 1 ? st.n + 1 : st.last === day ? st.n : 1;
  await Promise.all([
    redis.set(resKey, JSON.stringify({ ...body.result, score, streak: n })),
    redis.zAdd(`rr:lb:${day}`, { member: username, score }),
    redis.set(`rr:streak:${username}`, JSON.stringify({ last: day, n })),
  ]);

  // user flair, e.g. "🖥️ Rig Rush 87 · 🔥3" (needs the app to have flair permission in the subreddit; ignore failures)
  try {
    if (context.subredditName) {
      await reddit.setUserFlair({
        subredditName: context.subredditName,
        username,
        text: `🖥️ Rig Rush ${score}${n > 1 ? ` · 🔥${n}` : ''}`,
        backgroundColor: '#ff6a2b',
        textColor: 'dark',
      });
    }
  } catch (e) {
    console.log('flair not set:', e);
  }

  return c.json({ type: 'submit', streak: n, ...(await board(day, username)) });
});

// post the player's result card as a comment on the daily post, as the player
rr.post('/comment', async (c) => {
  const { postId } = context;
  if (!postId) return c.json({ status: 'error', message: 'no post' }, 400);
  const body = await c.req.json<{ text: string }>();
  const text = String(body.text ?? '').slice(0, 500);
  if (!text) return c.json({ status: 'error', message: 'empty' }, 400);
  try {
    const comment = await reddit.submitComment({ id: postId, text, runAs: 'USER' });
    return c.json({ type: 'comment', ok: true, id: comment.id });
  } catch (e) {
    console.error('comment failed', e);
    return c.json({ status: 'error', message: 'Could not post the comment' }, 500);
  }
});
