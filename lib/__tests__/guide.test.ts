import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  GROUPS,
  chapterLine,
  getChapter,
  getGuide,
  jcsBytes,
  neighbours,
  orderedChapters,
  tourProjectionDigest,
  verifyBundle,
  versionStamp,
  type GuideBundle,
} from '../guide';

const FRAMES = new URL('../../public/guide/', import.meta.url).pathname;
const guide = getGuide();
const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
const copy = (): GuideBundle => JSON.parse(JSON.stringify(guide));

describe('canonical bytes match the vynr generator (RFC 8785, spec §7)', () => {
  it('writes numbers in ECMAScript form, the fixtures build_guide.py tests', () => {
    const fixtures: [number, string][] = [
      [0, '0'], [-0, '0'], [1, '1'], [0.5, '0.5'], [0.00001, '0.00001'], [0.000001, '0.000001'],
      [1e-7, '1e-7'], [9.9e-7, '9.9e-7'], [9.99e20, '999000000000000000000'], [1e21, '1e+21'],
      [1.5e21, '1.5e+21'], [0.2, '0.2'], [0.959, '0.959'], [123.456, '123.456'], [-0.25, '-0.25'],
      [1.2345e-8, '1.2345e-8'], [5e-324, '5e-324'], [100, '100'], [3, '3'],
    ];
    for (const [value, expected] of fixtures) assert.equal(jcsBytes(value), expected, String(value));
  });

  it('sorts keys, drops whitespace and escapes only what JSON requires', () => {
    assert.equal(jcsBytes({ b: 1, a: [0, 'x"y'] }), '{"a":[0,"x\\"y"],"b":1}');
    assert.equal(jcsBytes('\u0001/→'), '"\\u0001/→"');
    assert.equal(jcsBytes([true, false, null]), '[true,false,null]');
  });

  it('refuses values JSON cannot carry', () => {
    assert.throws(() => jcsBytes(Number.NaN), /non-finite/);
    assert.throws(() => jcsBytes(undefined), /unsupported/);
  });
});

describe('the bundle is the one vynr generated', () => {
  it('reproduces its contentHash over the chapters and images', () => {
    assert.equal(guide.contentHash, sha256(jcsBytes({ chapters: guide.chapters, images: guide.images })));
  });

  it('carries the bootstrap equality digest exactly when it was bootstrapped', () => {
    if (guide.guideSourceCommit === guide.appSourceCommit) {
      assert.equal(guide.bootstrapEqualityDigest, null);
    } else {
      assert.equal(guide.bootstrapEqualityDigest, tourProjectionDigest(guide));
    }
    assert.equal(tourProjectionDigest(guide), '033b9ee2e09ed118d724d52ac6cb24f1d42299cf2570dd9e75d89db1421cb0bb');
  });

  it('stamps the version its release tag names', () => {
    assert.match(guide.guideSourceCommit, /^[0-9a-f]{40}$/);
    assert.match(guide.appSourceCommit, /^[0-9a-f]{40}$/);
    const tag = guide.describes.match(/^v(\d+\.\d+(?:\.\d+)?)-build\d+-source$/);
    assert.ok(tag, guide.describes);
    assert.equal(guide.appVersion, tag[1]);
    assert.equal(versionStamp(guide), `Guide for vynr ${guide.appVersion}`);
  });

  it('ships every frame it lists, byte for byte, and lists every frame a tour uses', () => {
    for (const [name, hash] of Object.entries(guide.images)) {
      assert.equal(sha256(readFileSync(FRAMES + name)), hash, name);
    }
    const used = new Set(guide.chapters.flatMap(c => c.tour?.shots.map(s => s.file) ?? []));
    assert.deepEqual([...used].sort(), Object.keys(guide.images).sort());
  });

  it('rejects a bundle edited by hand', () => {
    const tampered = copy();
    tampered.chapters[0].tour!.shots[0].callouts[0].text += ' (edited)';
    assert.throws(() => verifyBundle(tampered, FRAMES), /contentHash/);
  });

  it('rejects a frame that does not match its hash', () => {
    const tampered = copy();
    const name = Object.keys(tampered.images)[0];
    tampered.images[name] = '0'.repeat(64);
    assert.throws(() => verifyBundle(tampered, FRAMES), new RegExp(name.replace('.', '\\.')));
  });

  it('names a malformed bundle instead of failing on its shape', () => {
    const shape = copy() as unknown as Record<string, unknown>;
    shape.chapters = 'not a list';
    assert.throws(() => verifyBundle(shape as unknown as GuideBundle, FRAMES), /chapters: must be a list/);
  });

  it('rejects an unknown group and a stamp that disagrees with its tag', () => {
    const group = copy();
    group.chapters[0].group = 'misc';
    assert.throws(() => verifyBundle(group, FRAMES), /group/);
    const version = copy();
    version.appVersion = '9.9';
    assert.throws(() => verifyBundle(version, FRAMES), /appVersion/);
  });
});

describe('chapters keep the source order and its groups', () => {
  it('keeps the app tour order, with the web-only chapters among them', () => {
    assert.deepEqual(guide.chapters.map(c => c.id), [
      'move', 'jump', 'two-fingers', 'back-across', 'places', 'hold', 'pinch',
      'add', 'filters', 'follow', 'storage', 'time-lens', 'atlas-map', 'atlas-trails',
      'keep-safe', 'import-cellar', 'journal',
    ]);
    assert.deepEqual(guide.chapters.filter(c => c.tour === null).map(c => c.id), ['storage', 'keep-safe', 'import-cellar']);
    const known: readonly string[] = GROUPS.map(g => g.id);
    for (const chapter of guide.chapters) assert.ok(known.includes(chapter.group), chapter.id);
  });

  it('lays the chapters out group by group, in GROUPS order, keeping source order within a group', () => {
    const ordered = orderedChapters(guide);
    assert.deepEqual(ordered.map(c => c.id), [
      'move', 'jump', 'two-fingers', 'back-across', 'places', 'hold', 'pinch', 'atlas-map', 'atlas-trails',
      'add', 'filters', 'follow', 'storage',
      'time-lens', 'journal',
      'keep-safe', 'import-cellar',
    ]);
    const groups = ordered.map(c => c.group);
    assert.deepEqual(groups.filter((g, i) => g !== groups[i - 1]), GROUPS.map(g => g.id),
      'each group is one contiguous run, in GROUPS order');
    for (const group of GROUPS) {
      assert.deepEqual(ordered.filter(c => c.group === group.id), guide.chapters.filter(c => c.group === group.id),
        `${group.id} keeps source order`);
    }
    assert.equal(ordered.length, guide.chapters.length);
  });

  it('puts Atlas map under Getting around and the Journal under Time and memory', () => {
    const ordered = orderedChapters(guide);
    const headingOver = (id: string) => {
      const index = ordered.findIndex(c => c.id === id);
      return GROUPS.find(g => g.id === ordered[index].group)!.heading;
    };
    assert.equal(headingOver('atlas-map'), 'Getting around');
    assert.equal(headingOver('atlas-trails'), 'Getting around');
    assert.equal(headingOver('journal'), 'Time and memory');
    assert.ok(ordered.findIndex(c => c.id === 'atlas-trails') < ordered.findIndex(c => c.id === 'add'),
      'Atlas map sits inside Getting around, before Your wines begins');
  });

  it('gives each chapter its index line and its neighbours', () => {
    const move = getChapter('move')!;
    assert.equal(chapterLine(move), move.tour!.message);
    assert.equal(getChapter('nope'), undefined);
    assert.deepEqual(neighbours('move'), { previous: undefined, next: getChapter('jump') });
    assert.deepEqual(neighbours('storage'), { previous: getChapter('follow'), next: getChapter('time-lens') });
    assert.deepEqual(neighbours('pinch'), { previous: getChapter('hold'), next: getChapter('atlas-map') });
    assert.deepEqual(neighbours('atlas-trails'), { previous: getChapter('atlas-map'), next: getChapter('add') });
    assert.deepEqual(neighbours('journal'), { previous: getChapter('time-lens'), next: getChapter('keep-safe') });
    assert.deepEqual(neighbours('import-cellar'), { previous: getChapter('keep-safe'), next: undefined });
    const storage = getChapter('storage')!;
    assert.equal(chapterLine(storage), storage.summary, 'a web-only chapter leads with its summary');
  });
});
