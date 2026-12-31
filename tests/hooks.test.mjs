import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const hooks = join(dirname(fileURLToPath(import.meta.url)), '..', 'hooks');

function runHook(name, payload, { cursor = false, dir } = {}) {
  const tmp = dir ?? mkdtempSync(join(tmpdir(), 'salla-hook-'));
  const env = { ...process.env, TMPDIR: tmp };
  delete env.CURSOR_PLUGIN_ROOT;
  if (cursor) env.CURSOR_PLUGIN_ROOT = '/cursor';
  const res = spawnSync('bash', [join(hooks, name)], { input: JSON.stringify(payload), env, encoding: 'utf8' });
  if (!dir) rmSync(tmp, { recursive: true, force: true });
  assert.equal(res.status, 0);
  return JSON.parse(res.stdout);
}

const routedSkill = (prompt) =>
  /Skill\(([^)]+)\)/.exec(runHook('prompt-router-nudge', { prompt }).hookSpecificOutput?.additionalContext ?? '')?.[1];

test('affiliate phrases route to the affiliate skill', () => {
  assert.equal(routedSkill('how much did I earn from my affiliate links this month?'), 'salla-affiliate-marketing');
  assert.equal(routedSkill('show my affiliate commissions'), 'salla-affiliate-marketing');
});

test('an affiliate tool name routes to the affiliate skill', () => {
  assert.equal(routedSkill('call salla_affiliate_profile to read my profile'), 'salla-affiliate-marketing');
});

test('an affiliate tool name wins over a medium theme phrase', () => {
  assert.equal(
    routedSkill('Use salla_affiliate_marketplace to find a Twilight theme program to promote'),
    'salla-affiliate-marketing'
  );
});

test('strong theme signals still win over affiliate signals', () => {
  assert.equal(routedSkill('edit twilight.json, then check salla_affiliate_links'), 'salla-theme-builder');
});

test('theme phrases without affiliate tools stay with the theme skill', () => {
  assert.equal(routedSkill('update my twilight theme colors'), 'salla-theme-builder');
});

test('affiliate phrases that name an app stay with the app expert', () => {
  assert.equal(routedSkill('build an affiliate marketing app for merchants'), 'salla-app-expert');
});

test('affiliate stats and notifications route to the affiliate skill', () => {
  assert.equal(routedSkill('show my affiliate stats'), 'salla-affiliate-marketing');
  assert.equal(routedSkill('mark my affiliate notifications read'), 'salla-affiliate-marketing');
});

test('looking for affiliate programs for apps is affiliate work', () => {
  assert.equal(routedSkill('find affiliate programs for apps I can promote'), 'salla-affiliate-marketing');
  assert.equal(routedSkill('Find Affiliate Programs for Salla apps'), 'salla-affiliate-marketing');
});

test('looking for theme programs to promote is affiliate work', () => {
  assert.equal(routedSkill('find affiliate programs for Salla themes'), 'salla-affiliate-marketing');
  assert.equal(routedSkill('promote this Twilight theme as an affiliate'), 'salla-affiliate-marketing');
});

test('building a theme that mentions affiliates stays with the theme skill', () => {
  assert.equal(routedSkill('add an affiliate links section to my twilight theme'), 'salla-theme-builder');
  assert.equal(
    routedSkill('build a twilight theme that lists affiliate programs for salla themes'),
    'salla-theme-builder'
  );
});

test('building an app about affiliate programs for apps stays with the app expert', () => {
  assert.equal(routedSkill('build an app that lists affiliate programs for apps'), 'salla-app-expert');
  assert.equal(routedSkill('build an affiliate notifications widget'), 'salla-app-expert');
});

test('the router uses the Cursor output format under Cursor', () => {
  const out = runHook('prompt-router-nudge', { prompt: 'show my affiliate earnings' }, { cursor: true });
  assert.deepEqual(out, { additional_context: 'Load the /salla-affiliate-marketing skill.' });
});

test('the router nudges once per context window', () => {
  const dir = mkdtempSync(join(tmpdir(), 'salla-hook-'));
  try {
    const first = runHook('prompt-router-nudge', { prompt: 'show my affiliate earnings' }, { dir });
    const second = runHook('prompt-router-nudge', { prompt: 'show my affiliate earnings' }, { dir });
    assert.match(first.hookSpecificOutput.additionalContext, /salla-affiliate-marketing/);
    assert.deepEqual(second, { continue: true });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('affiliate MCP tools load the affiliate skill', () => {
  for (const tool of ['mcp__salla-partners__salla_affiliate_links', 'salla_affiliate_marketplace']) {
    const out = runHook('pretool-skill-inject', { tool_name: tool, session_id: 's1' });
    assert.match(out.hookSpecificOutput.additionalContext, /Skill\(salla-affiliate-marketing\)/);
  }
});

test('the tool hook uses the Cursor output format under Cursor', () => {
  const out = runHook('pretool-skill-inject', { tool_name: 'salla_affiliate_profile', session_id: 's1' }, { cursor: true });
  assert.deepEqual(out, { additional_context: 'Load the /salla-affiliate-marketing skill.' });
});

test('the tool hook injects once per session and tool', () => {
  const dir = mkdtempSync(join(tmpdir(), 'salla-hook-'));
  try {
    const payload = { tool_name: 'salla_affiliate_links', session_id: 's1' };
    assert.match(runHook('pretool-skill-inject', payload, { dir }).hookSpecificOutput.additionalContext, /salla-affiliate-marketing/);
    assert.deepEqual(runHook('pretool-skill-inject', payload, { dir }), { continue: true });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
