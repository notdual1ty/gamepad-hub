import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {updateFeed} = require('../scripts/fetch-youtube.js');
const channels = [{name: 'Alpha', id: 'alpha', strictFilter: false}, {name: 'Beta', id: 'beta', strictFilter: false}];
const item = (id, channelName, publishedAt, title = id) => ({
  videoId: id, title, publishedAt, url: `https://www.youtube.com/watch?v=${id}`,
  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, channelName,
  channelUrl: `https://www.youtube.com/channel/${channelName.toLowerCase()}`
});
const xml = entries => `<feed><title>Test</title>${entries.map(video => `<entry><yt:videoId>${video.videoId}</yt:videoId><title>${video.title}</title><published>${video.publishedAt}</published><link rel="alternate" href="${video.url}" /></entry>`).join('')}</feed>`;
const day = n => `2027-01-${String(n).padStart(2, '0')}T00:00:00Z`;
const cases = [];

async function scenario(name, previous, sources, options = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'gamepad-hub-youtube-'));
  const outPath = join(dir, 'youtube-releases.json');
  if (previous) await writeFile(outPath, JSON.stringify({updatedAt: day(1), items: previous}, null, 2));
  const result = await updateFeed({
    channels, outPath,
    fetchFeed: channel => sources[channel.name] instanceof Error ? Promise.reject(sources[channel.name]) : sources[channel.name],
    ...options
  });
  const saved = JSON.parse(await readFile(outPath, 'utf8'));
  await rm(dir, {recursive: true, force: true});
  cases.push({name, result, saved});
  return {result, saved};
}

const old = [item('old-a', 'Alpha', day(1)), item('old-b', 'Beta', day(1))];
await scenario('all channels available', [], {Alpha: xml([item('a-2', 'Alpha', day(2))]), Beta: xml([item('b-2', 'Beta', day(2))])});
await scenario('all channels unavailable', old, {Alpha: new Error('timeout'), Beta: new Error('HTTP 503')});
await scenario('one channel unavailable', old, {Alpha: xml([item('a-3', 'Alpha', day(3))]), Beta: new Error('timeout')});
const preserved = await scenario('unavailable channel is preserved under total limit', [item('old-a1', 'Alpha', day(1)), item('old-a2', 'Alpha', day(1)), item('old-b1', 'Beta', day(1)), item('old-b2', 'Beta', day(1))], {Alpha: xml([1, 2, 3].map(n => item(`a-${n}`, 'Alpha', day(n + 1)))), Beta: new Error('timeout')}, {total: 4});
assert.ok(preserved.saved.items.some(video => video.videoId === 'old-b1'));
await scenario('empty feeds preserve old items', old, {Alpha: xml([]), Beta: xml([])});
await scenario('invalid XML is classified as parse error', old, {Alpha: '<feed>', Beta: xml([])});
await scenario('no matching videos preserve old items', old, {Alpha: xml([item('a-live', 'Alpha', day(3), 'Live stream')]), Beta: xml([])}, {channels: channels.map(channel => ({...channel, strictFilter: true}))});
await scenario('no new videos is classified separately', old, {Alpha: xml([old[0]]), Beta: xml([])});
const metadata = await scenario('no-new feed still updates metadata', old, {Alpha: xml([item('old-a', 'Alpha', day(2), 'Updated title')]), Beta: xml([])});
assert.equal(metadata.result.statuses[0].kind, 'no-new');
assert.equal(metadata.saved.items.find(video => video.videoId === 'old-a').title, 'Updated title');
const refreshed = await scenario('successful channel drops stale previous records', old, {Alpha: xml([item('a-current', 'Alpha', day(3))]), Beta: new Error('timeout')});
assert.equal(refreshed.saved.items.some(video => video.videoId === 'old-a'), false);
assert.equal(refreshed.saved.items.some(video => video.videoId === 'old-b'), true);
const invalidDates = await scenario('all sources return invalid publishedAt', old, {Alpha: xml([item('bad-a', 'Alpha', 'not-a-date')]), Beta: xml([item('bad-b', 'Beta', 'invalid')])});
assert.deepEqual(invalidDates.saved.items.map(video => video.videoId), ['old-a', 'old-b']);
assert.equal(invalidDates.result.changed, false);
const oneDamaged = await scenario('one source is damaged while another works', old, {Alpha: '<feed>', Beta: xml([item('b-new', 'Beta', day(3))])});
assert.equal(oneDamaged.saved.items.some(video => video.videoId === 'old-a'), true);
assert.equal(oneDamaged.saved.items.some(video => video.videoId === 'b-new'), true);
assert.equal(oneDamaged.saved.items.some(video => video.videoId === 'old-b'), false);
const mixedRecords = await scenario('mixed valid and damaged records in one source', old, {Alpha: xml([item('bad-a', 'Alpha', 'not-a-date'), item('a-valid', 'Alpha', day(3))]), Beta: new Error('timeout')});
assert.equal(mixedRecords.saved.items.some(video => video.videoId === 'a-valid'), true);
assert.equal(mixedRecords.saved.items.some(video => video.videoId === 'bad-a'), false);
assert.equal(mixedRecords.saved.items.some(video => video.videoId === 'old-a'), false);
const lastValid = await scenario('last valid feed is protected from zeroing', [item('keep-a', 'Alpha', day(1))], {Alpha: xml([item('bad-a', 'Alpha', 'not-a-date')]), Beta: xml([item('bad-b', 'Beta', 'invalid')])});
assert.deepEqual(lastValid.saved.items.map(video => video.videoId), ['keep-a']);
assert.equal(lastValid.result.changed, false);
const invalidLimit = await scenario('damaged records do not consume valid limit', [], {Alpha: xml([item('bad-a', 'Alpha', 'not-a-date'), item('a-2', 'Alpha', day(2)), item('a-1', 'Alpha', day(1))]), Beta: xml([])}, {perChannel: 2, total: 2});
assert.deepEqual(invalidLimit.saved.items.map(video => video.videoId), ['a-2', 'a-1']);
const duplicate = await scenario('duplicate videoIds are removed', old, {Alpha: xml([item('same', 'Alpha', day(3)), item('same', 'Alpha', day(2))]), Beta: xml([item('same', 'Beta', day(2))])});
assert.equal(duplicate.saved.items.filter(video => video.videoId === 'same').length, 1);
const limited = await scenario('sorting and limits', [], {Alpha: xml([1, 2, 3, 4, 5, 6].map(n => item(`a-${n}`, 'Alpha', day(n)))), Beta: xml([7, 8].map(n => item(`b-${n}`, 'Beta', day(n))))}, {perChannel: 3, total: 4});
assert.deepEqual(limited.saved.items.map(video => video.videoId), ['b-8', 'b-7', 'a-6', 'a-5']);
const unchanged = await scenario('correct old file is not rewritten', old, {Alpha: xml([]), Beta: xml([])});
assert.equal(unchanged.result.changed, false);
assert.equal(unchanged.saved.updatedAt, day(1));

assert.equal(cases.length, 18);
assert.deepEqual(cases.find(test => test.name === 'all channels unavailable').result.statuses.map(status => status.kind), ['network', 'network']);
assert.deepEqual(cases.find(test => test.name === 'empty feeds preserve old items').result.statuses.map(status => status.kind), ['empty', 'empty']);
assert.equal(cases.find(test => test.name === 'all channels unavailable').saved.items.length, 2);
assert.equal(cases.find(test => test.name === 'invalid XML is classified as parse error').result.statuses[0].kind, 'parse');
assert.equal(cases.find(test => test.name === 'no new videos is classified separately').result.statuses[0].kind, 'no-new');
assert.ok(cases.find(test => test.name === 'one channel unavailable').saved.items.some(video => video.videoId === 'old-b'));
assert.equal(new Set(limited.saved.items.map(video => video.videoId)).size, 4);
console.log(JSON.stringify({scenarios: cases.length, passed: true}, null, 2));
