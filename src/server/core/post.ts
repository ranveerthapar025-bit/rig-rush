import { reddit } from '@devvit/web/server';
import { today } from '../routes/rr';

const TWISTS = ['Heatwave', 'Budget cut', 'Benchmark fever', 'RGB Friday', 'Linux Day', 'Overclock Day', 'Data hoarder', 'Rush order'];

export const createPost = async () => {
  const day = today();
  const twist = TWISTS[(day * 3 + 1) % TWISTS.length];
  return await reddit.submitCustomPost({
    title: `Rig Rush Daily #${day}: build today's PC (twist: ${twist})`,
  });
};
