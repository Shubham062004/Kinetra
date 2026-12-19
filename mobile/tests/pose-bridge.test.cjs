const { parsePoseMessage, allowPoseNavigation } = require('@/features/workout/services/poseBridge');

test('inference WebView accepts only its own local document for top-level navigation', () => {
  expect(allowPoseNavigation('about:blank')).toBe(true);
  expect(allowPoseNavigation('https://example.test/')).toBe(false);
  expect(allowPoseNavigation('file:///example')).toBe(false);
});

test('pose messages require bounded JPEG dimensions, keypoint counts and frame identifiers', () => {
  const payload = {
    type: 'frame',
    id: 1,
    points: [{ name: 'nose', x: 0.25, y: 0.5, score: 0.75 }],
    width: 144,
    height: 192,
    inferenceMs: 23,
  };
  expect(parsePoseMessage(JSON.stringify(payload))).toEqual(payload);
  expect(parsePoseMessage(JSON.stringify({ ...payload, points: {} }))).toBeNull();
  expect(
    parsePoseMessage(JSON.stringify({ ...payload, points: Array(18).fill(payload.points[0]) })),
  ).toBeNull();
  expect(parsePoseMessage(JSON.stringify({ ...payload, width: 1000 }))).toBeNull();
  expect(parsePoseMessage(JSON.stringify({ ...payload, id: 0.5 }))).toBeNull();
  expect(parsePoseMessage('{')).toBeNull();
  expect(parsePoseMessage(' '.repeat(8193))).toBeNull();
});
