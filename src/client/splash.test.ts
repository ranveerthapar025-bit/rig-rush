import { afterEach, describe, expect, it, vi } from 'vitest';

let requestExpandedModeMock: ReturnType<typeof vi.fn>;

vi.mock('@devvit/web/client', () => {
  requestExpandedModeMock = vi.fn();
  return {
    context: { username: 'test-user' },
    requestExpandedMode: requestExpandedModeMock,
  };
});

afterEach(() => {
  requestExpandedModeMock?.mockReset();
});

describe('Splash', () => {
  it('the Play button opens the game in expanded mode', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    const mod = await import('./splash');
    await new Promise((r) => setTimeout(r, 0));

    const play = Array.from(document.querySelectorAll('button')).find((b) => /play/i.test(b.textContent ?? ''));
    expect(play).toBeTruthy();
    play!.click();
    expect(requestExpandedModeMock).toHaveBeenCalledTimes(1);
    expect(requestExpandedModeMock.mock.calls[0]?.[1]).toBe('game');

    // daily number and twist match the game's formula
    expect(mod.dayNumber(Date.UTC(2026, 11, 1))).toBe(1);
    expect(mod.dayNumber(Date.UTC(2026, 11, 8, 12))).toBe(8);
    expect(mod.twistFor(8)[1]).toBe('Budget cut');
  });
});
