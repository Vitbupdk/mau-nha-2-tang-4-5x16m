import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOUSE_SPEC,
  BAYS,
  ELEVATIONS,
  STAIRS,
  SKYLIGHT,
  SHARED_GEOMETRY,
  ROOMS_BY_FLOOR,
  WALL_SEGMENTS,
  DOOR_OPENINGS,
  WINDOW_OPENINGS,
  SLAB_CUTOUTS,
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

function getSwingDoorBBox(door) {
  const hx = door.hingeX ?? door.x;
  const hz = door.hingeZ ?? door.z;
  const r = door.widthM;
  const closedRad = ((door.closedDirDeg ?? 0) * Math.PI) / 180;
  const openRad = ((door.openDirDeg ?? 90) * Math.PI) / 180;
  let delta = openRad - closedRad;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;

  let minX = hx;
  let maxX = hx;
  let minZ = hz;
  let maxZ = hz;
  const steps = 64;
  for (let i = 0; i <= steps; i += 1) {
    const rad = closedRad + (delta * i) / steps;
    const px = hx + r * Math.cos(rad);
    const pz = hz + r * Math.sin(rad);
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minZ = Math.min(minZ, pz);
    maxZ = Math.max(maxZ, pz);
  }
  return { x: minX, z: minZ, w: maxX - minX, d: maxZ - minZ };
}

test('1. 5 bays V3.1 Z depths sum to 16.00 m (5.00+3.80+3.10+2.90+1.20) and T2 core cross-section === 4.50 m', () => {
  assert.equal(HOUSE_SPEC.version, 'V3.1');
  assert.equal(BAYS.length, 5);
  assert.deepEqual(
    BAYS.map((b) => b.depth),
    [5.0, 3.8, 3.1, 2.9, 1.2],
  );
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

  const cs = HOUSE_SPEC.t2CoreCrossSectionX;
  const sumX =
    cs.westWall +
    cs.stairWell +
    cs.partitionWest +
    cs.wcZone +
    cs.partitionEast +
    cs.eastCorridor +
    cs.eastWall;
  approxEqual(sumX, 4.5);
  approxEqual(cs.totalM, 4.5);

  const sub = cs.wcSubdivisionsZ;
  approxEqual(
    sub.southLanding.lengthM +
      sub.southWall.thicknessM +
      sub.dryZone.lengthM +
      sub.glassDivider.thicknessM +
      sub.wetZone.lengthM +
      sub.plumbingWall.thicknessM,
    BAYS[1].depth,
  );
});

test('2. Stairs T1->T2 and T2->T3 (19 risers) pass TCVN 9411 in Bay 2 (5.00..8.80), closed-riser BTCT for child safety', () => {
  for (const s of [STAIRS.t1ToT2, STAIRS.t2ToT3]) {
    assert.equal(s.risers, 19);
    assert.ok(s.riserHeightM <= 0.19, `${s.id} riserHeightM ${s.riserHeightM} > 0.19`);
    assert.ok(s.treadDepthM >= 0.25, `${s.id} treadDepthM ${s.treadDepthM} < 0.25`);
    assert.equal(s.treadsPerFlight, 8);
    assert.equal(s.hasMidStep, true);
    assert.equal(s.winders, 0);
    assert.equal(s.openRiser, false);
    approxEqual(s.westFlightWidthM, 0.8);
    approxEqual(s.railingGapM, 0.25);
    approxEqual(s.eastFlightWidthM, 0.8);
    approxEqual(s.xStart, 0.2);
    approxEqual(s.xEnd, 2.05);
    approxEqual(s.zStart, 5.0);
    approxEqual(s.zEnd, 8.8);
    approxEqual(s.topLandingZStart, 5.0);
    approxEqual(s.topLandingZEnd, 5.9);
    approxEqual(s.flightZStart, 5.9);
    approxEqual(s.flightZEnd, 7.9);
    approxEqual(s.midLandingZStart, 7.9);
    approxEqual(s.midLandingZEnd, 8.8);
    approxEqual(s.westFlightWidthM + s.railingGapM + s.eastFlightWidthM, s.totalWidthM);
  }
});

test('3. Every study desk has depth >= 0.60 m AND >= 0.85 m clear chair space in facing direction', () => {
  const desks = FURNITURE_ITEMS.filter((f) => f.kind === 'desk');
  assert.ok(desks.length >= 2, 'Expected at least 2 study desks (PN2 11yo & PN3 16yo/4yo)');

  for (const desk of desks) {
    const deskDepth = Math.min(desk.w, desk.d);
    assert.ok(deskDepth >= 0.6 - 1e-6, `Desk ${desk.id} depth ${deskDepth} < 0.60 m`);

    const floorWalls = WALL_SEGMENTS.filter((w) => w.floor === desk.floor);
    const floorBeds = FURNITURE_ITEMS.filter((f) => f.floor === desk.floor && f.kind === 'bed');
    const obstacles = [...floorBeds, ...floorWalls];

    for (const obs of obstacles) {
      if (desk.facing === 'west' || desk.facing === 'east') {
        const zOverlap = obs.z < desk.z + desk.d - 1e-6 && obs.z + obs.d > desk.z + 1e-6;
        if (!zOverlap) continue;
        if (desk.facing === 'east' && obs.x >= desk.x + desk.w - 1e-6) {
          const gap = obs.x - (desk.x + desk.w);
          assert.ok(gap >= 0.85 - 1e-6, `Desk ${desk.id} East chair clearance to ${obs.id} is ${gap.toFixed(2)} m`);
        }
        if (desk.facing === 'west' && obs.x + obs.w <= desk.x + 1e-6) {
          const gap = desk.x - (obs.x + obs.w);
          assert.ok(gap >= 0.85 - 1e-6, `Desk ${desk.id} West chair clearance to ${obs.id} is ${gap.toFixed(2)} m`);
        }
      } else {
        const xOverlap = obs.x < desk.x + desk.w - 1e-6 && obs.x + obs.w > desk.x + 1e-6;
        if (!xOverlap) continue;
        if (desk.facing === 'north' && obs.z >= desk.z + desk.d - 1e-6) {
          const gap = obs.z - (desk.z + desk.d);
          assert.ok(gap >= 0.85 - 1e-6, `Desk ${desk.id} North chair clearance to ${obs.id} is ${gap.toFixed(2)} m`);
        }
        if (desk.facing === 'south' && obs.z + obs.d <= desk.z + 1e-6) {
          const gap = desk.z - (obs.z + obs.d);
          assert.ok(gap >= 0.85 - 1e-6, `Desk ${desk.id} South chair clearance to ${obs.id} is ${gap.toFixed(2)} m`);
        }
      }
    }
  }
});

test('4. Stacked WC plumbing core (T1 WC under T2 WC Dry/Wet, backing Kitchen Z=8.80); zero walk-through bedrooms', () => {
  const t1Wc = ROOMS_BY_FLOOR.T1.find((r) => r.id === 't1-wc');
  const t2WcDry = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-wc-dry');
  const t2WcWet = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-wc-wet');
  const t1Kitchen = ROOMS_BY_FLOOR.T1.find((r) => r.id === 't1-kitchen');
  assert.ok(t1Wc && t2WcDry && t2WcWet && t1Kitchen);

  // Stacked exact X alignment (2.16..3.29) and backing onto Z=8.80 Kitchen plumbing wall
  approxEqual(t1Wc.x, t2WcDry.x);
  approxEqual(t1Wc.w, t2WcDry.w);
  approxEqual(t1Wc.x, t2WcWet.x);
  approxEqual(t1Wc.w, t2WcWet.w);
  approxEqual(t1Kitchen.z, 8.8);
  assert.ok(t1Wc.z + t1Wc.d <= 8.8 && t2WcWet.z + t2WcWet.d <= 8.8);

  // All 3 bedrooms (PN1, PN2, PN3) have dedicated doors from hall/corridor without crossing another bedroom
  const pn1 = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-pn1');
  const pn2 = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-pn2');
  const pn3 = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-pn3');
  assert.ok(pn1 && pn2 && pn3);

  const dPn1 = DOOR_OPENINGS.find((d) => d.id === 'd-t2-pn1');
  const dPn2 = DOOR_OPENINGS.find((d) => d.id === 'd-t2-pn2');
  const dPn3 = DOOR_OPENINGS.find((d) => d.id === 'd-t2-pn3');
  assert.ok(dPn1 && dPn2 && dPn3);
  assert.equal(dPn1.opensInto, 't2-pn1');
  assert.equal(dPn2.opensInto, 't2-pn2');
  assert.equal(dPn3.opensInto, 't2-pn3');

  // Verify swing door arcs do not hit room furniture
  for (const door of DOOR_OPENINGS.filter((d) => d.kind === 'swing')) {
    const swingBox = getSwingDoorBBox(door);
    const roomFurn = FURNITURE_ITEMS.filter((f) => f.floor === door.floor && f.roomId === door.opensInto);
    for (const item of roomFurn) {
      assert.ok(
        !rectsOverlap(swingBox, item),
        `Door ${door.id} swing ${JSON.stringify(swingBox)} overlaps furniture ${item.id}`,
      );
    }
  }
});

test('5. Every door & window references a valid wallId within wall bounds; Tum opens East for PN2 skylight; tank on Tum roof', () => {
  assert.ok(DOOR_OPENINGS.length >= 10);
  assert.ok(WINDOW_OPENINGS.length >= 3);

  for (const opening of [...DOOR_OPENINGS, ...WINDOW_OPENINGS]) {
    const wall = WALL_SEGMENTS.find((w) => w.id === opening.wallId);
    assert.ok(wall, `Opening ${opening.id} references missing wallId ${opening.wallId}`);
    assert.equal(wall.floor, opening.floor, `Opening ${opening.id} floor mismatch with wall ${wall.id}`);

    if (opening.axis === 'x') {
      assert.ok(
        opening.x >= wall.x - 1e-6 && opening.x + opening.widthM <= wall.x + wall.w + 1e-6,
        `Opening ${opening.id} X [${opening.x}..${opening.x + opening.widthM}] exceeds wall ${wall.id}`,
      );
      assert.ok(
        opening.z >= wall.z - 1e-6 && opening.z <= wall.z + wall.d + 1e-6,
        `Opening ${opening.id} Z=${opening.z} outside wall ${wall.id}`,
      );
    } else {
      assert.ok(
        opening.z >= wall.z - 1e-6 && opening.z + opening.widthM <= wall.z + wall.d + 1e-6,
        `Opening ${opening.id} Z [${opening.z}..${opening.z + opening.widthM}] exceeds wall ${wall.id}`,
      );
      assert.ok(
        opening.x >= wall.x - 1e-6 && opening.x <= wall.x + wall.w + 1e-6,
        `Opening ${opening.id} X=${opening.x} outside wall ${wall.id}`,
      );
    }
  }

  // T3 East void over T2 sunlit East corridor (X=3.00..4.30, Z=8.80..11.40)
  const t3CorridorVoid = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t3-east-corridor-void');
  assert.ok(t3CorridorVoid && t3CorridorVoid.openToSky);
  assert.ok(t3CorridorVoid.x >= 3.0 - 1e-6 && t3CorridorVoid.x + t3CorridorVoid.w <= 4.3 + 1e-6);

  // T3 water tank sits vertically centered on Tum WC core roof at ELEVATIONS.tumRoof.y (9.50 m), symmetric 7cm/7cm clear
  const tank = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');
  assert.ok(tank);
  approxEqual(tank.y, ELEVATIONS.tumRoof.y);
  approxEqual(tank.w, 0.96);
  approxEqual(tank.d, 0.96);
  approxEqual(tank.x - (SKYLIGHT.xEnd + 0.14), 0.07);
  approxEqual(3.29 - (tank.x + tank.w), 0.07);
  const altar = FURNITURE_ITEMS.find((f) => f.id === 't3-altar');
  assert.ok(altar && !rectsOverlap(tank, altar), 'Water tank must not overlap altar vertically');

  assert.equal(PHU_LY_LATITUDE, 20.5);
  assert.equal(ELEVATIONS.tumRoof.y, 9.5);
  assert.equal(ELEVATIONS.skylightGlass.y, 9.85);
  assert.ok(AREA_SUMMARY.length > 0 && CONFLICT_RESOLUTIONS.length >= 5 && MATERIAL_PALETTE.length > 0);
});

test('6. All furniture items have explicit facing, positive dims, valid rooms, lot bounds, and zero wall overlap', () => {
  assert.ok(FURNITURE_ITEMS.length >= 30);
  const seenIds = new Set();
  const validFacings = new Set(['north', 'south', 'east', 'west']);

  for (const item of FURNITURE_ITEMS) {
    assert.ok(!seenIds.has(item.id), `Duplicate furniture id: ${item.id}`);
    seenIds.add(item.id);
    assert.ok(validFacings.has(item.facing), `Invalid facing on ${item.id}: ${item.facing}`);

    assert.ok(item.w > 0 && item.d > 0 && item.h > 0, `Non-positive dims on ${item.id}`);
    assert.ok(item.x >= 0.2 && item.x + item.w <= 4.3, `Furniture ${item.id} overlaps West/East exterior wall`);
    assert.ok(item.z >= 0 && item.z + item.d <= 16.0, `Furniture ${item.id} Z out of lot bounds`);

    const floorRooms = ROOMS_BY_FLOOR[item.floor];
    assert.ok(floorRooms.some((r) => r.id === item.roomId), `Missing room ${item.roomId} for ${item.id}`);

    const floorWalls = WALL_SEGMENTS.filter((w) => w.floor === item.floor);
    for (const wall of floorWalls) {
      assert.ok(
        !rectsOverlap(item, wall),
        `Furniture ${item.id} (${item.floor}) overlaps wall ${wall.id}`,
      );
    }
  }
});

test('7. SLAB_CUTOUTS on T2 & T3 NEVER cut into South top landing (Z=5.00..5.90)', () => {
  const topLandingZone = { x: 0.2, z: 5.0, w: 4.1, d: 0.9 };
  for (const floor of ['T2', 'T3']) {
    const stairCutout = SLAB_CUTOUTS.find(
      (c) => c.floor === floor && c.level === 'floor' && c.id.includes('stairwell'),
    );
    assert.ok(stairCutout, `Missing ${floor} stair cutout`);
    approxEqual(stairCutout.z, 5.9);
    approxEqual(stairCutout.z + stairCutout.d, 8.8);
    assert.ok(
      !rectsOverlap(stairCutout, topLandingZone),
      `${floor} stair cutout ${stairCutout.id} cuts into Z=5.00..5.90 South top landing`,
    );
  }
});

test('8. Stair South top-landing transition is unobstructed & T3 South edge has safety guardrail', () => {
  const t2Exit = { x: 0.2, z: 5.0, w: 4.1, d: 0.9 };
  for (const wall of WALL_SEGMENTS.filter((w) => w.floor === 'T2')) {
    assert.ok(!rectsOverlap(t2Exit, wall), `T2 wall ${wall.id} blocks top landing`);
  }
  const t3Exit = { x: 0.2, z: 5.0, w: 3.09, d: 0.9 };
  for (const wall of WALL_SEGMENTS.filter((w) => w.floor === 'T3')) {
    assert.ok(!rectsOverlap(t3Exit, wall), `T3 wall ${wall.id} blocks compact Tum top landing`);
  }
  assert.ok(!SHARED_GEOMETRY.guardrails.some((g) => g.id === 'rail-t2-stair'), 'Redundant rail-t2-stair removed');
  assert.ok(SHARED_GEOMETRY.guardrails.some((g) => g.id === 'rail-t3-stair-south'), 'Missing T3 South stairwell guardrail');
});

test('9. Headroom above Flight 1 start (Z=5.90..7.90) & SHARED_GEOMETRY SSOT sync checks', () => {
  const checks = [
    {
      stair: STAIRS.t1ToT2,
      upperFloor: 'T2',
      floorToFloorH: ELEVATIONS.t1.floorToFloorHeight ?? 3.4,
    },
    {
      stair: STAIRS.t2ToT3,
      upperFloor: 'T3',
      floorToFloorH: ELEVATIONS.t2.floorToFloorHeight ?? 3.2,
    },
  ];
  const slabThickness = SHARED_GEOMETRY.slabThicknessM;

  for (const { stair, upperFloor, floorToFloorH } of checks) {
    const upperCutout = SLAB_CUTOUTS.find(
      (c) => c.floor === upperFloor && c.level === 'floor' && c.id.includes('stairwell'),
    );
    assert.ok(upperCutout);

    const flight1Box = {
      x: stair.xStart,
      z: stair.flightZStart,
      w: stair.westFlightWidthM,
      d: stair.flightZEnd - stair.flightZStart,
    };
    assert.ok(flight1Box.x >= upperCutout.x - 1e-6);
    assert.ok(flight1Box.x + flight1Box.w <= upperCutout.x + upperCutout.w + 1e-6);
    assert.ok(flight1Box.z >= upperCutout.z - 1e-6);
    assert.ok(flight1Box.z + flight1Box.d <= upperCutout.z + upperCutout.d + 1e-6);

    const headroomAtStep1 = floorToFloorH - stair.riserHeightM - slabThickness;
    assert.ok(headroomAtStep1 >= 2.2, `${stair.id} headroom ${headroomAtStep1.toFixed(2)} m < 2.20 m`);
  }

  // Verify SHARED_GEOMETRY floorFinishes have zero overlaps per floor and stay inside lot
  for (const floor of ['T1', 'T2', 'T3']) {
    const fins = SHARED_GEOMETRY.floorFinishes
      .filter((f) => f.floor === floor)
      .map((f) => ({ id: f.id, x: f.x0, z: f.z0, w: f.x1 - f.x0, d: f.z1 - f.z0 }));
    assert.ok(fins.length >= 3, `Expected finishes on ${floor}`);
    for (let i = 0; i < fins.length; i++) {
      assert.ok(fins[i].w > 0 && fins[i].d > 0);
      assert.ok(fins[i].x >= 0.2 - 1e-6 && fins[i].x + fins[i].w <= 4.3 + 1e-6);
      for (let j = i + 1; j < fins.length; j++) {
        assert.ok(
          !rectsOverlap(fins[i], fins[j]),
          `Floor finish overlap on ${floor}: ${fins[i].id} vs ${fins[j].id}`,
        );
      }
    }
  }
});

test('10. T1 East circulation spine (X=3.40..4.30, Z=5.00..13.70) is completely unobstructed from Living to Dining & Rear Garden', () => {
  const eastSpine = { x: 3.4, z: 5.0, w: 0.9, d: 8.7 };
  const t1Walls = WALL_SEGMENTS.filter((w) => w.floor === 'T1');
  for (const wall of t1Walls) {
    assert.ok(
      !rectsOverlap(eastSpine, wall),
      `T1 wall ${wall.id} blocks East circulation spine at X=3.40..4.30`,
    );
  }

  const t1Furniture = FURNITURE_ITEMS.filter((f) => f.floor === 'T1');
  for (const item of t1Furniture) {
    assert.ok(
      !rectsOverlap(eastSpine, item),
      `T1 furniture ${item.id} blocks East circulation spine at X=3.40..4.30`,
    );
  }

  const kitchenDiningItems = t1Furniture.filter(
    (f) => f.roomId === 't1-kitchen' || f.roomId === 't1-dining',
  );
  for (let i = 0; i < kitchenDiningItems.length; i += 1) {
    for (let j = i + 1; j < kitchenDiningItems.length; j += 1) {
      assert.ok(
        !rectsOverlap(kitchenDiningItems[i], kitchenDiningItems[j]),
        `T1 furniture overlap: ${kitchenDiningItems[i].id} vs ${kitchenDiningItems[j].id}`,
      );
    }
  }
});

test('11. V3.1 locks: 100% stacked WC toilets/MEP, zero PN2 rain leak, flush loggia canopy, & continuous T2 corridor to loggia', () => {
  const t1Toilet = FURNITURE_ITEMS.find((f) => f.id === 't1-wc-toilet');
  const t2Toilet = FURNITURE_ITEMS.find((f) => f.id === 't2-wc-toilet');
  assert.ok(t1Toilet && t2Toilet);
  approxEqual(t1Toilet.x, t2Toilet.x);
  approxEqual(t1Toilet.z, t2Toilet.z);
  assert.equal(t1Toilet.facing, t2Toilet.facing);

  const t1Chase = WALL_SEGMENTS.find((w) => w.id === 'w-t1-mep-chase');
  const t2Chase = WALL_SEGMENTS.find((w) => w.id === 'w-t2-mep-chase');
  assert.ok(t1Chase && t2Chase);
  approxEqual(t1Chase.x, t2Chase.x);
  approxEqual(t1Chase.z, t2Chase.z);

  const pn2Void = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t3-east-corridor-void');
  assert.ok(pn2Void && SHARED_GEOMETRY.corridorSkylight.xStart <= pn2Void.x + 1e-6);

  const rearVent = SLAB_CUTOUTS.find((c) => c.id === 'cutout-t2-rear-vent');
  assert.ok(rearVent);
  approxEqual(rearVent.d, 0.45);
  assert.ok(SHARED_GEOMETRY.rearLoggiaCanopy.zEnd <= rearVent.z + 1e-6);

  // Continuous T2 East corridor X=3.40..4.30 from Z=5.90..14.69 & washer access on loggia
  const t2EastSpine = { x: 3.4, z: 5.9, w: 0.9, d: 8.79 };
  for (const wall of WALL_SEGMENTS.filter((w) => w.floor === 'T2')) {
    assert.ok(!rectsOverlap(t2EastSpine, wall), `T2 wall ${wall.id} blocks continuous East corridor`);
  }
  const dCorrLoggia = DOOR_OPENINGS.find((d) => d.id === 'd-t2-corridor-loggia');
  assert.ok(dCorrLoggia && dCorrLoggia.x >= 3.4);

  // Zero furniture overlap inside PN1, PN3, and rear loggia
  for (const roomId of ['t2-pn1', 't2-pn3', 't2-rear-loggia']) {
    const items = FURNITURE_ITEMS.filter((f) => f.roomId === roomId);
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        assert.ok(!rectsOverlap(items[i], items[j]), `${roomId} overlap: ${items[i].id} vs ${items[j].id}`);
      }
    }
  }
});
