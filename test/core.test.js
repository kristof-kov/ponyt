const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../extension/core.js');

test('settings default to all Toggles off and Videos Per Row on Default with 4 remembered', () => {
  assert.deepEqual(core.normalizeSettings(undefined), {
    hideShorts: false,
    hideHomeFeed: false,
    hideRecommendations: false,
    hideComments: false,
    hideSidebar: false,
    hideTopicChips: false,
    hideCreateAndNotifications: false,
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
    hideSidebar: false,
    hideTopicChips: false,
    hideCreateAndNotifications: false,
    videosPerRowDefault: true,
    videosPerRow: 6,
  });
});

test('unknown keys are dropped', () => {
  const settings = core.normalizeSettings({ hideComments: true, legacyThing: 1, __proto__x: 'y' });
  assert.deepEqual(Object.keys(settings).sort(), [
    'hideComments',
    'hideCreateAndNotifications',
    'hideHomeFeed',
    'hideRecommendations',
    'hideShorts',
    'hideSidebar',
    'hideTopicChips',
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

test('Hide Shorts on sets the hide-shorts page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideShorts: true })), {
    'data-ponyt-hide-shorts': '',
  });
});

test('Hide Shorts off sets no hide-shorts page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideShorts: false })), {});
});

const shortsOn = core.normalizeSettings({ hideShorts: true });
const shortsOff = core.normalizeSettings({ hideShorts: false });

test('a Shorts URL redirects to the Watch Page while Hide Shorts is on', () => {
  assert.equal(
    core.shortsRedirect('https://www.youtube.com/shorts/abc_DEF-123', shortsOn),
    'https://www.youtube.com/watch?v=abc_DEF-123',
  );
});

test('a Shorts URL with a trailing slash still redirects', () => {
  assert.equal(
    core.shortsRedirect('https://www.youtube.com/shorts/abc123/', shortsOn),
    'https://www.youtube.com/watch?v=abc123',
  );
});

test('extra query parameters on a Shorts URL are kept after the video id', () => {
  assert.equal(
    core.shortsRedirect('https://www.youtube.com/shorts/abc123?feature=share&t=5', shortsOn),
    'https://www.youtube.com/watch?v=abc123&feature=share&t=5',
  );
});

test('a hash on a Shorts URL is kept', () => {
  assert.equal(
    core.shortsRedirect('https://www.youtube.com/shorts/abc123#x', shortsOn),
    'https://www.youtube.com/watch?v=abc123#x',
  );
});

test('non-Shorts URLs do not redirect', () => {
  for (const url of [
    'https://www.youtube.com/',
    'https://www.youtube.com/watch?v=abc123',
    'https://www.youtube.com/shorts',
    'https://www.youtube.com/shorts/',
    'https://www.youtube.com/shorts/abc123/extra',
    'https://www.youtube.com/@channel/shorts',
    'https://www.youtube.com/results?search_query=shorts',
    'not a url',
  ]) {
    assert.equal(core.shortsRedirect(url, shortsOn), null, url);
  }
});

test('Shorts URLs do not redirect while Hide Shorts is off', () => {
  assert.equal(core.shortsRedirect('https://www.youtube.com/shorts/abc123', shortsOff), null);
});

test('Hide Recommendations on sets the hide-recommendations page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideRecommendations: true })), {
    'data-ponyt-hide-recommendations': '',
  });
});

test('Hide Recommendations off sets no hide-recommendations page flag', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ hideRecommendations: false })), {});
});

const recommendationsHidden = core.normalizeSettings({ hideRecommendations: true });
const recommendationsShown = core.normalizeSettings({ hideRecommendations: false });

test('autoplay is blocked when Recommendations are hidden and no playlist is playing', () => {
  assert.equal(core.shouldBlockAutoplay(recommendationsHidden, { playlistPlaying: false }), true);
});

test('a playlist still advances when Recommendations are hidden', () => {
  assert.equal(core.shouldBlockAutoplay(recommendationsHidden, { playlistPlaying: true }), false);
});

test('autoplay is left alone when Recommendations are shown', () => {
  assert.equal(core.shouldBlockAutoplay(recommendationsShown, { playlistPlaying: false }), false);
  assert.equal(core.shouldBlockAutoplay(recommendationsShown, { playlistPlaying: true }), false);
});

test('Videos Per Row on Default sets no videos-per-row page value', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ videosPerRowDefault: true, videosPerRow: 6 })), {});
});

test('Videos Per Row off Default sets the chosen count as the videos-per-row page value', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ videosPerRowDefault: false, videosPerRow: 6 })), {
    'data-ponyt-videos-per-row': '6',
  });
});

test('Videos Per Row off Default uses 4 the first time', () => {
  assert.deepEqual(core.pageFlags(core.normalizeSettings({ videosPerRowDefault: false })), {
    'data-ponyt-videos-per-row': '4',
  });
});

test('the videos-per-row page value is clamped to 2–8', () => {
  assert.equal(core.pageFlags({ ...core.normalizeSettings({ videosPerRowDefault: false }), videosPerRow: 12 })['data-ponyt-videos-per-row'], '8');
  assert.equal(core.pageFlags({ ...core.normalizeSettings({ videosPerRowDefault: false }), videosPerRow: 0 })['data-ponyt-videos-per-row'], '2');
});

test('every Toggle on with a fixed Videos Per Row sets all page flags', () => {
  assert.deepEqual(
    core.pageFlags(
      core.normalizeSettings({
        hideShorts: true,
        hideHomeFeed: true,
        hideRecommendations: true,
        hideComments: true,
        hideSidebar: true,
        hideTopicChips: true,
        hideCreateAndNotifications: true,
        videosPerRowDefault: false,
        videosPerRow: 3,
      }),
    ),
    {
      'data-ponyt-hide-shorts': '',
      'data-ponyt-hide-home-feed': '',
      'data-ponyt-hide-recommendations': '',
      'data-ponyt-hide-comments': '',
      'data-ponyt-hide-sidebar': '',
      'data-ponyt-hide-topic-chips': '',
      'data-ponyt-hide-create-and-notifications': '',
      'data-ponyt-videos-per-row': '3',
    },
  );
});

for (const [toggle, flag] of [
  ['hideSidebar', 'data-ponyt-hide-sidebar'],
  ['hideTopicChips', 'data-ponyt-hide-topic-chips'],
  ['hideCreateAndNotifications', 'data-ponyt-hide-create-and-notifications'],
]) {
  test(`${toggle} on sets the ${flag} page flag`, () => {
    assert.deepEqual(core.pageFlags(core.normalizeSettings({ [toggle]: true })), { [flag]: '' });
  });

  test(`${toggle} off sets no ${flag} page flag`, () => {
    assert.deepEqual(core.pageFlags(core.normalizeSettings({ [toggle]: false })), {});
  });
}
