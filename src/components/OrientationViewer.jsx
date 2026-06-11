import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Compass } from 'lucide-react';

export default function OrientationViewer({ roll, pitch, yaw }) {
  const canvasRef = useRef(null);
  const mountRef = useRef(null);
  const modelRef = useRef(null);
  const gridHelperRef = useRef(null);
  const requestRef = useRef(null);

  // Setup Three.js Scene
  useEffect(() => {
    if (!canvasRef.current) return;

    const width = canvasRef.current.clientWidth;
    const height = canvasRef.current.clientHeight;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0e17');

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4, 3, 5);
    camera.lookAt(0, 0, 0);

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: false
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 3. Grid and Axes Helpers (Engineering CAD Look)
    const size = 10;
    const divisions = 20;
    const gridHelper = new THREE.GridHelper(size, divisions, '#1f293d', '#111622');
    gridHelper.position.y = -1.5;
    scene.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(1.5);
    // Position axes slightly off-center
    axesHelper.position.set(-1.8, -1.4, -1.8);
    // Custom colors for axis (R = X, G = Y, B = Z)
    scene.add(axesHelper);

    // Compass Ring (Yaw Reference Circle)
    const compassGeometry = new THREE.RingGeometry(1.8, 1.85, 32);
    const compassMaterial = new THREE.MeshBasicMaterial({ 
      color: '#1f293d', 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });
    const compassMesh = new THREE.Mesh(compassGeometry, compassMaterial);
    compassMesh.rotation.x = Math.PI / 2;
    compassMesh.position.y = -1.49;
    scene.add(compassMesh);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight('#00d2ff', 0.8);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight('#f59e0b', 0.3);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    // 5. Create 3D CanSat Assembly Group
    const cansatGroup = new THREE.Group();

    // Body Cylinder
    const bodyGeom = new THREE.CylinderGeometry(0.6, 0.6, 1.8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.85,
      roughness: 0.15,
      wireframe: false
    });
    const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
    cansatGroup.add(bodyMesh);

    // Outer wireframe shell for telemetry overlay design
    const wireGeom = new THREE.CylinderGeometry(0.61, 0.61, 1.81, 16);
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#00d2ff',
      wireframe: true,
      transparent: true,
      opacity: 0.2
    });
    const wireMesh = new THREE.Mesh(wireGeom, wireMat);
    cansatGroup.add(wireMesh);

    // Nose Cone (indicates TOP)
    const capGeom = new THREE.ConeGeometry(0.6, 0.4, 16);
    const capMat = new THREE.MeshStandardMaterial({
      color: '#ef4444', // Aerospace Orange/Red
      metalness: 0.7,
      roughness: 0.3
    });
    const capMesh = new THREE.Mesh(capGeom, capMat);
    capMesh.position.y = 1.1;
    cansatGroup.add(capMesh);

    // Solar panels (wing grids)
    const panelGeom = new THREE.BoxGeometry(0.04, 1.2, 0.4);
    const panelMat = new THREE.MeshStandardMaterial({
      color: '#0891b2',
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.85
    });
    
    const panelLeft = new THREE.Mesh(panelGeom, panelMat);
    panelLeft.position.set(-0.8, 0, 0);
    cansatGroup.add(panelLeft);

    const panelRight = new THREE.Mesh(panelGeom, panelMat);
    panelRight.position.set(0.8, 0, 0);
    cansatGroup.add(panelRight);

    // Nose Antenna
    const antGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.6, 8);
    const antMat = new THREE.MeshBasicMaterial({ color: '#f1f5f9' });
    const antMesh = new THREE.Mesh(antGeom, antMat);
    antMesh.position.set(0, 1.5, 0);
    cansatGroup.add(antMesh);

    scene.add(cansatGroup);
    modelRef.current = cansatGroup;

    // Camera rig slow orbit helper
    let angle = 0;

    // 6. Animation loop
    const animate = () => {
      // Very slowly rotate camera around model to provide spatial depth
      angle += 0.001;
      camera.position.x = 4.5 * Math.cos(angle);
      camera.position.z = 4.5 * Math.sin(angle);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    // Resize Handler
    const handleResize = () => {
      if (!canvasRef.current) return;
      const w = canvasRef.current.clientWidth;
      const h = canvasRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(requestRef.current);
      
      // Dispose resources
      bodyGeom.dispose();
      bodyMat.dispose();
      wireGeom.dispose();
      wireMat.dispose();
      capGeom.dispose();
      capMat.dispose();
      panelGeom.dispose();
      panelMat.dispose();
      antGeom.dispose();
      antMat.dispose();
      compassGeometry.dispose();
      compassMaterial.dispose();
      gridHelper.dispose();
      axesHelper.dispose();
      renderer.dispose();
    };
  }, []);

  // Update rotations in real time based on Pitch, Roll, Yaw
  useEffect(() => {
    if (!modelRef.current) return;

    // Convert degrees to radians
    const rRad = (roll * Math.PI) / 180;
    const pRad = (pitch * Math.PI) / 180;
    const yRad = (yaw * Math.PI) / 180;

    // Apply rotation in standard flight dynamics order (Tait-Bryan: Yaw -> Pitch -> Roll)
    // Three.js uses intrinsic rotation orders. YXZ is equivalent to Yaw(Y), Pitch(X), Roll(Z)
    modelRef.current.rotation.set(pRad, yRad, rRad, 'YXZ');
  }, [roll, pitch, yaw]);

  return (
    <div id="orientation-viewer-panel" className="panel-border bg-aerospace-panel flex flex-col h-full w-full select-none relative corner-decor">
      {/* HUD Header */}
      <div className="h-10 bg-aerospace-panelHeader border-b border-aerospace-border px-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <Compass className="h-4 w-4 text-aerospace-accent animate-pulse" />
          <h2 className="text-xs font-bold tracking-wider text-aerospace-text panel-header-font">
            3D ATTITUDE VIEW
          </h2>
        </div>
      </div>

      {/* WebGL Canvas viewport */}
      <div ref={mountRef} className="flex-1 w-full relative overflow-hidden min-h-0 bg-[#0a0e17]">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* HUD Data Overlays */}
        <div className="absolute top-3 left-3 bg-[#0a0e17]/80 border border-aerospace-border px-2 py-1.5 rounded font-mono text-[9px] pointer-events-none leading-relaxed text-[#00d2ff]">
          <div className="text-aerospace-muted text-[8px] uppercase tracking-widest border-b border-aerospace-border pb-0.5 mb-1 font-semibold">
            T-B GIMBAL ROTATION
          </div>
          <div>ROLL : {roll.toFixed(1)}°</div>
          <div>PITCH: {pitch.toFixed(1)}°</div>
          <div>YAW  : {yaw.toFixed(1)}°</div>
        </div>

        {/* Orientation Crosshairs */}
        <div className="absolute inset-0 border border-dashed border-[#1f293d]/50 pointer-events-none flex items-center justify-center">
          <div className="w-48 h-48 border border-dashed border-[#1f293d]/30 rounded-full flex items-center justify-center">
            <div className="w-24 h-24 border border-dashed border-[#1f293d]/15 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
