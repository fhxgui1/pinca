import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const UP = new THREE.Vector3(0, 1, 0);

function finish(color, metalness, roughness) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

function place(group, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

function box(group, material, size, position, radius = 0.018) {
  const [width, height, depth] = size;
  const bevel = Math.min(radius, ...size.map(dimension => dimension / 4));
  return place(group, new RoundedBoxGeometry(width, height, depth, 2, bevel), material, ...position);
}

function beam(group, material, start, end, width, depth) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const direction = to.clone().sub(from);
  const member = box(group, material, [width, direction.length(), depth], from.lerp(to, 0.5).toArray());
  member.quaternion.setFromUnitVectors(UP, direction.normalize());
  return member;
}

function cylinder(group, material, radius, length, position, axis = 'y', segments = 24) {
  const mesh = place(group, new THREE.CylinderGeometry(radius, radius, length, segments), material, ...position);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function rectangularPath(path, width, depth, radius) {
  const x = width / 2;
  const z = depth / 2;
  path.moveTo(-x + radius, -z);
  path.lineTo(x - radius, -z);
  path.quadraticCurveTo(x, -z, x, -z + radius);
  path.lineTo(x, z - radius);
  path.quadraticCurveTo(x, z, x - radius, z);
  path.lineTo(-x + radius, z);
  path.quadraticCurveTo(-x, z, -x, z - radius);
  path.lineTo(-x, -z + radius);
  path.quadraticCurveTo(-x, -z, -x + radius, -z);
  path.closePath();
  return path;
}

function track(group, material, width, depth, radius, thickness, height, elevation) {
  const outline = rectangularPath(new THREE.Shape(), width, depth, radius);
  outline.holes.push(rectangularPath(new THREE.Path(), width - 2 * thickness, depth - 2 * thickness, radius - thickness));
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: height,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.008,
    bevelSegments: 2,
    curveSegments: 12,
  });
  place(group, geometry, material, 0, elevation, 0).rotation.x = -Math.PI / 2;
}

function addFrame(group, { yellow, steel, hardware, pad, rail, blue }) {
  for (const side of [-1, 1]) {
    const x = side * 1.88;
    box(group, yellow, [0.21, 0.20, 2.17], [x, 2.39, 0]);
    box(group, hardware, [0.15, 0.14, 2.23], [x, 0.37, 0]);
    box(group, pad, [0.17, 0.16, 2.1], [x - side * 0.14, 0.37, 0]);

    for (const z of [-0.98, 0.98]) {
      beam(group, yellow, [x, 0.42, z], [x, 2.43, z], 0.17, 0.19);
      box(group, hardware, [0.035, 1.13, 0.13], [x - side * 0.088, 1.07, z]);
      box(group, steel, [0.12, 0.16, 0.15], [side * 1.765, 2.19, z]);
      cylinder(group, steel, 0.071, 0.042, [x + side * 0.09, 0.46, z], 'x', 12);
    }
  }

  track(group, rail, 3.42, 2.58, 0.37, 0.145, 0.077, 2.1);
  track(group, blue, 3.38, 2.54, 0.36, 0.096, 0.097, 2.173);
  track(group, rail, 3.44, 2.6, 0.38, 0.133, 0.035, 2.268);

  for (const z of [-0.84, 0.84]) {
    beam(group, yellow, [-1.87, 2.48, z - 0.078], [1.43, 3.22, z - 0.078], 0.20, 0.13);
    beam(group, yellow, [1.87, 2.48, z + 0.078], [-1.43, 3.22, z + 0.078], 0.20, 0.13);
    beam(group, steel, [-1.43, 3.22, z], [0, 3.58, z], 0.121, 0.105);
    beam(group, steel, [1.43, 3.22, z], [0, 3.58, z], 0.121, 0.105);

    for (const [x, y] of [[-1.43, 3.22], [1.43, 3.22], [0, 2.90], [0, 3.58]]) {
      cylinder(group, yellow, 0.152, 0.34, [x, y, z], 'z');
      cylinder(group, hardware, 0.085, 0.365, [x, y, z], 'z');
      cylinder(group, steel, 0.052, 0.393, [x, y, z], 'z', 6);
    }
  }

  box(group, yellow, [0.26, 0.17, 1.79], [0, 3.58, 0]);
  box(group, hardware, [0.35, 0.13, 0.34], [0, 3.69, 0]);
  place(group, new THREE.TorusGeometry(0.16, 0.047, 10, 32), steel, 0, 3.86, 0).scale.y = 1.18;
}

function instancedBoxes(group, size, material, positions, colors) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(...size), material, positions.length);
  const matrix = new THREE.Matrix4();
  positions.forEach(([x, y, z], index) => {
    mesh.setMatrixAt(index, matrix.makeTranslation(x, y, z));
    if (colors) mesh.setColorAt(index, colors[index]);
  });
  group.add(mesh);
}

function addLoad(group, { wood, woodDark, clay, recess }) {
  for (const x of [-1.02, 0, 1.02]) {
    box(group, woodDark, [0.15, 0.15, 2.02], [x, 0.10, 0]);
  }
  for (const z of [-0.86, -0.43, 0, 0.43, 0.86]) {
    box(group, wood, [2.55, 0.073, 0.373], [0, 0.212, z]);
  }

  const brickSize = [0.41, 0.296, 0.386];
  const pitch = [0.421, 0.307, 0.397];
  const brickPositions = [];
  const brickColors = [];
  const frontHoles = [];
  const rearHoles = [];
  const topHoles = [];
  const shades = [0xa54933, 0xbb603e, 0xcc7450, 0xbe583d, 0xac5138].map(color => new THREE.Color(color));
  for (let layer = 0; layer < 5; layer += 1) {
    for (let row = 0; row < 5; row += 1) {
      for (let column = 0; column < 6; column += 1) {
        const x = (column - 2.5) * pitch[0];
        const y = 0.401 + layer * pitch[1];
        const z = (row - 2) * pitch[2];
        brickPositions.push([x, y, z]);
        brickColors.push(shades[(column * 7 + row * 13 + layer * 17) % shades.length]);
        for (const offset of [-0.125, 0, 0.125]) {
          if (row === 4) frontHoles.push([x + offset, y + 0.005, z + brickSize[2] / 2 + 0.001]);
          if (row === 0) rearHoles.push([x + offset, y + 0.005, z - brickSize[2] / 2 - 0.001]);
          if (layer === 4) topHoles.push([x + offset, y + brickSize[1] / 2 + 0.001, z]);
        }
      }
    }
  }

  instancedBoxes(group, brickSize, clay, brickPositions, brickColors);
  instancedBoxes(group, [0.087, 0.105, 0.003], recess, frontHoles.concat(rearHoles));
  instancedBoxes(group, [0.089, 0.003, 0.235], recess, topHoles);
}

function filmBand(group, material, width, depth, bottom, height, tilt) {
  const corners = [[-width / 2, depth / 2], [width / 2, depth / 2], [width / 2, -depth / 2], [-width / 2, -depth / 2]];
  const positions = [];
  const indices = [];

  for (let side = 0; side < corners.length; side += 1) {
    const [x, z] = corners[side];
    const [nextX, nextZ] = corners[(side + 1) % corners.length];
    const startY = bottom + (x / width) * tilt;
    const endY = bottom + (nextX / width) * tilt;
    positions.push(x, startY, z, nextX, endY, nextZ, nextX, endY + height, nextZ, x, startY + height, z);
    const vertex = side * 4;
    indices.push(vertex, vertex + 1, vertex + 2, vertex, vertex + 2, vertex + 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  place(group, geometry, material, 0, 0, 0);
}

function addTrolley(group, { blue, steel, hardware, spool, film, glint }) {
  const x = 0.91;
  const z = 1.37;
  box(group, blue, [0.45, 0.238, 0.238], [x, 2.2, z]);
  box(group, steel, [0.345, 0.092, 0.175], [x, 2.35, z]);
  cylinder(group, hardware, 0.114, 0.24, [x, 2.17, z + 0.175], 'z');
  cylinder(group, steel, 0.086, 0.028, [x, 2.17, z + 0.303], 'z');
  cylinder(group, hardware, 0.045, 0.035, [x, 2.17, z + 0.318], 'z', 8);

  for (const offset of [-0.169, 0.169]) {
    cylinder(group, steel, 0.063, 0.045, [x + offset, 2.23, z + 0.132], 'z', 12);
    cylinder(group, hardware, 0.04, 0.05, [x + offset, 2.08, z + 0.125], 'z', 10);
  }

  box(group, steel, [0.074, 0.83, 0.107], [x - 0.193, 1.66, z]);
  box(group, hardware, [0.38, 0.076, 0.15], [x, 1.27, z]);
  cylinder(group, steel, 0.055, 0.845, [x, 1.68, z + 0.06]);
  cylinder(group, hardware, 0.15, 0.065, [x, 1.985, z + 0.06]);
  cylinder(group, hardware, 0.15, 0.058, [x, 1.35, z + 0.06]);
  cylinder(group, spool, 0.146, 0.602, [x, 1.667, z + 0.06], 'y', 40);

  filmBand(group, film, 2.56, 2.018, 0.52, 0.93, 0.14);
  filmBand(group, film, 2.573, 2.027, 0.7, 0.48, -0.27);
  for (const [index, y] of [0.53, 0.57, 0.68, 0.86, 0.91, 1.08, 1.21, 1.32, 1.37].entries()) {
    filmBand(group, glint, 2.59 + index * 0.001, 2.042 + index * 0.001, y, 0.013, index % 2 === 0 ? 0.17 : -0.21);
  }
}

export function makeClampModel() {
  const model = new THREE.Group();
  model.name = 'Pinça pantográfica com envolvedora';
  const materials = {
    yellow: finish(0xf2b52a, 0.38, 0.35),
    steel: finish(0xb8c6ce, 0.76, 0.28),
    hardware: finish(0x293544, 0.56, 0.46),
    pad: finish(0x141b23, 0.07, 0.9),
    rail: finish(0x397fc0, 0.56, 0.29),
    blue: finish(0x164f9b, 0.45, 0.32),
    wood: finish(0xa77340, 0.04, 0.86),
    woodDark: finish(0x735030, 0.02, 0.93),
    clay: finish(0xffffff, 0, 0.93),
    recess: finish(0x583022, 0, 1),
    spool: finish(0xe0edf2, 0.15, 0.27),
    film: new THREE.MeshPhysicalMaterial({ color: 0xcfe7ed, transparent: true, opacity: 0.14, depthWrite: false, roughness: 0.22, clearcoat: 1 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xe6f0f6, transparent: true, opacity: 0.24, depthWrite: false }),
  };

  addFrame(model, materials);
  addLoad(model, materials);
  addTrolley(model, materials);
  return model;
}
