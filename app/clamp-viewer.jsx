'use client';

import { useEffect, useRef, useState } from 'react';

function disposeScene(scene) {
  const geometries = new Set();
  const materials = new Set();
  scene.traverse(object => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    materials.add(object.material);
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

function makeEnvironment(THREE, RoomEnvironment, renderer) {
  const room = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.045);
  room.dispose();
  generator.dispose();
  return environment;
}

function createViewer(THREE, OrbitControls, RoomEnvironment, makeClampModel, canvas, host, toolbar, context, setStatus) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const model = makeClampModel();
  scene.add(model);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const corners = [];
  model.traverse(object => {
    if (!object.isMesh) return;
    const bounded = object.isInstancedMesh ? object : object.geometry;
    if (!bounded.boundingBox) bounded.computeBoundingBox();
    const { min, max } = bounded.boundingBox;
    for (const x of [min.x, max.x]) {
      for (const y of [min.y, max.y]) {
        for (const z of [min.z, max.z]) {
          corners.push(new THREE.Vector3(x, y, z).applyMatrix4(object.matrixWorld).sub(center));
        }
      }
    }
  });

  let environment = makeEnvironment(THREE, RoomEnvironment, renderer);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;

  scene.add(new THREE.HemisphereLight(0xe8f2ff, 0x686c81, 1.35));
  const key = new THREE.DirectionalLight(0xfff4dc, 2.1);
  key.position.set(2, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9bc9ff, 2.6);
  rim.position.set(-4, 3, -4);
  scene.add(rim);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, 4.75),
    new THREE.ShaderMaterial({
      vertexShader: `varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `varying vec2 vUv;
        void main() {
          float fade = 1.0 - smoothstep(0.04, 0.52, distance(vUv, vec2(0.5)));
          gl_FragColor = vec4(0.008, 0.013, 0.026, fade * fade * 0.27);
        }`,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const initialDirection = new THREE.Vector3(4.4, 2.95, 7.1).normalize();
  camera.position.copy(center).addScaledVector(initialDirection, 10);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(center);
  controls.enablePan = false;
  controls.rotateSpeed = 0.65;
  controls.minPolarAngle = 0.06;
  controls.maxPolarAngle = Math.PI / 2 + 0.085;
  canvas.style.touchAction = 'pan-y';
  controls.update();

  let initialDistance = 0;
  let contextLost = false;
  const render = () => {
    if (!contextLost) renderer.render(scene, camera);
  };

  function fitCamera() {
    const { width, height } = host.getBoundingClientRect();
    if (width < 1 || height < 1) return;

    const availableHeight = Math.max(height - toolbar.offsetHeight, height * 0.6);
    camera.setViewOffset(width, availableHeight, 0, 0, width, height);
    renderer.setSize(width, height, false);

    const verticalSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const horizontalSlope = verticalSlope * camera.aspect;
    const right = new THREE.Vector3().crossVectors(camera.up, initialDirection).normalize();
    const up = new THREE.Vector3().crossVectors(initialDirection, right).normalize();
    const direction = camera.position.clone().sub(center).normalize();
    const previousZoom = initialDistance ? camera.position.distanceTo(center) / initialDistance : 1;
    initialDistance = Math.max(...corners.map(corner => {
      const horizontal = Math.abs(corner.dot(right)) / horizontalSlope;
      const vertical = Math.abs(corner.dot(up)) / verticalSlope;
      return corner.dot(initialDirection) + 1.15 * Math.max(horizontal, vertical);
    }));

    controls.minDistance = Math.max(3.1, initialDistance * 0.56);
    controls.maxDistance = initialDistance * 1.75;
    camera.position.copy(center).addScaledVector(direction, initialDistance * previousZoom);
    controls.update();
    render();
  }

  controls.addEventListener('change', render);
  const resize = new ResizeObserver(fitCamera);
  resize.observe(host);
  resize.observe(toolbar);
  fitCamera();

  function reset() {
    camera.position.copy(center).addScaledVector(initialDirection, initialDistance);
    controls.update();
    render();
  }

  function zoom(scale) {
    const offset = camera.position.clone().sub(center).multiplyScalar(scale);
    camera.position.copy(center).add(offset);
    controls.update();
    render();
  }

  function rotate(azimuth, elevation) {
    const offset = new THREE.Spherical().setFromVector3(camera.position.clone().sub(center));
    offset.theta += azimuth;
    offset.phi = THREE.MathUtils.clamp(offset.phi + elevation, controls.minPolarAngle, controls.maxPolarAngle);
    camera.position.copy(center).add(new THREE.Vector3().setFromSpherical(offset));
    controls.update();
    render();
  }

  function handleContextLost(event) {
    event.preventDefault();
    contextLost = true;
    setStatus('fallback');
  }

  function handleContextRestored() {
    environment.dispose();
    environment = makeEnvironment(THREE, RoomEnvironment, renderer);
    scene.environment = environment.texture;
    contextLost = false;
    render();
    setStatus('ready');
  }

  function handleWheel(event) {
    if (!event.ctrlKey) event.stopImmediatePropagation();
  }

  canvas.addEventListener('wheel', handleWheel, { capture: true, passive: true });
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  return {
    reset,
    zoom,
    rotate,
    dispose() {
      canvas.removeEventListener('wheel', handleWheel, true);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      resize.disconnect();
      controls.removeEventListener('change', render);
      controls.dispose();
      environment.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}

export default function ClampViewer({ fallbackSrc = '/images/prototipo.png' }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const toolbar = useRef(null);
  const viewer = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    const surface = canvas.current;
    const context = surface.getContext('webgl2', { alpha: true, antialias: true });

    if (!context) {
      setStatus('fallback');
      return;
    }

    Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js'),
      import('three/addons/environments/RoomEnvironment.js'),
      import('./clamp-model'),
    ]).then(([THREE, { OrbitControls }, { RoomEnvironment }, { makeClampModel }]) => {
      if (!active) return;
      viewer.current = createViewer(THREE, OrbitControls, RoomEnvironment, makeClampModel, surface, host.current, toolbar.current, context, setStatus);
      setStatus('ready');
    }).catch(() => {
      if (active) setStatus('fallback');
    });

    return () => {
      active = false;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);

  function handleKeyDown(event) {
    if (!viewer.current || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = Math.PI / 16;
    switch (event.key) {
      case 'ArrowLeft': viewer.current.rotate(-step, 0); break;
      case 'ArrowRight': viewer.current.rotate(step, 0); break;
      case 'ArrowUp': viewer.current.rotate(0, -step); break;
      case 'ArrowDown': viewer.current.rotate(0, step); break;
      case '+': viewer.current.zoom(0.87); break;
      case '-': viewer.current.zoom(1.15); break;
      case 'Home': viewer.current.reset(); break;
      default: return;
    }
    event.preventDefault();
  }

  const ready = status === 'ready';

  return (
    <div className="viewer" ref={host} role="group" aria-label="Modelo conceitual da pinça">
      {fallbackSrc && !ready && <img className="viewer-fallback" src={fallbackSrc} alt="Vista conceitual da pinça envolvedora e da carga paletizada" />}
      <canvas
        className="viewer-canvas"
        ref={canvas}
        style={{ visibility: ready ? 'visible' : 'hidden' }}
        tabIndex={ready ? 0 : -1}
        aria-label="Modelo 3D da pinça. Use as setas para girar, mais e menos para aproximar e afastar, e Home para redefinir a vista."
        onKeyDown={handleKeyDown}
      />
      <div className="viewer-toolbar" ref={toolbar} style={{ visibility: ready ? 'visible' : 'hidden' }}>
        <span className="viewer-hint">Arraste para girar</span>
        <div className="viewer-controls">
          <button type="button" aria-label="Afastar" title="Afastar" onClick={() => viewer.current?.zoom(1.15)}>−</button>
          <button type="button" aria-label="Aproximar" title="Aproximar" onClick={() => viewer.current?.zoom(0.87)}>+</button>
          <button type="button" aria-label="Redefinir vista" title="Redefinir vista" onClick={() => viewer.current?.reset()}>↺</button>
        </div>
      </div>
      {!ready && (
        <span className="viewer-status" role="status">{status === 'loading' ? 'Carregando modelo 3D…' : 'Prévia estática do conceito'}</span>
      )}
    </div>
  );
}
