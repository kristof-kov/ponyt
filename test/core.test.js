const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../extension/core.js');

test('settings default to all Toggles off and Videos Per Row on Default with 4 remembered', () => {
  assert.deepEqual(core.normalizeSettings(undefined), {
    hideShorts: false,
    hideHomeFeed: false,
    hideRecommendations: false,
    hideComments: false,
    videosPerRowDefault: true,
    videosPerRow: 4,
  });
});

test('stored valid settings are kept and missing ones filled from defaults', () => {
  assert.deepEqual(core.normalizeSettings({ hideComments: true, videosPerRow: 6 }), {
    hideShorts: false,
    hideHomeFeed: false,
    hideRecommendations: false,
    hideComments: true,
    videosPerRowDefault: true,
    videosPerRow: 6,
  });
});

test('unknown keys are dropped', () => {
  const settings = core.normalizeSettings({ hideComments: true, legacyThing: 1, __proto__x: 'y' });
  assert.deepEqual(Object.keys(settings).sort(), [
    'hideComments',
    'hideHomeFeed',
    'hideRecommendations',
    'hideShorts',
    'videosPerRow',
    'videosPerRowDefault',
  ]);
  assert.equal(settings.hideComments, true);
});

test('wrong-typed values fall back to their defaults', () => {
  assert.deepEqual(
    core.normalizeSettings({
      hideShorts: 'yes',
      hideHomeFeed: 1,
      hideRecommendations: null,
      hideComments: {},
      videosPerRowDefault: 'false',
      videosPerRow: '6',
    }),
    core.normalizeSettings({}),
  );
});

test('corrupt stored settings as a whole fall back to defaults', () => {
  const defaults = core.normalizeSettings(undefined);
  for (const corrupt of [null, 'garbage', 42, true, ['hideComments']]) {
    assert.deepEqual(core.normalizeSettings(corrupt), defaults, `for ${JSON.stringify(corrupt)}`);
  }
});

test('Videos Per Row is clamped to 2–8 and must be a whole number', () => {
  assert.equal(core.normalizeSettings({ videosPerRow: 1 }).videosPerRow, 2);
  assert.equal(core.normalizeSettings({ videosPerRow: -5 }).videosPerRow, 2);
  assert.equal(core.normalizeSettings({ videosPerRow: 9 }).videosPerRow, 8);
  assert.equal(core.normalizeSettings({ videosPerRow: 100 }).videosPerRow, 8);
  assert.equal(core.normalizeSettings({ videosPerRow: 2 }).videosPerRow, 2);
  assert.equal(core.normalizeSettings({ videosPerRow: 8 }).videosPerRow, 8);
  assert.equal(core.normalizeSettings({ videosPerRow: 5.6 }).videosPerRow, 6);
  assert.equal(core.normalizeSettings({ videosPerRow: NaN }).videosPerRow, 4);
  assert.equal(core.normalizeSettings({ videosPerRow: Infinity }).videosPerRow, 4);
});

test('default settings put no page flags on the root', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({})), {});
});

test('Hide Comments on sets the hide-comments page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideComments: true })), {
    'data-ponyt-hide-comments': '',
  });
});

test('Hide Comments off sets no hide-comments page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideComments: false })), {});
});

test('Hide Home Feed on sets the hide-home-feed page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideHomeFeed: true })), {
    'data-ponyt-hide-home-feed': '',
  });
});

test('Hide Home Feed off sets no hide-home-feed page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideHomeFeed: false })), {});
});

test('Hide Home Feed and Hide Comments together set both page flags', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideHomeFeed: true, hideComments: true })), {
    'data-ponyt-hide-home-feed': '',
    'data-ponyt-hide-comments': '',
  });
});
