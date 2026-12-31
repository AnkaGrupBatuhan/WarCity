import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MapBuilder } from './world/MapBuilder';
import { CityDistricts } from './world/CityDistricts';
import { STRATEGIC_ZONES, StrategicZone } from './world/ZoneRegistry';
import { ControlMode, UnitController } from './entities/UnitController';
import { HudController } from './ui/HudController';

export class WarCityGame {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private districts: CityDistricts;
  private units: UnitController;
  private hud: HudController;

  private clock = new THREE.Clock();
  private rafId = 0;

  private flyTarget: { target: THREE.Vector3; camPos: THREE.Vector3 } | null = null;

  public constructor(canvas: HTMLCanvasElement, hudContainer: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87b8de);
    this.scene.fog = new THREE.FogExp2(0x9bc4e2, 0.0022);

    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.5, 900);
    const initialZone = STRATEGIC_ZONES[0];
    this.camera.position.copy(initialZone.position).add(initialZone.cameraOffset);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minDistance = 18;
    this.controls.maxDistance = 360;
    this.controls.target.copy(initialZone.position);

    this.setupLighting();

    const mapBuilder = new MapBuilder();
    this.scene.add(mapBuilder.build());

    this.districts = new CityDistricts();
    this.scene.add(this.districts.build());

    this.units = new UnitController();
    this.scene.add(this.units.group);

    this.hud = new HudController(hudContainer, {
      onSelectZone: (zone) => this.flyToZone(zone),
      onSelectMode: (mode) => this.setMode(mode),
    });

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff3d6, 2.1);
    sun.position.set(130, 180, 95);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 520;
    const d = 190;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
  }

  private flyToZone(zone: StrategicZone): void {
    this.flyTarget = {
      target: zone.position.clone(),
      camPos: zone.position.clone().add(zone.cameraOffset),
    };
  }

  private setMode(mode: ControlMode): void {
    this.units.mode = mode;
    this.hud.setActiveMode(mode);
    if (mode !== 'freecam') {
      const pos = this.units.getActivePosition();
      this.flyTarget = {
        target: pos.clone(),
        camPos: pos.clone().add(new THREE.Vector3(0, 42, 58)),
      };
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === '1') this.setMode('drone');
    if (e.key === '2') this.setMode('rover');
    if (e.key === '3') this.setMode('freecam');
  };

  private onResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  public start(): void {
    this.clock.start();
    const tick = (): void => {
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      this.units.update(dt, elapsed);
      this.districts.update(elapsed);

      if (this.flyTarget) {
        this.controls.target.lerp(this.flyTarget.target, dt * 4.5);
        this.camera.position.lerp(this.flyTarget.camPos, dt * 4.5);
        if (this.camera.position.distanceTo(this.flyTarget.camPos) < 1.2) {
          this.flyTarget = null;
        }
      }

      this.controls.update();

      const activePos = this.units.mode === 'freecam' ? this.controls.target : this.units.getActivePosition();
      this.hud.updateCoords(activePos.x, activePos.z);

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    this.units.dispose();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
