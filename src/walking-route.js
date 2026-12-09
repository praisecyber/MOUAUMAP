const metres = 111195;

function offset(origin, point) {
  return [
    (point[0] - origin[0]) * metres * Math.cos(origin[1] * Math.PI / 180),
    (point[1] - origin[1]) * metres
  ];
}

export function distance(a, b) {
  return Math.hypot(...offset(a, b));
}

export function nearestOnRoute(point, path) {
  let closest = { gap: Infinity, progress: 0 };
  let progress = 0;
  for (let index = 1; index < path.length; index += 1) {
    const start = offset(point, path[index - 1]);
    const end = offset(point, path[index]);
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    const fraction = Math.min(1, Math.max(0, -(start[0] * dx + start[1] * dy) / (length * length)));
    const gap = Math.hypot(start[0] + fraction * dx, start[1] + fraction * dy);
    if (gap < closest.gap) closest = { gap, progress: progress + fraction * length };
    progress += length;
  }
  return closest;
}

export function describe(step) {
  const { type, modifier, exit } = step.maneuver;
  if (type === 'arrive') return { arrow: '●', words: 'Destination ahead' };
  if (type === 'depart') return { arrow: '↑', words: 'Follow the highlighted path' };
  if (type === 'roundabout' || type === 'rotary') {
    return { arrow: '⟳', words: exit ? 'Take exit ' + exit + ' at the roundabout' : 'Enter the roundabout' };
  }
  if (modifier === 'uturn') return { arrow: '↶', words: 'Turn around' };
  if (modifier === 'slight left') return { arrow: '↖', words: 'Keep left' };
  if (modifier === 'slight right') return { arrow: '↗', words: 'Keep right' };
  if (modifier?.includes('left')) return { arrow: '←', words: 'Turn left' };
  if (modifier?.includes('right')) return { arrow: '→', words: 'Turn right' };
  return { arrow: '↑', words: 'Keep going' };
}

export function prepareRoute(route, target) {
  const path = route.geometry.coordinates;
  let progress = 0;
  const steps = route.legs.flatMap(leg => leg.steps).map(step => {
    const item = { ...describe(step), progress, type: step.maneuver.type };
    const coordinates = step.geometry.coordinates;
    for (let index = 1; index < coordinates.length; index += 1) {
      progress += distance(coordinates[index - 1], coordinates[index]);
    }
    return item;
  });
  return { path, steps, target, length: progress };
}

export function readGuidance(route, point, accuracy, previous) {
  if (accuracy > 35) return { kind: 'weak', arrow: '·', words: 'Waiting for a clearer GPS signal' };
  const nearest = nearestOnRoute(point, route.path);
  if (nearest.gap > Math.max(25, accuracy * 1.5)) {
    return { kind: 'off', arrow: '!', words: 'You are off the path. Stop and update your route.' };
  }
  if (distance(point, route.target) <= Math.max(10, accuracy) && route.length - nearest.progress <= 28) {
    return { kind: 'arrived', arrow: '✓', words: 'You’re here', progress: nearest.progress };
  }
  if (previous && previous.best - nearest.progress > Math.max(18, accuracy * 1.4)) {
    return { kind: 'back', arrow: '↶', words: 'You’re walking the wrong way. Turn around.', progress: nearest.progress };
  }
  const index = route.steps.findIndex(step => step.type !== 'depart' && step.progress >= nearest.progress - 5);
  const next = route.steps[index];
  if (!next) return { kind: 'walk', arrow: '↑', words: 'Keep going', progress: nearest.progress };
  const remaining = Math.max(0, next.progress - nearest.progress);
  if (next.type === 'arrive' && remaining < 20) {
    return { ...next, kind: 'walk', index, progress: nearest.progress };
  }
  if (remaining <= 15) return { ...next, kind: 'walk', index, progress: nearest.progress };
  return { kind: 'walk', arrow: '↑', words: 'Keep going', detail: Math.round(remaining / 5) * 5 + ' m to next step',
    index: -1, progress: nearest.progress };
}
