/* -------------------------------------------------------------------
   Little Blocks — Scene, Camera, Lighting, Platform & OrbitControls
   ------------------------------------------------------------------- */

import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

export const PLATFORM_SIZE = 10;

export function createSceneContext(stage, canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#FAF9FF');

  const initialWidth = stage.clientWidth || window.innerWidth;
  const initialHeight = stage.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(45, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(6, 5.5, 7);

  // OrbitControls for mouse & touch rotation and zoom
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.4, 0);
  controls.enableDamping = !prefersReducedMotion;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 22;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.update();

  // Lighting
  const ambientLight = new THREE.HemisphereLight('#FFFFFF', '#E8E5F5', 1.15);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.35);
  keyLight.position.set(6, 10, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  scene.add(keyLight);

  // Building Platform & Visible 1x1 Grid
  const platformGroup = new THREE.Group();
  const platformThickness = 0.3;
  const platformGeometry = new THREE.BoxGeometry(PLATFORM_SIZE, platformThickness, PLATFORM_SIZE);
  const platformMaterial = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.85,
    metalness: 0.05,
  });

  const platformMesh = new THREE.Mesh(platformGeometry, platformMaterial);
  platformMesh.position.y = -platformThickness / 2;
  platformMesh.receiveShadow = true;
  platformGroup.add(platformMesh);

  const gridHelper = new THREE.GridHelper(PLATFORM_SIZE, PLATFORM_SIZE, '#C7D2FE', '#E8E5F5');
  gridHelper.position.y = 0.002;
  platformGroup.add(gridHelper);

  scene.add(platformGroup);

  return {
    renderer,
    scene,
    camera,
    controls,
    platformMesh,
  };
}
