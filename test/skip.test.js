import test from 'node:test';
import assert from 'node:assert/strict';
import { validSkipPassword } from '../src/skip-password.js';
import { campaign, modes } from '../src/world.js';
import {
  achievements,
  award,
  canSkip,
  load,
  normalize,
  openAct,
  previewSkip,
  resetProgress,
} from '../src/progress.js';

test('each skip requires a nonempty, case-sensitive password', async () => {
  assert.equal(await validSkipPassword(''), false);
  assert.equal(await validSkipPassword('incorrect'), false);
  const code = process.env.TEST_SKIP_CODE;
  if (code) {
    assert.equal(await validSkipPassword(code), true);
    assert.equal(await validSkipPassword(code.toLowerCase()), false);
    assert.equal(await validSkipPassword(code + ' '), false);
  }
});

const win = { win: true, style: 0, hits: 10, wins: 3 };
const achieved = (p, id) => achievements.find(([key]) => key === id)[3](p);

test('skip previews are optional, restricted to unlocked story encounters and not repeatable', () => {
  const p = load();
  const cfg = { mode: 'campaign', enemy: campaign[0] };
  for (const [mode] of modes) {
    if (mode !== 'campaign') assert.equal(previewSkip(p, { ...cfg, mode }), null);
  }
  assert.equal(previewSkip(p, { ...cfg, enemy: campaign[1] }), null);
  const { reward, next } = previewSkip(p, cfg);
  assert.deepEqual(p, load());
  assert.equal(next.coins, p.coins + reward.coins);
  assert.equal(next.xp, p.xp + reward.xp);
  assert.equal(achieved(next, 'first'), false);
  assert.equal(previewSkip(next, cfg), null);
  assert.equal(canSkip(next, { ...cfg, enemy: campaign[1] }), true);
  award(next, cfg, win);
  assert.equal(next.stats.victories, 1);
  assert.equal(achieved(next, 'first'), true);
  assert.deepEqual(next.skipped.campaign, []);
  assert.equal(canSkip(next, cfg), false);
});

test('both campaigns can be skipped through the finale with normal base rewards and no fake fight stats', () => {
  let p = load();
  for (const mode of ['campaign', 'eclipse']) {
    for (const enemy of campaign) {
      const cfg = { mode, enemy };
      const { next, reward } = previewSkip(p, cfg);
      assert.deepEqual(reward, award(structuredClone(p), cfg, win));
      assert.ok(reward.xp > 0 && reward.coins > 0, enemy.id);
      assert.equal(next.xp, p.xp + reward.xp);
      assert.equal(next.coins, p.coins + reward.coins);
      p = normalize(JSON.parse(JSON.stringify(next)));
      assert.equal(canSkip(p, cfg), false);
      assert.deepEqual(p.stats, load().stats);
    }
    assert.deepEqual(
      p.skipped[mode],
      campaign.map((e) => e.id)
    );
    assert.equal(p.form, 'gold');
    assert.ok(p.owned['4-6']);
    assert.equal(openAct(p), 4);
  }
  assert.equal(achieved(p, 'sun'), false);
  award(p, { mode: 'campaign', enemy: campaign.at(-1) }, win);
  assert.equal(achieved(p, 'sun'), true);
  assert.ok(p.skipped.eclipse.includes('scar'));
  assert.deepEqual(resetProgress(p), load());
});

test('old wins remain victories and a boss still grants XP after losses above the act target', () => {
  const boss = campaign.find((op) => op.boss);
  const p = normalize({ version: 1, wins: campaign.slice(0, boss.ix).map((op) => op.id), xp: 2500 });
  const cfg = { mode: 'campaign', enemy: boss };
  award(p, cfg, { win: false, wins: 1, style: 1, hits: 11 });
  const { next, reward } = previewSkip(p, cfg);
  assert.ok(reward.xp > 0 && reward.coins > 0);
  assert.deepEqual(next.stats, p.stats);
  assert.equal(achieved(next, 'first'), true);
  assert.equal(achieved(next, 'pack'), false);
  assert.equal(openAct(next), 1);
});
