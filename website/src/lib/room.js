// Loaded on demand by the shared viewer. GLB coordinates are metres, Y up, Z south.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const bearings = {
  overview: [5.6, 3.8, 5.3],
  north: [0, 0, 1],
  south: [0, 0, -1],
  east: [-1, 0, 0],
  west: [1, 0, 0],
  plan: [0, 1, 0.0001],
  ceiling: [4, -6, 6],
};

export function createViewer(canvas, url, survey, onPick, onLoad, onFailure) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.01, 40);
  const controls = new OrbitControls(camera, canvas);
  controls.minZoom = 0.65;
  controls.maxZoom = 20;
  controls.maxPolarAngle = Math.PI / 2;
  controls.zoomToCursor = true;
  const light = new THREE.DirectionalLight(0xfff5e6, 1.8);
  light.target.position.set(1.2, 1.4, .7);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {left:-2.3, right:2.3, top:2.3, bottom:-2.3, near:.1, far:14});
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.set(1536,1536);
  light.shadow.normalBias = .004;
  light.shadow.bias = -.00035;
  light.shadow.radius = 2;
  const fill = new THREE.DirectionalLight(0xfffcf5, 1.05);
  fill.position.set(-4, 3, -5);
  scene.add(light, light.target, fill, new THREE.HemisphereLight(0xffffff, 0xf5e4cf, 1.86));
  const sconce = new THREE.PointLight(0xffe4b8, .052, .96);
  sconce.position.set(survey.vanity_light.centre / 1000, survey.vanity_light.height / 1000 + .105, .15);
  scene.add(sconce);
  const walls = {};
  const items = new Map();
  const outline = new THREE.Box3Helper(new THREE.Box3(), 0x922387);
  outline.visible = false;
  scene.add(outline);
  const width = (survey.width + survey.recess.depth) / 1000;
  const height = survey.height / 1000;
  const depth = survey.depth / 1000;
  let mode = 'overview';
  let disposed = false;
  let selected;
  let model;
  let ceiling;
  let floor;
  let lastVisible;

  function draw() {
    if (!model || disposed) return;
    const dir = camera.position.clone().sub(controls.target).normalize();
    ceiling.visible = mode === 'ceiling';
    floor.visible = !ceiling.visible;
    sconce.visible = mode !== 'plan' && dir.z > .001;
    const facing = {north: dir.z, south: -dir.z, west: dir.x, east: -dir.x};
    for (const [wall, node] of Object.entries(walls)) {
      node.visible = mode === 'plan' || facing[wall] > 0.001;
    }
    // Reuse shadows until a different pair of walls comes into view.
    const visible = mode === 'ceiling' ? mode : Object.keys(walls).filter((wall) => walls[wall].visible).join('/');
    if (visible !== lastVisible) {
      lastVisible = visible;
      const x = Number(walls.west.visible) - Number(walls.east.visible);
      const z = Number(walls.north.visible) - Number(walls.south.visible);
      // An off-axis light keeps the polished counter legible from directly above.
      if (mode === 'plan') light.position.set(5, 8, 3);
      else light.position.set(1.2 + 3*x, ceiling.visible ? -4 : 7, .7 + 3*z);
      renderer.shadowMap.needsUpdate = true;
    }
    outline.visible = !!selected;
    for (let obj = selected; obj; obj = obj.parent) {
      if (!obj.visible) outline.visible = false;
    }
    renderer.render(scene, camera);
  }

  function resize() {
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    const span = mode === 'plan' ? [width + .4, depth + .4] :
      ['overview', 'ceiling'].includes(mode) ? [Math.hypot(width, depth) + .65, Math.hypot(width, depth, height) + .4] :
      [(['east', 'west'].includes(mode) ? depth : width) + .32, height + .32];
    const half = Math.max(span[1], span[0] * h / w) / 2;
    camera.top = half;
    camera.bottom = -half;
    camera.left = -half * w / h;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    draw();
  }

  function view(name, focus) {
    mode = name;
    controls.maxPolarAngle = mode === 'ceiling' ? Math.PI : Math.PI / 2;
    controls.target.set(width / 2, height / 2, depth / 2);
    camera.position.copy(controls.target).addScaledVector(new THREE.Vector3(...bearings[name]).normalize(), 9);
    camera.zoom = 1;
    controls.enableRotate = name === 'overview';
    controls.mouseButtons.LEFT = controls.enableRotate ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN;
    controls.touches.ONE = controls.enableRotate ? THREE.TOUCH.ROTATE : THREE.TOUCH.PAN;
    controls.update();
    resize();
    // Frame the subject in its wall elevation for incoming catalogue links.
    // Keep the surrounding wall visible for context, even for individual coins.
    const subject = items.get(focus);
    if (subject && walls[name]) {
      // Each coin needs its neighbours for orientation in the physical case.
      const frame = subject.parent === items.get('coin-case') ? subject.parent : subject;
      const bounds = new THREE.Box3().setFromObject(frame);
      const size = bounds.getSize(new THREE.Vector3());
      const shift = bounds.getCenter(new THREE.Vector3()).sub(controls.target);
      controls.target.add(shift);
      camera.position.add(shift);
      const across = ['north', 'south'].includes(name) ? size.x : size.z;
      camera.zoom = Math.min(2 * camera.right / Math.max(.52, across * 1.8),
        2 * camera.top / Math.max(.52, size.y * 1.8), controls.maxZoom);
      camera.updateProjectionMatrix();
      controls.update();
      draw();
    }
  }

  function select(slug) {
    selected = items.get(slug);
    if (selected) outline.box.setFromObject(selected).expandByScalar(.006);
    draw();
  }

  const ray = new THREE.Raycaster();
  function hit(event) {
    if (!model) return;
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(
      (event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2,
    ), camera);
    const visible = [];
    model.traverseVisible((obj) => { if (obj.isMesh) visible.push(obj); });
    let obj = ray.intersectObjects(visible, false)[0]?.object;
    while (obj && !obj.userData.slug) obj = obj.parent;
    return obj?.userData.slug;
  }

  const events = new AbortController();
  let start;
  canvas.addEventListener('pointerdown', (e) => {
    start = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
  }, {signal: events.signal});
  canvas.addEventListener('pointermove', (e) => {
    if (!e.buttons) canvas.style.cursor = hit(e) ? 'pointer' : 'grab';
  }, {signal: events.signal});
  canvas.addEventListener('pointerup', (e) => {
    if (start && Math.hypot(start[0] - e.clientX, start[1] - e.clientY) < 5) onPick(hit(e));
    start = null;
  }, {signal: events.signal});
  controls.addEventListener('change', draw);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function release(root) {
    const textures = new Set();
    root.traverse((node) => {
      node.geometry?.dispose();
      if (!node.material) return;
      for (const value of Object.values(node.material)) if (value?.isTexture) textures.add(value);
      node.material.dispose();
    });
    for (const texture of textures) {
      texture.dispose();
      texture.image?.close?.();
    }
  }
  new GLTFLoader().load(url, (gltf) => {
    if (disposed) return release(gltf.scene);
    model = gltf.scene;
    model.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
      if (node.userData.ceiling) ceiling = node;
      if (node.name === 'Floor') floor = node;
      if (node.userData.wall) walls[node.userData.wall] = node;
      if (node.userData.slug) items.set(node.userData.slug, node);
    });
    scene.add(model);
    draw();
    onLoad();
  }, undefined, () => { if (!disposed) onFailure(); });

  return {
    view, select,
    zoom(factor) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() {
      disposed = true;
      events.abort();
      observer.disconnect();
      controls.removeEventListener('change', draw);
      controls.dispose();
      release(scene);
      light.shadow.dispose();
      renderer.dispose();
    },
  };
}
