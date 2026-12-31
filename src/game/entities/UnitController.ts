import * as THREE from 'three';
import { sampleTerrainHeight } from '../world/MapBuilder';

export type ControlMode = 'drone' | 'rover' | 'freecam';

export class UnitController {
  public readonly group = new THREE.Group();
  public readonly drone = new THREE.Group();
  public readonly rover = new THREE.Group();

  private rotors: THREE.Mesh[] = [];
  private scanRing: THREE.Mesh;
  private scanTimer = 0;

  private keys = new Set<string>();
  public mode: ControlMode = 'drone';

  public constructor() {
    this.buildDrone();
    this.buildRover();

    this.drone.position.set(52, 28, 28);
    this.rover.position.set(42, 4, 34);

    this.group.add(this.drone);
    this.group.add(this.rover);

    // Tactical scan pulse ring
    this.scanRing = new THREE.Mesh(
      new THREE.RingGeometry(1, 2, 32),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    this.scanRing.rotation.x = -Math.PI / 2;
    this.group.add(this.scanRing);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private buildDrone(): void {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.7, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.6 })
    );
    body.castShadow = true;
    this.drone.add(body);

    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    eye.position.set(0, -0.2, 1.3);
    this.drone.add(eye);

    const armOffsets = [
      [-1.5, 0.3, -1.4],
      [1.5, 0.3, -1.4],
      [-1.5, 0.3, 1.4],
      [1.5, 0.3, 1.4],
    ];
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, side: THREE.DoubleSide });
    armOffsets.forEach(([x, y, z]) => {
      const rotor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.25), rotorMat);
      rotor.position.set(x, y, z);
      this.drone.add(rotor);
      this.rotors.push(rotor);
    });
  }

  private buildRover(): void {
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.2, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.6, metalness: 0.3 })
    );
    hull.position.y = 0.9;
    hull.castShadow = true;
    this.rover.add(hull);

    const turret = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.7, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.5 })
    );
    turret.position.set(0, 1.75, -0.2);
    turret.castShadow = true;
    this.rover.add(turret);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 2.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 })
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 1.75, 1.4);
    this.rover.add(barrel);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const key = e.key.toLowerCase();
    this.keys.add(key);
    if (key === ' ') {
      this.triggerScanPulse();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key.toLowerCase());
  };

  public triggerScanPulse(): void {
    const origin = this.getActivePosition();
    this.scanRing.position.set(origin.x, origin.y + 0.5, origin.z);
    this.scanRing.scale.set(1, 1, 1);
    this.scanTimer = 1.0;
  }

  public getActivePosition(): THREE.Vector3 {
    return this.mode === 'rover' ? this.rover.position : this.drone.position;
  }

  public update(dt: number, elapsed: number): void {
    // Spin drone rotors
    this.rotors.forEach((r, idx) => {
      r.rotation.y += dt * (idx % 2 === 0 ? 28 : -28);
    });

    // Hover bob for drone
    const baseTerrain = Math.max(2, sampleTerrainHeight(this.drone.position.x, this.drone.position.z));
    if (this.mode !== 'drone') {
      this.drone.position.y = THREE.MathUtils.lerp(
        this.drone.position.y,
        baseTerrain + 22 + Math.sin(elapsed * 2) * 0.6,
        dt * 3
      );
    }

    // Movement vector from WASD / Arrow keys
    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) moveZ -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) moveZ += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) moveX -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) moveX += 1;

    const boost = this.keys.has('shift') ? 2.0 : 1.0;

    if ((moveX !== 0 || moveZ !== 0) && this.mode !== 'freecam') {
      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;

      const target = this.mode === 'drone' ? this.drone : this.rover;
      const speed = (this.mode === 'drone' ? 46 : 26) * boost;

      target.position.x = THREE.MathUtils.clamp(target.position.x + moveX * speed * dt, -200, 200);
      target.position.z = THREE.MathUtils.clamp(target.position.z + moveZ * speed * dt, -150, 150);
      target.rotation.y = Math.atan2(moveX, moveZ);

      if (this.mode === 'drone') {
        const groundY = Math.max(2, sampleTerrainHeight(target.position.x, target.position.z));
        target.position.y = THREE.MathUtils.lerp(target.position.y, groundY + 22, dt * 4);
      } else {
        const groundY = Math.max(0.5, sampleTerrainHeight(target.position.x, target.position.z));
        target.position.y = THREE.MathUtils.lerp(target.position.y, groundY + 0.2, dt * 8);
      }
    }

    // Update scan pulse
    if (this.scanTimer > 0) {
      this.scanTimer = Math.max(0, this.scanTimer - dt * 1.4);
      const progress = 1 - this.scanTimer;
      const s = 1 + progress * 24;
      this.scanRing.scale.set(s, s, 1);
      (this.scanRing.material as THREE.MeshBasicMaterial).opacity = this.scanTimer * 0.85;
    }
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
