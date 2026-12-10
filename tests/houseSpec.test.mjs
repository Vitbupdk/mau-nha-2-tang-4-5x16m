import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOUSE_SPEC,
  BAYS,
  ELEVATIONS,
  STAIRS,
  SKYLIGHT,
  ROOMS_BY_FLOOR,
  WALL_SEGMENTS,
  FURNITURE_ITEMS,
  AREA_SUMMARY,
  CONFLICT_RESOLUTIONS,
  MATERIAL_PALETTE,
  PHU_LY_LATITUDE,
} from '../src/data/houseSpec.ts';

function approxEqual(actual, expected, eps = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= eps, `Expected ${actual} to be within ${eps} of ${expected}`);
}

function rectsOverlap(a, b, eps = 1e-6) {
  return (
    a.x < b.x + b.w - eps &&
    a.x + a.w > b.x + eps &&
    a.z < b.z + b.d - eps &&
    a.z + a.d > b.z + eps
  );
}

test('5 bays Z depths sum to exactly 16.00 m and form contiguous 0.00..16.00', () => {
  assert.equal(BAYS.length, 5);
  const sumZ = BAYS.reduce((acc, bay) => acc + bay.depth, 0);
  approxEqual(sumZ, 16.0);
  approxEqual(BAYS[0].zStart, 0.0);
  approxEqual(BAYS[BAYS.length - 1].zEnd, 16.0);
  for (let i = 0; i < BAYS.length; i += 1) {
    approxEqual(BAYS[i].zEnd - BAYS[i].zStart, BAYS[i].depth);
    if (i > 0) {
      approxEqual(BAYS[i].zStart, BAYS[i - 1].zEnd);
    }
  }
});

test('T2 Bay 3 core X cross-section sums to exactly 4.50 m', () => {
  const cs = HOUSE_SPEC.t2CoreCrossSectionX;
  const sumX =
    cs.westWall +
    cs.stairWell +
    cs.centerLanding +
    cs.partition +
    cs.eastWcZone +
    cs.eastWall;
  approxEqual(sumX, 4.5);
  approxEqual(cs.totalM, 4.5);
});

test('Stairs T1 (21 risers) and T2 (19 risers) satisfy TCVN 9411 bounds and 3.40 m core length', () => {
  const s1 = STAIRS.t1ToT2;
  assert.equal(s1.risers, 21);
  assert.ok(s1.riserHeightM <= 0.19, `T1 riserHeightM ${s1.riserHeightM} > 0.19`);
  assert.ok(s1.treadDepthM >= 0.25, `T1 treadDepthM ${s1.treadDepthM} < 0.25`);
  assert.ok(s1.totalLengthM <= 3.4, `T1 totalLengthM ${s1.totalLengthM} > 3.40`);
  assert.equal(s1.winders, 0);
  approxEqual(s1.westFlightWidthM + s1.railingGapM + s1.eastFlightWidthM, s1.totalWidthM);

  const s2 = STAIRS.t2ToT3;
  assert.equal(s2.risers, 19);
  assert.ok(s2.riserHeightM <= 0.19, `T2 riserHeightM ${s2.riserHeightM} > 0.19`);
  assert.ok(s2.treadDepthM >= 0.25, `T2 treadDepthM ${s2.treadDepthM} < 0.25`);
  assert.ok(s2.totalLengthM <= 3.4, `T2 totalLengthM ${s2.totalLengthM} > 3.40`);
  assert.equal(s2.winders, 0);
});

test('Ground WC door faces West into rear courtyard, never into kitchen', () => {
  const groundWc = ROOMS_BY_FLOOR.T1.find((r) => r.id === 't1-wc');
  assert.ok(groundWc, 'Ground WC room must exist');
  assert.equal(groundWc.doorDirection, 'west');
  assert.equal(groundWc.doorOpensInto, 't1-rear-courtyard');
  assert.notEqual(groundWc.doorOpensInto, 't1-kitchen');
});

test('T2 and Tum East corridors have clear width >= 0.95 m', () => {
  const t2Corridor = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-east-corridor');
  const t3Corridor = ROOMS_BY_FLOOR.T3.find((r) => r.id === 't3-east-corridor');
  assert.ok(t2Corridor && t3Corridor);
  assert.ok(t2Corridor.w >= 0.95, `T2 East corridor width ${t2Corridor.w} < 0.95`);
  assert.ok(t3Corridor.w >= 0.95, `Tum East corridor width ${t3Corridor.w} < 0.95`);
});

test('Elevations, skylight, latitude, and structural disclaimer match locked spec', () => {
  assert.equal(PHU_LY_LATITUDE, 20.5);
  assert.equal(ELEVATIONS.sidewalk.y, -0.2);
  assert.equal(ELEVATIONS.t1.y, 0.0);
  assert.equal(ELEVATIONS.t2.y, 3.6);
  assert.equal(ELEVATIONS.t3.y, 7.0);
  assert.equal(ELEVATIONS.tumRoof.y, 10.0);
  assert.equal(ELEVATIONS.skylightGlass.y, 10.35);
  assert.equal(ELEVATIONS.solarPv.tiltDeg, 12);
  approxEqual(SKYLIGHT.widthX * SKYLIGHT.depthZ, SKYLIGHT.areaM2);
  assert.ok(HOUSE_SPEC.structuralReserve.reserveCapacity.includes('3 tầng'));
  assert.ok(HOUSE_SPEC.disclaimer.length > 20);
  assert.ok(AREA_SUMMARY.length > 0);
  assert.ok(CONFLICT_RESOLUTIONS.length > 0);
  assert.ok(MATERIAL_PALETTE.length > 0);
});

test('All furniture items have positive dims, valid rooms, lot bounds (0..4.5 x 0..16.0), and zero wall overlap', () => {
  assert.ok(FURNITURE_ITEMS.length >= 25);
  const seenIds = new Set();

  for (const item of FURNITURE_ITEMS) {
    assert.ok(!seenIds.has(item.id), `Duplicate furniture id: ${item.id}`);
    seenIds.add(item.id);

    assert.ok(item.w > 0 && item.d > 0 && item.h > 0, `Non-positive dims on ${item.id}`);
    assert.ok(item.x >= 0 && item.x + item.w <= 4.5, `X out of lot bounds on ${item.id}`);
    assert.ok(item.z >= 0 && item.z + item.d <= 16.0, `Z out of lot bounds on ${item.id}`);
    assert.ok(
      item.x >= 0.2 && item.x + item.w <= 4.3,
      `Furniture ${item.id} overlaps exterior West/East wall (0.20..4.30)`
    );

    const floorRooms = ROOMS_BY_FLOOR[item.floor];
    assert.ok(floorRooms.some((r) => r.id === item.roomId), `Missing room ${item.roomId} for ${item.id}`);

    const floorWalls = WALL_SEGMENTS.filter((w) => w.floor === item.floor);
    for (const wall of floorWalls) {
      assert.ok(
        !rectsOverlap(item, wall),
        `Furniture ${item.id} (${item.floor}) overlaps wall ${wall.id}`
      );
    }
  }
});
