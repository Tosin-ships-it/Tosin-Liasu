/* -------------------------------------------------------------------
   Little Blocks — Multi-Shape Registry, 3D Occupancy, Rotation & Undo/Redo
   ------------------------------------------------------------------- */

import * as THREE from '../vendor/three.module.min.js';
import { PLATFORM_SIZE } from './scene.js';

const HALF_PLATFORM = PLATFORM_SIZE / 2; // 5
const MIN_GRID = -HALF_PLATFORM;         // -5
const MAX_GRID = HALF_PLATFORM;          //  5

export const BLOCK_SHAPES = [
  { id: 'cube', label: 'Cube', w: 1, h: 1, d: 1 },
  { id: 'wall', label: 'Wall', w: 2, h: 2, d: 1 },
  { id: 'pillar', label: 'Pillar', w: 1, h: 2, d: 1 },
  { id: 'beam', label: 'Beam', w: 3, h: 1, d: 1 },
  { id: 'prism', label: 'Prism', w: 1, h: 1, d: 1 },
  { id: 'pyramid', label: 'Pyramid', w: 1, h: 1, d: 1 },
  { id: 'cylinder', label: 'Cylinder', w: 1, h: 1, d: 1 },
  { id: 'sphere', label: 'Sphere', w: 1, h: 1, d: 1 },
  { id: 'stairs', label: 'Stairs', w: 1, h: 1, d: 1 },
  { id: 'door', label: 'Door', w: 1, h: 1, d: 1 },
  { id: 'window', label: 'Window', w: 1, h: 1, d: 1 },
  { id: 'arch', label: 'Arch', w: 1, h: 1, d: 1 },
  { id: 'wedge', label: 'Wedge', w: 1, h: 1, d: 1 },
];

function getPrismHeight(size) {
  return Math.ceil(size / 2);
}

function createShapeGeometry(shape, variantSize = 1) {
  switch (shape.id) {
    case 'prism': {
      const halfW = variantSize / 2;
      const h = getPrismHeight(variantSize);
      const halfH = h / 2;
      const tri = new THREE.Shape();
      tri.moveTo(-halfW, -halfH);
      tri.lineTo(halfW, -halfH);
      tri.lineTo(0, halfH);
      tri.closePath();
      const geom = new THREE.ExtrudeGeometry(tri, {
        depth: variantSize,
        bevelEnabled: false,
      });
      geom.center();
      return { geometry: geom, edgeThreshold: 15, showEdges: true };
    }
    case 'pyramid': {
      const geom = new THREE.ConeGeometry(Math.SQRT1_2 * variantSize, variantSize, 4);
      geom.rotateY(Math.PI / 4);
      return { geometry: geom, edgeThreshold: 15, showEdges: true };
    }
    case 'cylinder': {
      const geom = new THREE.CylinderGeometry(0.46, 0.46, 1, 24);
      return { geometry: geom, edgeThreshold: 25, showEdges: true };
    }
    case 'sphere': {
      const geom = new THREE.SphereGeometry(0.48, 24, 18);
      return { geometry: geom, edgeThreshold: 90, showEdges: false };
    }
    case 'stairs': {
      const steps = variantSize * 2;
      const stepSize = variantSize / steps;
      const profile = new THREE.Shape();
      profile.moveTo(0, 0);
      profile.lineTo(variantSize, 0);
      profile.lineTo(variantSize, variantSize);
      for (let i = steps - 1; i >= 0; i--) {
        profile.lineTo(i * stepSize, (i + 1) * stepSize);
        profile.lineTo(i * stepSize, i * stepSize);
      }
      profile.closePath();
      const geom = new THREE.ExtrudeGeometry(profile, {
        depth: 1,
        bevelEnabled: false,
      });
      geom.center();
      geom.rotateY(Math.PI / 2);
      return { geometry: geom, edgeThreshold: 15, showEdges: true };
    }
    case 'door': {
      const spec = DOOR_SIZES.find((d) => d.size === variantSize) || DOOR_SIZES[0];
      const geom = new THREE.BoxGeometry(spec.w, spec.h, 0.26);
      return { geometry: geom, edgeThreshold: 1, showEdges: true };
    }
    case 'window': {
      const spec = WINDOW_SIZES.find((w) => w.size === variantSize) || WINDOW_SIZES[0];
      const hw = spec.w / 2;
      const hh = spec.h / 2;
      const frame = 0.16;

      const outer = new THREE.Shape();
      outer.moveTo(-hw, -hh);
      outer.lineTo(hw, -hh);
      outer.lineTo(hw, hh);
      outer.lineTo(-hw, hh);
      outer.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-hw + frame, -hh + frame);
      hole.lineTo(hw - frame, -hh + frame);
      hole.lineTo(hw - frame, hh - frame);
      hole.lineTo(-hw + frame, hh - frame);
      hole.closePath();
      outer.holes.push(hole);

      const geom = new THREE.ExtrudeGeometry(outer, {
        depth: 0.26,
        bevelEnabled: false,
      });
      geom.center();

      const paneGeom = new THREE.BoxGeometry(spec.w - frame * 2, spec.h - frame * 2, 0.06);
      return { geometry: geom, paneGeometry: paneGeom, edgeThreshold: 15, showEdges: true };
    }
    case 'arch': {
      const w = variantSize;
      const h = variantSize;
      const halfW = w / 2;
      const halfH = h / 2;
      const innerR = halfW * 0.54;
      const springY = 0;

      const archShape = new THREE.Shape();
      archShape.moveTo(-halfW, -halfH);
      archShape.lineTo(-innerR, -halfH);
      archShape.lineTo(-innerR, springY);
      archShape.absarc(0, springY, innerR, Math.PI, 0, true);
      archShape.lineTo(innerR, -halfH);
      archShape.lineTo(halfW, -halfH);
      archShape.lineTo(halfW, springY);
      archShape.absarc(0, springY, halfW, 0, Math.PI, false);
      archShape.closePath();

      const geom = new THREE.ExtrudeGeometry(archShape, {
        depth: 1,
        bevelEnabled: false,
        curveSegments: 20,
      });
      geom.center();
      return { geometry: geom, edgeThreshold: 22, showEdges: true };
    }
    case 'wedge': {
      const profile = new THREE.Shape();
      profile.moveTo(0, 0);
      profile.lineTo(variantSize, 0);
      profile.lineTo(variantSize, variantSize);
      profile.closePath();

      const geom = new THREE.ExtrudeGeometry(profile, {
        depth: 1,
        bevelEnabled: false,
      });
      geom.center();
      geom.rotateY(Math.PI / 2);
      return { geometry: geom, edgeThreshold: 15, showEdges: true };
    }
    default: {
      const geom = new THREE.BoxGeometry(shape.w, shape.h, shape.d);
      return { geometry: geom, edgeThreshold: 1, showEdges: true };
    }
  }
}

const PRISM_LABELS = ['S', 'M', 'L', 'XL'];

export const PRISM_LENGTHS = Array.from({ length: PLATFORM_SIZE }, (_, idx) => {
  const length = idx + 1;
  return {
    id: PRISM_LABELS[idx]?.toLowerCase() || `size-${length}`,
    label: PRISM_LABELS[idx] || `${length}×${length}`,
    length,
    title: `${length}×${length}`,
  };
});

export const PYRAMID_SIZES = [
  { id: 'small', label: 'S', size: 1, title: 'Small (1×1)' },
  { id: 'medium', label: 'M', size: 2, title: 'Medium (2×2)' },
  { id: 'large', label: 'L', size: 3, title: 'Large (3×3)' },
  { id: 'xl', label: 'XL', size: 4, title: 'Extra Large (4×4)' },
];

export const STAIR_SIZES = [
  { id: 'short', label: 'S', size: 1, title: 'Short (1×1×1)' },
  { id: 'medium', label: 'M', size: 2, title: 'Medium (1×2×2)' },
  { id: 'long', label: 'L', size: 3, title: 'Long (1×3×3)' },
];

export const DOOR_SIZES = [
  { id: 'small', label: 'S', size: 1, w: 1, h: 1, title: 'Small (1×1)' },
  { id: 'medium', label: 'M', size: 2, w: 1, h: 2, title: 'Medium (1×2)' },
  { id: 'large', label: 'L', size: 3, w: 2, h: 2, title: 'Large (2×2)' },
];

export const WINDOW_SIZES = [
  { id: 'small', label: 'S', size: 1, w: 1, h: 1, title: 'Small (1×1)' },
  { id: 'medium', label: 'M', size: 2, w: 2, h: 1, title: 'Medium (2×1)' },
  { id: 'large', label: 'L', size: 3, w: 2, h: 2, title: 'Large (2×2)' },
];

export const ARCH_SIZES = [
  { id: 'small', label: 'S', size: 1, title: 'Small (1×1×1)' },
  { id: 'medium', label: 'M', size: 2, title: 'Medium (2×2×1)' },
  { id: 'large', label: 'L', size: 3, title: 'Large (3×3×1)' },
];

export const WEDGE_SIZES = [
  { id: 'small', label: 'S', size: 1, title: 'Small (1×1×1)' },
  { id: 'medium', label: 'M', size: 2, title: 'Medium (1×2×2)' },
  { id: 'large', label: 'L', size: 3, title: 'Large (1×3×3)' },
];

export const BLOCK_PALETTE = [
  { id: 'indigo', label: 'Indigo', color: '#4F46E5', edgeColor: '#4338CA' },
  { id: 'coral', label: 'Coral', color: '#F43F5E', edgeColor: '#E11D48' },
  { id: 'amber', label: 'Amber', color: '#F59E0B', edgeColor: '#D97706' },
  { id: 'emerald', label: 'Emerald', color: '#10B981', edgeColor: '#059669' },
  { id: 'sky', label: 'Sky', color: '#0EA5E9', edgeColor: '#0284C7' },
];

export function createBlockManager(scene, platformMesh) {
  const windowPaneMaterial = new THREE.MeshStandardMaterial({
    color: '#E0F2FE',
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });

  // Shared geometries per shape (and per size/length variant)
  const shapeGeometries = new Map();
  function geometryKey(shapeId, variant = 1) {
    if (
      shapeId === 'prism' ||
      shapeId === 'pyramid' ||
      shapeId === 'stairs' ||
      shapeId === 'door' ||
      shapeId === 'window' ||
      shapeId === 'arch' ||
      shapeId === 'wedge'
    ) {
      return `${shapeId}:${variant}`;
    }
    return shapeId;
  }

  BLOCK_SHAPES.forEach((shape) => {
    if (shape.id === 'prism') {
      PRISM_LENGTHS.forEach(({ length }) => {
        const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape, length);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, length), { shape, length, geometry, edgeGeometry });
      });
    } else if (shape.id === 'pyramid') {
      PYRAMID_SIZES.forEach(({ size }) => {
        const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape, size);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, size), { shape, length: size, geometry, edgeGeometry });
      });
    } else if (shape.id === 'stairs') {
      STAIR_SIZES.forEach(({ size }) => {
        const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape, size);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, size), { shape, length: size, geometry, edgeGeometry });
      });
    } else if (shape.id === 'door') {
      DOOR_SIZES.forEach(({ size }) => {
        const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape, size);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, size), { shape, length: size, geometry, edgeGeometry });
      });
    } else if (shape.id === 'window') {
      WINDOW_SIZES.forEach(({ size }) => {
        const { geometry, paneGeometry, edgeThreshold, showEdges } = createShapeGeometry(shape, size);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, size), { shape, length: size, geometry, paneGeometry, edgeGeometry });
      });
    } else if (shape.id === 'arch') {
      ARCH_SIZES.forEach(({ size }) => {
        const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape, size);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, size), { shape, length: size, geometry, edgeGeometry });
      });
    } else if (shape.id === 'wedge') {
      WEDGE_SIZES.forEach(({ size }) => {
        const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape, size);
        const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
        shapeGeometries.set(geometryKey(shape.id, size), { shape, length: size, geometry, edgeGeometry });
      });
    } else {
      const { geometry, edgeThreshold, showEdges } = createShapeGeometry(shape);
      const edgeGeometry = showEdges ? new THREE.EdgesGeometry(geometry, edgeThreshold) : null;
      shapeGeometries.set(geometryKey(shape.id), { shape, length: shape.d, geometry, edgeGeometry });
    }
  });

  // Shared materials per palette colour
  const paletteMaterials = new Map();
  BLOCK_PALETTE.forEach((entry) => {
    paletteMaterials.set(entry.id, {
      entry,
      blockMaterial: new THREE.MeshStandardMaterial({
        color: entry.color,
        roughness: 0.45,
        metalness: 0.08,
      }),
      edgeMaterial: new THREE.LineBasicMaterial({ color: entry.edgeColor }),
    });
  });

  const removeHoverMaterial = new THREE.MeshStandardMaterial({
    color: '#EF4444',
    roughness: 0.45,
    metalness: 0.08,
  });
  const removeEdgeMaterial = new THREE.LineBasicMaterial({ color: '#B91C1C' });

  const ghostMaterial = new THREE.MeshStandardMaterial({
    color: BLOCK_PALETTE[0].color,
    roughness: 0.5,
    metalness: 0.05,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const ghostEdgeMaterial = new THREE.LineBasicMaterial({
    color: BLOCK_PALETTE[0].edgeColor,
    transparent: true,
    opacity: 0.75,
  });

  // Ghost preview meshes (one per shape/length variant)
  const ghostMeshes = new Map();
  shapeGeometries.forEach(({ geometry, edgeGeometry }, gKey) => {
    const mesh = new THREE.Mesh(geometry, ghostMaterial);
    if (edgeGeometry) {
      mesh.add(new THREE.LineSegments(edgeGeometry, ghostEdgeMaterial));
    }
    mesh.visible = false;
    scene.add(mesh);
    ghostMeshes.set(gKey, mesh);
  });

  let activeColorId = BLOCK_PALETTE[0].id;
  let activeShapeId = BLOCK_SHAPES[0].id;
  let activePrismLength = 1;
  let activePyramidSize = 1;
  let activeStairSize = 1;
  let activeDoorSize = 1;
  let activeWindowSize = 1;
  let activeArchSize = 1;
  let activeWedgeSize = 1;
  let activeRotation = 0; // 0..3 in 90-degree horizontal increments

  // 3D grid cell occupancy keyed by "gx,gy,gz" -> blockRecord
  const occupied = new Map();
  const placedMeshes = [];
  const undoStack = [];
  const redoStack = [];
  const raycaster = new THREE.Raycaster();
  let hoveredRemoveMesh = null;

  function keyFor(gx, gy, gz) {
    return `${gx},${gy},${gz}`;
  }

  function getActiveVariant(shapeId) {
    if (shapeId === 'prism') return activePrismLength;
    if (shapeId === 'pyramid') return activePyramidSize;
    if (shapeId === 'stairs') return activeStairSize;
    if (shapeId === 'door') return activeDoorSize;
    if (shapeId === 'window') return activeWindowSize;
    if (shapeId === 'arch') return activeArchSize;
    if (shapeId === 'wedge') return activeWedgeSize;
    return 1;
  }

  function getEffectiveSize(shapeId, rotation, variant = getActiveVariant(shapeId)) {
    const key = geometryKey(shapeId, variant);
    const entry = shapeGeometries.get(key) || shapeGeometries.get('cube');
    let baseW = entry.shape.w;
    let baseH = entry.shape.h;
    let baseD = entry.shape.d;

    if (shapeId === 'prism') {
      baseW = variant;
      baseH = getPrismHeight(variant);
      baseD = variant;
    } else if (shapeId === 'pyramid') {
      baseW = variant;
      baseH = variant;
      baseD = variant;
    } else if (shapeId === 'stairs' || shapeId === 'wedge') {
      baseW = 1;
      baseH = variant;
      baseD = variant;
    } else if (shapeId === 'arch') {
      baseW = variant;
      baseH = variant;
      baseD = 1;
    } else if (shapeId === 'door') {
      const spec = DOOR_SIZES.find((d) => d.size === variant) || DOOR_SIZES[0];
      baseW = spec.w;
      baseH = spec.h;
      baseD = 1;
    } else if (shapeId === 'window') {
      const spec = WINDOW_SIZES.find((w) => w.size === variant) || WINDOW_SIZES[0];
      baseW = spec.w;
      baseH = spec.h;
      baseD = 1;
    }

    const rotated = rotation % 2 === 1;
    return {
      w: rotated ? baseD : baseW,
      h: baseH,
      d: rotated ? baseW : baseD,
    };
  }

  function isWithinBounds(gx, gy, gz, effW, effD) {
    return (
      gy >= 0 &&
      gx >= MIN_GRID &&
      gx + effW <= MAX_GRID &&
      gz >= MIN_GRID &&
      gz + effD <= MAX_GRID
    );
  }

  function isCellOpenInArch(shapeId, rotation, dx, dy, dz, effW, effD) {
    if (shapeId !== 'arch') return false;
    const rotated = rotation % 2 === 1;
    const span = rotated ? effD : effW;
    if (span < 3) return false;
    // Leave middle bottom cells (dx/dz === 1, dy < 2) open inside a 3x3 arch
    return (rotated ? dz === 1 : dx === 1) && dy < 2;
  }

  function hasOverlap(gx, gy, gz, effW, effH, effD, shapeId = activeShapeId, rotation = activeRotation) {
    for (let dx = 0; dx < effW; dx++) {
      for (let dy = 0; dy < effH; dy++) {
        for (let dz = 0; dz < effD; dz++) {
          if (isCellOpenInArch(shapeId, rotation, dx, dy, dz, effW, effD)) continue;
          if (occupied.has(keyFor(gx + dx, gy + dy, gz + dz))) return true;
        }
      }
    }
    return false;
  }

  function countSupport(gx, gy, gz, effW, effD) {
    if (gy === 0) return effW * effD;
    let count = 0;
    for (let x = gx; x < gx + effW; x++) {
      for (let z = gz; z < gz + effD; z++) {
        if (occupied.has(keyFor(x, gy - 1, z))) count++;
      }
    }
    return count;
  }

  function hasSupport(gx, gy, gz, effW, effD) {
    return countSupport(gx, gy, gz, effW, effD) > 0;
  }

  function setSelectedColor(colorId) {
    const paletteItem = paletteMaterials.get(colorId);
    if (!paletteItem) return false;
    activeColorId = colorId;
    ghostMaterial.color.set(paletteItem.entry.color);
    ghostEdgeMaterial.color.set(paletteItem.entry.edgeColor);
    return true;
  }

  function setSelectedShape(shapeId) {
    if (!BLOCK_SHAPES.some((s) => s.id === shapeId)) return false;
    hideGhost();
    activeShapeId = shapeId;
    return true;
  }

  function setPrismLength(length) {
    if (!PRISM_LENGTHS.some((p) => p.length === length)) return false;
    hideGhost();
    activePrismLength = length;
    return true;
  }

  function setPyramidSize(size) {
    if (!PYRAMID_SIZES.some((p) => p.size === size)) return false;
    hideGhost();
    activePyramidSize = size;
    return true;
  }

  function setStairSize(size) {
    if (!STAIR_SIZES.some((s) => s.size === size)) return false;
    hideGhost();
    activeStairSize = size;
    return true;
  }

  function setDoorSize(size) {
    if (!DOOR_SIZES.some((d) => d.size === size)) return false;
    hideGhost();
    activeDoorSize = size;
    return true;
  }

  function setWindowSize(size) {
    if (!WINDOW_SIZES.some((w) => w.size === size)) return false;
    hideGhost();
    activeWindowSize = size;
    return true;
  }

  function setArchSize(size) {
    if (!ARCH_SIZES.some((a) => a.size === size)) return false;
    hideGhost();
    activeArchSize = size;
    return true;
  }

  function setWedgeSize(size) {
    if (!WEDGE_SIZES.some((w) => w.size === size)) return false;
    hideGhost();
    activeWedgeSize = size;
    return true;
  }

  function rotateSelection() {
    activeRotation = (activeRotation + 1) % 4;
    return activeRotation;
  }

  function placeBlock(gx, gy, gz, options = {}) {
    const {
      shapeId = activeShapeId,
      colorId = activeColorId,
      rotation = activeRotation,
      length = getActiveVariant(shapeId),
      recordHistory = true,
    } = options;

    const geomEntry = shapeGeometries.get(geometryKey(shapeId, length));
    if (!geomEntry) return null;

    const { w: effW, h: effH, d: effD } = getEffectiveSize(shapeId, rotation, length);
    if (!isWithinBounds(gx, gy, gz, effW, effD)) return null;
    if (hasOverlap(gx, gy, gz, effW, effH, effD, shapeId, rotation)) return null;
    if (!hasSupport(gx, gy, gz, effW, effD)) return null;

    const paletteItem = paletteMaterials.get(colorId) || paletteMaterials.get(BLOCK_PALETTE[0].id);
    const mesh = new THREE.Mesh(geomEntry.geometry, paletteItem.blockMaterial);
    mesh.position.set(gx + effW / 2, gy + effH / 2, gz + effD / 2);
    mesh.rotation.y = (rotation % 4) * (Math.PI / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const edges = geomEntry.edgeGeometry
      ? new THREE.LineSegments(geomEntry.edgeGeometry, paletteItem.edgeMaterial)
      : null;
    if (edges) {
      mesh.add(edges);
    }

    if (geomEntry.paneGeometry) {
      const paneMesh = new THREE.Mesh(geomEntry.paneGeometry, windowPaneMaterial);
      mesh.add(paneMesh);
    }

    const record = {
      mesh,
      gx,
      gy,
      gz,
      effW,
      effH,
      effD,
      shapeId: geomEntry.shape.id,
      colorId: paletteItem.entry.id,
      rotation: rotation % 4,
      length: geomEntry.length,
    };

    mesh.userData.edges = edges;
    mesh.userData.record = record;
    mesh.userData.baseMaterial = paletteItem.blockMaterial;
    mesh.userData.baseEdgeMaterial = paletteItem.edgeMaterial;

    scene.add(mesh);
    placedMeshes.push(mesh);

    for (let dx = 0; dx < effW; dx++) {
      for (let dy = 0; dy < effH; dy++) {
        for (let dz = 0; dz < effD; dz++) {
          if (isCellOpenInArch(record.shapeId, record.rotation, dx, dy, dz, effW, effD)) continue;
          occupied.set(keyFor(gx + dx, gy + dy, gz + dz), record);
        }
      }
    }

    if (recordHistory) {
      undoStack.push({
        type: 'place',
        gx,
        gy,
        gz,
        shapeId: record.shapeId,
        colorId: record.colorId,
        rotation: record.rotation,
        length: record.length,
      });
      redoStack.length = 0;
    }

    return mesh;
  }

  function hasBlockAbove(record) {
    const topY = record.gy + record.effH;
    for (let x = record.gx; x < record.gx + record.effW; x++) {
      for (let z = record.gz; z < record.gz + record.effD; z++) {
        if (occupied.has(keyFor(x, topY, z))) return true;
      }
    }
    return false;
  }

  function clearRemoveHover() {
    if (!hoveredRemoveMesh) return;
    hoveredRemoveMesh.material = hoveredRemoveMesh.userData.baseMaterial;
    if (hoveredRemoveMesh.userData.edges) {
      hoveredRemoveMesh.userData.edges.material = hoveredRemoveMesh.userData.baseEdgeMaterial;
    }
    hoveredRemoveMesh = null;
  }

  function getBlockAtPointer(ndc, camera) {
    if (!ndc || placedMeshes.length === 0) return null;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(placedMeshes, false);
    return hits.length ? hits[0].object : null;
  }

  function updateRemoveHover(ndc, camera, enabled) {
    clearRemoveHover();
    if (!enabled || !ndc) return null;
    const hitMesh = getBlockAtPointer(ndc, camera);
    if (!hitMesh) return null;

    return highlightRemoveMesh(hitMesh);
  }

  function highlightRemoveMesh(hitMesh) {
    clearRemoveHover();
    if (!hitMesh) return null;
    hitMesh.material = removeHoverMaterial;
    if (hitMesh.userData.edges) {
      hitMesh.userData.edges.material = removeEdgeMaterial;
    }
    hoveredRemoveMesh = hitMesh;
    return hitMesh;
  }

  function getTopBlockInColumn(gx, gz) {
    let topRecord = null;
    for (let gy = 0; gy < 40; gy++) {
      const rec = occupied.get(keyFor(gx, gy, gz));
      if (rec) topRecord = rec;
    }
    return topRecord ? topRecord.mesh : null;
  }

  function getKeyboardPlacement(hx, hz) {
    const length = getActiveVariant(activeShapeId);
    const { w: effW, h: effH, d: effD } = getEffectiveSize(activeShapeId, activeRotation, length);
    const clampedHx = Math.max(MIN_GRID, Math.min(MAX_GRID - 1, hx));
    const clampedHz = Math.max(MIN_GRID, Math.min(MAX_GRID - 1, hz));

    const centeredGx = Math.max(MIN_GRID, Math.min(MAX_GRID - effW, clampedHx - Math.floor(effW / 2)));
    const centeredGz = Math.max(MIN_GRID, Math.min(MAX_GRID - effD, clampedHz - Math.floor(effD / 2)));

    // Find highest occupied cell across the entire footprint so larger shapes can span open gaps
    let gy = 0;
    for (let x = centeredGx; x < centeredGx + effW; x++) {
      for (let z = centeredGz; z < centeredGz + effD; z++) {
        for (let y = 0; y < 40; y++) {
          const rec = occupied.get(keyFor(x, y, z));
          if (rec) {
            gy = Math.max(gy, rec.gy + rec.effH);
          }
        }
      }
    }

    if (!isWithinBounds(centeredGx, gy, centeredGz, effW, effD)) return null;
    if (hasOverlap(centeredGx, gy, centeredGz, effW, effH, effD, activeShapeId, activeRotation)) return null;
    if (!hasSupport(centeredGx, gy, centeredGz, effW, effD)) return null;

    return {
      gx: centeredGx,
      gy,
      gz: centeredGz,
      shapeId: activeShapeId,
      rotation: activeRotation,
      length,
    };
  }

  function removeBlock(mesh, options = {}) {
    const { recordHistory = true } = options;
    if (!mesh || !mesh.userData.record) return { removed: false, reason: 'none' };

    const record = mesh.userData.record;
    if (hasBlockAbove(record)) {
      return { removed: false, reason: 'supported' };
    }

    if (hoveredRemoveMesh === mesh) {
      clearRemoveHover();
    }

    for (let x = record.gx; x < record.gx + record.effW; x++) {
      for (let y = record.gy; y < record.gy + record.effH; y++) {
        for (let z = record.gz; z < record.gz + record.effD; z++) {
          occupied.delete(keyFor(x, y, z));
        }
      }
    }

    const idx = placedMeshes.indexOf(mesh);
    if (idx !== -1) {
      placedMeshes.splice(idx, 1);
    }

    scene.remove(mesh);

    if (recordHistory) {
      undoStack.push({
        type: 'remove',
        gx: record.gx,
        gy: record.gy,
        gz: record.gz,
        shapeId: record.shapeId,
        colorId: record.colorId,
        rotation: record.rotation,
        length: record.length,
      });
      redoStack.length = 0;
    }

    return { removed: true, reason: null };
  }

  function undo() {
    if (undoStack.length === 0) return false;
    const action = undoStack.pop();

    if (action.type === 'place') {
      const record = occupied.get(keyFor(action.gx, action.gy, action.gz));
      if (!record) return false;
      const result = removeBlock(record.mesh, { recordHistory: false });
      if (!result.removed) {
        undoStack.push(action);
        return false;
      }
      redoStack.push(action);
      return true;
    }

    if (action.type === 'clear') {
      action.blocks.forEach((b) => {
        placeBlock(b.gx, b.gy, b.gz, {
          shapeId: b.shapeId,
          colorId: b.colorId,
          rotation: b.rotation,
          length: b.length,
          recordHistory: false,
        });
      });
      redoStack.push(action);
      return true;
    }

    if (action.type === 'remove') {
      const restored = placeBlock(action.gx, action.gy, action.gz, {
        shapeId: action.shapeId,
        colorId: action.colorId,
        rotation: action.rotation,
        length: action.length,
        recordHistory: false,
      });
      if (!restored) return false;
      redoStack.push(action);
      return true;
    }

    return false;
  }

  function redo() {
    if (redoStack.length === 0) return false;
    const action = redoStack.pop();

    if (action.type === 'place') {
      const restored = placeBlock(action.gx, action.gy, action.gz, {
        shapeId: action.shapeId,
        colorId: action.colorId,
        rotation: action.rotation,
        length: action.length,
        recordHistory: false,
      });
      if (!restored) return false;
      undoStack.push(action);
      return true;
    }

    if (action.type === 'remove') {
      const record = occupied.get(keyFor(action.gx, action.gy, action.gz));
      if (!record) return false;
      const result = removeBlock(record.mesh, { recordHistory: false });
      if (!result.removed) {
        redoStack.push(action);
        return false;
      }
      undoStack.push(action);
      return true;
    }

    if (action.type === 'clear') {
      clearAll({ recordHistory: false });
      undoStack.push(action);
      return true;
    }

    return false;
  }

  function clearAll(options = {}) {
    const { recordHistory = true } = options;
    if (placedMeshes.length === 0) return false;

    clearRemoveHover();
    hideGhost();

    const snapshot = placedMeshes.map((mesh) => {
      const r = mesh.userData.record;
      return {
        gx: r.gx,
        gy: r.gy,
        gz: r.gz,
        shapeId: r.shapeId,
        colorId: r.colorId,
        rotation: r.rotation,
        length: r.length,
      };
    });

    placedMeshes.forEach((mesh) => scene.remove(mesh));
    placedMeshes.length = 0;
    occupied.clear();

    if (recordHistory) {
      undoStack.push({ type: 'clear', blocks: snapshot });
      redoStack.length = 0;
    }

    return true;
  }

  /**
   * Computes a valid snapped grid placement { gx, gy, gz, shapeId, rotation }
   * accounting for active shape dimensions and 90-degree horizontal rotation.
   */
  function getTargetPlacement(ndc, camera) {
    raycaster.setFromCamera(ndc, camera);
    const targets = [platformMesh, ...placedMeshes];
    const hits = raycaster.intersectObjects(targets, false);

    if (!hits.length) return null;

    const hit = hits[0];
    const length = getActiveVariant(activeShapeId);
    const { w: effW, h: effH, d: effD } = getEffectiveSize(activeShapeId, activeRotation, length);

    let gy;
    let hx = Math.floor(hit.point.x);
    let hz = Math.floor(hit.point.z);

    if (hit.object === platformMesh) {
      gy = 0;
    } else {
      const hitRecord = hit.object.userData.record;
      if (!hitRecord || !hit.face) return null;

      const minNormalY = activeShapeId === 'prism' ? 0.4 : 0.5;
      if (hit.face.normal.y > minNormalY) {
        gy = hitRecord.gy + hitRecord.effH;
      } else if (
        (activeShapeId === 'stairs' ||
          activeShapeId === 'door' ||
          activeShapeId === 'window' ||
          activeShapeId === 'arch' ||
          activeShapeId === 'wedge') &&
        (Math.abs(hit.face.normal.x) > 0.5 || Math.abs(hit.face.normal.z) > 0.5)
      ) {
        // Place stairs/door/window flush against the side face of an existing block
        gy = hitRecord.gy;
        hx = Math.floor(hit.point.x + hit.face.normal.x * 0.5);
        hz = Math.floor(hit.point.z + hit.face.normal.z * 0.5);
      } else {
        return null;
      }
    }

    // Default centered footprint around hit cell, clamped within platform bounds
    const centeredGx = Math.max(MIN_GRID, Math.min(MAX_GRID - effW, hx - Math.floor(effW / 2)));
    const centeredGz = Math.max(MIN_GRID, Math.min(MAX_GRID - effD, hz - Math.floor(effD / 2)));

    let best = null;
    if (gy === 0) {
      if (isWithinBounds(centeredGx, gy, centeredGz, effW, effD) && !hasOverlap(centeredGx, gy, centeredGz, effW, effH, effD)) {
        best = { gx: centeredGx, gz: centeredGz };
      } else if (activeShapeId === 'prism') {
        // When aiming into an open gap on the platform, elevate the prism onto the supporting blocks' top layer
        let maxTopY = 0;
        for (let x = centeredGx; x < centeredGx + effW; x++) {
          for (let y = 0; y < effH; y++) {
            for (let z = centeredGz; z < centeredGz + effD; z++) {
              const rec = occupied.get(keyFor(x, y, z));
              if (rec) {
                maxTopY = Math.max(maxTopY, rec.gy + rec.effH);
              }
            }
          }
        }
        if (maxTopY > 0) {
          gy = maxTopY;
        }
      }
    }

    if (!best && gy > 0) {
      // Evaluate valid placements covering (hx, hz) so multi-cell shapes can bridge across open gaps
      let bestScore = -Infinity;
      const minGx = Math.max(MIN_GRID, hx - effW + 1);
      const maxGx = Math.min(MAX_GRID - effW, hx);
      const minGz = Math.max(MIN_GRID, hz - effD + 1);
      const maxGz = Math.min(MAX_GRID - effD, hz);

      for (let gx = minGx; gx <= maxGx; gx++) {
        for (let gz = minGz; gz <= maxGz; gz++) {
          if (!isWithinBounds(gx, gy, gz, effW, effD)) continue;
          if (hasOverlap(gx, gy, gz, effW, effH, effD)) continue;
          const supports = countSupport(gx, gy, gz, effW, effD);
          if (supports <= 0) continue;

          const distFromCenter = Math.abs(gx - centeredGx) + Math.abs(gz - centeredGz);
          const score = supports * 100 - distFromCenter;
          if (score > bestScore) {
            bestScore = score;
            best = { gx, gz };
          }
        }
      }
    }

    if (!best) return null;

    return {
      gx: best.gx,
      gy,
      gz: best.gz,
      shapeId: activeShapeId,
      rotation: activeRotation,
      length,
    };
  }

  function hideGhost() {
    ghostMeshes.forEach((mesh) => {
      mesh.visible = false;
    });
  }

  function setGhostPlacement(target) {
    hideGhost();
    if (!target) return;

    const mesh = ghostMeshes.get(geometryKey(target.shapeId, target.length));
    if (!mesh) return;

    const { w: effW, h: effH, d: effD } = getEffectiveSize(target.shapeId, target.rotation, target.length);
    mesh.position.set(target.gx + effW / 2, target.gy + effH / 2, target.gz + effD / 2);
    mesh.rotation.y = (target.rotation % 4) * (Math.PI / 2);
    mesh.visible = true;
  }

  function updateGhost(ndc, camera, enabled) {
    if (!enabled || !ndc) {
      hideGhost();
      return null;
    }
    const target = getTargetPlacement(ndc, camera);
    setGhostPlacement(target);
    return target;
  }

  function getBuildStats() {
    const shapes = new Set();
    const colors = new Set();
    const shapeCounts = {};
    let maxTopY = 0;
    let hasBridge = false;
    let hasLookoutTop = false;

    placedMeshes.forEach((mesh) => {
      const r = mesh.userData.record;
      if (!r) return;
      shapes.add(r.shapeId);
      colors.add(r.colorId);
      shapeCounts[r.shapeId] = (shapeCounts[r.shapeId] || 0) + 1;
      const topY = r.gy + r.effH;
      if (topY > maxTopY) maxTopY = topY;

      if (r.gy >= 2) {
        const isDistinctiveCap =
          r.shapeId === 'prism' ||
          r.shapeId === 'pyramid' ||
          r.shapeId === 'sphere' ||
          r.shapeId === 'cylinder';
        const isPlatform = r.effW * r.effD >= 2;
        if (isDistinctiveCap || isPlatform) {
          hasLookoutTop = true;
        }
      }

      if (r.gy > 0) {
        const supports = countSupport(r.gx, r.gy, r.gz, r.effW, r.effD);
        const totalFootprint = r.effW * r.effD;
        // A bridge spans an open gap (at least 1 empty cell beneath) with >= 2 supported cells
        if (supports >= 2 && supports < totalFootprint) {
          hasBridge = true;
        }
      }
    });

    return {
      blockCount: placedMeshes.length,
      distinctShapes: shapes.size,
      distinctColors: colors.size,
      shapeCounts,
      maxTopY,
      hasBridge,
      hasLookoutTop,
    };
  }

  return {
    placeBlock,
    removeBlock,
    clearAll,
    undo,
    redo,
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    setSelectedColor,
    getSelectedColor: () => activeColorId,
    setSelectedShape,
    getSelectedShape: () => activeShapeId,
    setPrismLength,
    getPrismLength: () => activePrismLength,
    setPyramidSize,
    getPyramidSize: () => activePyramidSize,
    setStairSize,
    getStairSize: () => activeStairSize,
    setDoorSize,
    getDoorSize: () => activeDoorSize,
    setWindowSize,
    getWindowSize: () => activeWindowSize,
    setArchSize,
    getArchSize: () => activeArchSize,
    setWedgeSize,
    getWedgeSize: () => activeWedgeSize,
    rotateSelection,
    getRotation: () => activeRotation,
    getBlockAtPointer,
    updateRemoveHover,
    highlightRemoveMesh,
    getTopBlockInColumn,
    getKeyboardPlacement,
    clearRemoveHover,
    getTargetPlacement,
    setGhostPlacement,
    updateGhost,
    hideGhost,
    getBlockCount: () => placedMeshes.length,
    getOccupiedCount: () => occupied.size,
    getBuildStats,
  };
}
