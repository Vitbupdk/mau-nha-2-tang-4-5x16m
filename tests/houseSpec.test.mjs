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

test('1. 5 bays V2-A Z depths sum to 16.00 m (5.20+3.40+2.90+3.00+1.50) and T2 core cross-section === 4.50 m', () => {
  assert.equal(BAYS.length, 5);
  assert.deepEqual(
    BAYS.map((b) => b.depth),
    [5.2, 3.4, 2.9, 3.0, 1.5],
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
    cs.centerLanding +
    cs.partition +
    cs.eastWcZone +
    cs.eastWall;
  approxEqual(sumX, 4.5);
  approxEqual(cs.totalM, 4.5);

  const sub = cs.eastZoneSubdivisionsZ;
  approxEqual(
    sub.wcShower.lengthM + sub.partition.thicknessM + sub.lavaboAlcove.lengthM + sub.corridorTurn.lengthM,
    BAYS[1].depth,
  );
});

test('2. Stairs T1 (21 risers) and T2 (19 risers) pass TCVN 9411 in Bay 2 (5.20..8.60) and are open-riser', () => {
  const s1 = STAIRS.t1ToT2;
  assert.equal(s1.risers, 21);
  assert.ok(s1.riserHeightM <= 0.19, `T1 riserHeightM ${s1.riserHeightM} > 0.19`);
  assert.ok(s1.treadDepthM >= 0.25, `T1 treadDepthM ${s1.treadDepthM} < 0.25`);
  assert.ok(s1.totalLengthM <= 3.4, `T1 totalLengthM ${s1.totalLengthM} > 3.40`);
  assert.equal(s1.winders, 0);
  assert.equal(s1.openRiser, true);
  approxEqual(s1.zStart, 5.2);
  approxEqual(s1.zEnd, 8.6);
  approxEqual(s1.westFlightWidthM + s1.railingGapM + s1.eastFlightWidthM, s1.totalWidthM);

  const s2 = STAIRS.t2ToT3;
  assert.equal(s2.risers, 19);
  assert.ok(s2.riserHeightM <= 0.19, `T2 riserHeightM ${s2.riserHeightM} > 0.19`);
  assert.ok(s2.treadDepthM >= 0.25, `T2 treadDepthM ${s2.treadDepthM} < 0.25`);
  assert.ok(s2.totalLengthM <= 3.4, `T2 totalLengthM ${s2.totalLengthM} > 3.40`);
  assert.equal(s2.winders, 0);
  assert.equal(s2.openRiser, true);
  approxEqual(s2.zStart, 5.2);
  approxEqual(s2.zEnd, 8.6);
});

test('3. Every study desk has depth >= 0.60 m AND >= 0.85 m clear chair space to any bed or wall', () => {
  const desks = FURNITURE_ITEMS.filter((f) => f.kind === 'desk');
  assert.ok(desks.length >= 2, 'Expected at least 2 study desks (PN2 & PN3)');

  for (const desk of desks) {
    const deskDepth = Math.min(desk.w, desk.d);
    assert.ok(deskDepth >= 0.6, `Desk ${desk.id} depth ${deskDepth} < 0.60 m`);

    const floorWalls = WALL_SEGMENTS.filter((w) => w.floor === desk.floor);
    const floorBeds = FURNITURE_ITEMS.filter((f) => f.floor === desk.floor && f.kind === 'bed');

    // Determine which side of the desk is against a wall vs open for the chair
    const againstWestWall = desk.x <= 0.3;
    const againstEastWall = desk.x + desk.w >= 4.2;
    assert.ok(againstWestWall || againstEastWall, `Desk ${desk.id} expected along West or East wall`);

    for (const obs of [...floorBeds, ...floorWalls]) {
      // Check obstacles that overlap desk Z range
      const zOverlap = obs.z < desk.z + desk.d - 1e-6 && obs.z + obs.d > desk.z + 1e-6;
      if (!zOverlap) continue;

      if (againstWestWall && obs.x >= desk.x + desk.w - 1e-6) {
        const gap = obs.x - (desk.x + desk.w);
        assert.ok(
          gap >= 0.85 - 1e-6,
          `Desk ${desk.id} East chair clearance to ${obs.id} is ${gap.toFixed(2)} m (< 0.85 m)`,
        );
      }
      if (againstEastWall && obs.x + obs.w <= desk.x + 1e-6) {
        const gap = desk.x - (obs.x + obs.w);
        assert.ok(
          gap >= 0.85 - 1e-6,
          `Desk ${desk.id} West chair clearance to ${obs.id} is ${gap.toFixed(2)} m (< 0.85 m)`,
        );
      }
    }
  }
});

test('4. Master bed >= 0.55 m clearance; shared Z=5.20 WC plumbing stack; Master WC & Ground WC door directions', () => {
  const masterBed = FURNITURE_ITEMS.find((f) => f.id === 't2-master-bed');
  assert.ok(masterBed, 'Master bed must exist');

  // South clearance to balcony wall Z=0.99..1.10
  const balconyWall = WALL_SEGMENTS.find((w) => w.id === 'w-t2-balcony-wall');
  assert.ok(balconyWall);
  const southClearance = masterBed.z - (balconyWall.z + balconyWall.d);
  assert.ok(southClearance >= 0.55 - 1e-6, `Master bed South clearance ${southClearance} < 0.55 m`);

  // East foot clearance to Master WC West wall X=2.84..2.95
  const masterWcWestWall = WALL_SEGMENTS.find((w) => w.id === 'w-t2-master-wc-west');
  assert.ok(masterWcWestWall);
  const eastFootClearance = masterWcWestWall.x - (masterBed.x + masterBed.w);
  assert.ok(eastFootClearance >= 0.55 - 1e-6, `Master bed foot clearance ${eastFootClearance} < 0.55 m`);

  // North clearance to Bay 1-2 wall Z=5.09..5.20
  const bay12Wall = WALL_SEGMENTS.find((w) => w.id === 'w-t2-bay1-2');
  assert.ok(bay12Wall);
  const northClearance = bay12Wall.z - (masterBed.z + masterBed.d);
  assert.ok(northClearance >= 0.55 - 1e-6, `Master bed North clearance ${northClearance} < 0.55 m`);

  // Shared plumbing stack at Z = 5.20 on East wall (Master WC Z=3.35..5.09, Common WC Z=5.20..6.80)
  const masterWc = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-master-wc');
  const commonWc = ROOMS_BY_FLOOR.T2.find((r) => r.id === 't2-wc-common');
  assert.ok(masterWc && commonWc);
  approxEqual(masterWc.x + masterWc.w, 4.3);
  approxEqual(commonWc.x + commonWc.w, 4.3);
  assert.ok(masterWc.z + masterWc.d <= 5.2 && commonWc.z >= 5.2);
  approxEqual(commonWc.z, 5.2);

  // Master WC door opens East into Master WC (X=2.95..3.65, Z=4.20..4.90, north of bed Z=3.50)
  // and must NEVER overlap d-t2-master swing arc or Master WC fixtures
  const masterDoor = DOOR_OPENINGS.find((d) => d.id === 'd-t2-master');
  const masterWcDoor = DOOR_OPENINGS.find((d) => d.id === 'd-t2-master-wc');
  assert.ok(masterDoor && masterWcDoor);
  assert.equal(masterWcDoor.wallId, 'w-t2-master-wc-west');
  assert.equal(masterWcDoor.openDirDeg, 0);
  assert.equal(masterWcDoor.opensInto, 't2-master-wc');
  assert.ok(masterWcDoor.z > masterBed.z + masterBed.d, 'Master WC door must not face the bed');

  const masterSwingBox = getSwingDoorBBox(masterDoor);
  const masterWcSwingBox = getSwingDoorBBox(masterWcDoor);
  assert.ok(
    !rectsOverlap(masterSwingBox, masterWcSwingBox),
    `d-t2-master swing ${JSON.stringify(masterSwingBox)} overlaps d-t2-master-wc swing ${JSON.stringify(masterWcSwingBox)}`,
  );

  const masterWcFixtures = FURNITURE_ITEMS.filter((f) => f.roomId === 't2-master-wc');
  assert.ok(masterWcFixtures.length >= 2);
  for (const fixture of masterWcFixtures) {
    assert.ok(
      !rectsOverlap(masterWcSwingBox, fixture),
      `d-t2-master-wc swing overlaps fixture ${fixture.id}`,
    );
  }

  const masterWardrobe = FURNITURE_ITEMS.find((f) => f.id === 't2-master-wardrobe');
  assert.ok(masterWardrobe);
  assert.ok(!rectsOverlap(masterSwingBox, masterBed), 'd-t2-master swing overlaps master bed');
  assert.ok(!rectsOverlap(masterSwingBox, masterWardrobe), 'd-t2-master swing overlaps master wardrobe');

  // Ground WC door opens West into rear garden, NEVER into kitchen
  const groundWc = ROOMS_BY_FLOOR.T1.find((r) => r.id === 't1-wc');
  const groundWcDoor = DOOR_OPENINGS.find((d) => d.id === 'd-t1-wc');
  assert.ok(groundWc && groundWcDoor);
  assert.equal(groundWc.doorDirection, 'west');
  assert.equal(groundWc.doorOpensInto, 't1-rear-courtyard');
  assert.equal(groundWcDoor.openDirDeg, 180);
  assert.equal(groundWcDoor.opensInto, 't1-rear-courtyard');
  assert.notEqual(groundWcDoor.opensInto, 't1-kitchen');
});

test('5. Every door & window references a valid wallId within wall bounds; T2 Bay 5 void over T1 garden; T3 tank y >= 10.0', () => {
  assert.ok(DOOR_OPENINGS.length >= 10);
  assert.ok(WINDOW_OPENINGS.length >= 4);

  for (const opening of [...DOOR_OPENINGS, ...WINDOW_OPENINGS]) {
    const wall = WALL_SEGMENTS.find((w) => w.id === opening.wallId);
    assert.ok(wall, `Opening ${opening.id} references missing wallId ${opening.wallId}`);
    assert.equal(wall.floor, opening.floor, `Opening ${opening.id} floor mismatch with wall ${wall.id}`);

    if (opening.axis === 'x') {
      assert.ok(
        opening.x >= wall.x - 1e-6 && opening.x + opening.widthM <= wall.x + wall.w + 1e-6,
        `Opening ${opening.id} X [${opening.x}..${opening.x + opening.widthM}] exceeds wall ${wall.id} [${wall.x}..${wall.x + wall.w}]`,
      );
      assert.ok(
        opening.z >= wall.z - 1e-6 && opening.z <= wall.z + wall.d + 1e-6,
        `Opening ${opening.id} Z=${opening.z} outside wall ${wall.id} [${wall.z}..${wall.z + wall.d}]`,
      );
    } else {
      assert.ok(
        opening.z >= wall.z - 1e-6 && opening.z + opening.widthM <= wall.z + wall.d + 1e-6,
        `Opening ${opening.id} Z [${opening.z}..${opening.z + opening.widthM}] exceeds wall ${wall.id} [${wall.z}..${wall.z + wall.d}]`,
      );
      assert.ok(
        opening.x >= wall.x - 1e-6 && opening.x <= wall.x + wall.w + 1e-6,
        `Opening ${opening.id} X=${opening.x} outside wall ${wall.id} [${wall.x}..${wall.x + wall.w}]`,
      );
    }
  }

  // T2 Bay 5 open-to-sky SLAB_CUTOUTS void over T1 rear garden
  const t1Garden = ROOMS_BY_FLOOR.T1.find((r) => r.id === 't1-rear-courtyard');
  const t2Bay5Void = SLAB_CUTOUTS.find(
    (c) => c.floor === 'T2' && c.openToSky && c.z >= 14.5,
  );
  assert.ok(t1Garden && t2Bay5Void, 'T2 Bay 5 open-to-sky cutout over T1 rear garden must exist');
  assert.ok(rectsOverlap(t1Garden, t2Bay5Void), 'T2 Bay 5 void must sit over T1 rear garden');

  // T3 elevated water tank at y >= 10.0
  const tank = FURNITURE_ITEMS.find((f) => f.id === 't3-water-tank');
  assert.ok(tank, 'Water tank must exist');
  assert.ok(tank.y >= 10.0, `Water tank y=${tank.y} must be >= 10.0 m`);

  // Skylight enlarged to 2.00 x 2.20 = 4.40 m2
  approxEqual(SKYLIGHT.widthX * SKYLIGHT.depthZ, 4.4);
  approxEqual(SKYLIGHT.areaM2, 4.4);
  assert.equal(PHU_LY_LATITUDE, 20.5);
  assert.equal(ELEVATIONS.tumRoof.y, 10.0);
  assert.equal(ELEVATIONS.skylightGlass.y, 10.35);
  assert.ok(HOUSE_SPEC.structuralReserve.reserveCapacity.includes('3 tầng'));
  assert.ok(AREA_SUMMARY.length > 0 && CONFLICT_RESOLUTIONS.length >= 6 && MATERIAL_PALETTE.length > 0);
});

test('6. All furniture items have positive dims, valid rooms, lot bounds (0.20..4.30 x 0..16.0), and zero wall overlap', () => {
  assert.ok(FURNITURE_ITEMS.length >= 30);
  const seenIds = new Set();

  for (const item of FURNITURE_ITEMS) {
    assert.ok(!seenIds.has(item.id), `Duplicate furniture id: ${item.id}`);
    seenIds.add(item.id);

    assert.ok(item.w > 0 && item.d > 0 && item.h > 0, `Non-positive dims on ${item.id}`);
    assert.ok(item.x >= 0 && item.x + item.w <= 4.5, `X out of lot bounds on ${item.id}`);
    assert.ok(item.z >= 0 && item.z + item.d <= 16.0, `Z out of lot bounds on ${item.id}`);
    assert.ok(
      item.x >= 0.2 && item.x + item.w <= 4.3,
      `Furniture ${item.id} overlaps exterior West/East wall (0.20..4.30)`,
    );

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
