import * as THREE from 'three';
import { sampleTerrainHeight } from './MapBuilder';
import { STRATEGIC_ZONES } from './ZoneRegistry';

export class CityDistricts {
  private beacons: THREE.Mesh[] = [];

  public build(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'WarCityDistricts';

    group.add(this.buildDowntown());
    group.add(this.buildAirport());
    group.add(this.buildPort());
    group.add(this.buildVillas());
    group.add(this.buildSouthernIsland());
    group.add(this.buildBridgesAndHighways());
    group.add(this.buildZoneBeacons());

    return group;
  }

  public update(elapsed: number): void {
    this.beacons.forEach((b, i) => {
      b.rotation.z = elapsed * 0.9 + i;
      const pulse = 1 + Math.sin(elapsed * 2.5 + i) * 0.12;
      b.scale.set(pulse, pulse, 1);
    });
  }

  private buildDowntown(): THREE.Group {
    const g = new THREE.Group();
    const buildingMatA = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.35 });
    const buildingMatB = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.7,
    });

    // Grid of downtown blocks & skyscrapers
    let seed = 42;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let gx = 30; gx <= 86; gx += 9) {
      for (let gz = 6; gz <= 52; gz += 9) {
        if (rand() < 0.18) continue; // street gap
        const distCenter = Math.hypot(gx - 56, gz - 28);
        const h = distCenter < 18 ? 14 + rand() * 24 : 6 + rand() * 11;
        const w = 4.5 + rand() * 2.8;
        const d = 4.5 + rand() * 2.8;
        const groundY = Math.max(0.8, sampleTerrainHeight(gx, gz));

        const geo = new THREE.BoxGeometry(w, h, d);
        const mat = distCenter < 16 ? glassMat : rand() > 0.5 ? buildingMatA : buildingMatB;
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(gx, groundY + h / 2 - 0.3, gz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        g.add(mesh);
      }
    }

    // Waterfront Stadium (east-south of downtown)
    const stadY = Math.max(1, sampleTerrainHeight(82, 66));
    const stadRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.5, 2.1, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
    );
    stadRing.rotation.x = Math.PI / 2;
    stadRing.position.set(82, stadY + 1.4, 66);
    stadRing.castShadow = true;
    g.add(stadRing);

    const pitch = new THREE.Mesh(
      new THREE.CircleGeometry(5.2, 20),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(82, stadY + 0.4, 66);
    g.add(pitch);

    return g;
  }

  private buildAirport(): THREE.Group {
    const g = new THREE.Group();
    const y = Math.max(1.2, sampleTerrainHeight(122, 92));

    // Tarmac deck
    const tarmac = new THREE.Mesh(
      new THREE.BoxGeometry(56, 1.2, 30),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
    );
    tarmac.position.set(122, y - 0.2, 92);
    tarmac.receiveShadow = true;
    g.add(tarmac);

    // Main runway & cross runway
    const runwayMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const rw1 = new THREE.Mesh(new THREE.BoxGeometry(48, 0.2, 5.5), runwayMat);
    rw1.position.set(122, y + 0.45, 94);
    g.add(rw1);

    const rw2 = new THREE.Mesh(new THREE.BoxGeometry(32, 0.2, 4.5), runwayMat);
    rw2.rotation.y = 0.45;
    rw2.position.set(124, y + 0.48, 90);
    g.add(rw2);

    // Control tower + terminal
    const terminal = new THREE.Mesh(
      new THREE.BoxGeometry(14, 3.8, 6),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 })
    );
    terminal.position.set(112, y + 2.2, 82);
    terminal.castShadow = true;
    g.add(terminal);

    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.6, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 })
    );
    tower.position.set(122, y + 5, 81);
    tower.castShadow = true;
    g.add(tower);

    return g;
  }

  private buildPort(): THREE.Group {
    const g = new THREE.Group();
    const y = Math.max(1.0, sampleTerrainHeight(24, 80));

    // Concrete dock
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(34, 1.5, 18),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    dock.position.set(24, y - 0.3, 80);
    dock.receiveShadow = true;
    g.add(dock);

    // Red Gantry Cranes
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 });
    for (let i = 0; i < 3; i++) {
      const cx = 14 + i * 9;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9, 1.4), craneMat);
      leg.position.set(cx, y + 4.5, 86);
      leg.castShadow = true;
      g.add(leg);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 11), craneMat);
      arm.position.set(cx, y + 8.5, 89);
      arm.castShadow = true;
      g.add(arm);
    }

    // Shipping containers
    const containerColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981];
    for (let i = 0; i < 12; i++) {
      const cMat = new THREE.MeshStandardMaterial({
        color: containerColors[i % containerColors.length],
        roughness: 0.6,
      });
      const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 1.6), cMat);
      box.position.set(14 + (i % 4) * 5.2, y + 1.1 + Math.floor(i / 8) * 1.5, 75 + Math.floor((i % 8) / 4) * 3);
      box.castShadow = true;
      g.add(box);
    }

    return g;
  }

  private buildVillas(): THREE.Group {
    const g = new THREE.Group();
    const villaMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 });

    for (let vx = -132; vx <= -96; vx += 12) {
      for (let vz = 20; vz <= 50; vz += 12) {
        const y = sampleTerrainHeight(vx, vz);
        if (y < 1) continue;

        const house = new THREE.Mesh(new THREE.BoxGeometry(5, 2.8, 4.2), villaMat);
        house.position.set(vx, y + 1.2, vz);
        house.castShadow = true;
        g.add(house);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.5, 4.6), roofMat);
        roof.position.set(vx, y + 2.7, vz);
        g.add(roof);

        const pool = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.8), poolMat);
        pool.position.set(vx + 3.2, y + 0.15, vz + 1.2);
        g.add(pool);
      }
    }

    return g;
  }

  private buildSouthernIsland(): THREE.Group {
    const g = new THREE.Group();
    const y = Math.max(1.5, sampleTerrainHeight(-22, 122));

    const compound = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3.2, 6),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
    );
    compound.position.set(-22, y + 1.5, 122);
    compound.castShadow = true;
    g.add(compound);

    // Causeway bridge to mainland
    const causeway = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.8, 42),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 })
    );
    causeway.position.set(-26, 1.5, 100);
    causeway.rotation.y = 0.28;
    g.add(causeway);

    return g;
  }

  private buildBridgesAndHighways(): THREE.Group {
    const g = new THREE.Group();
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });

    // 1. Main Southern Suspension Bridge (West Suburbs -> Downtown)
    this.addSuspensionBridge(g, new THREE.Vector3(-34, 4.5, 58), new THREE.Vector3(24, 4.5, 42), roadMat, pylonMat);

    // 2. Central Suspension Bridge (West -> Downtown North)
    this.addSuspensionBridge(g, new THREE.Vector3(-36, 4.5, 22), new THREE.Vector3(22, 4.5, 18), roadMat, pylonMat);

    // 3. Eastern Suspension Bridge (Downtown -> East Coast)
    this.addSuspensionBridge(g, new THREE.Vector3(82, 4.5, 36), new THREE.Vector3(122, 5.2, 24), roadMat, pylonMat);

    // 4. Northern River Truss Bridge
    this.addSuspensionBridge(g, new THREE.Vector3(-12, 6, -54), new THREE.Vector3(38, 6, -42), roadMat, pylonMat);

    return g;
  }

  private addSuspensionBridge(
    parent: THREE.Group,
    start: THREE.Vector3,
    end: THREE.Vector3,
    roadMat: THREE.Material,
    pylonMat: THREE.Material
  ): void {
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const angle = Math.atan2(dir.x, dir.z);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.8, len), roadMat);
    deck.position.copy(mid);
    deck.rotation.y = angle;
    deck.castShadow = true;
    deck.receiveShadow = true;
    parent.add(deck);

    // Two towers
    [0.28, 0.72].forEach((t) => {
      const p = new THREE.Vector3().lerpVectors(start, end, t);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 11, 1.2), pylonMat);
      tower.position.set(p.x, p.y + 4.5, p.z);
      tower.rotation.y = angle;
      tower.castShadow = true;
      parent.add(tower);
    });
  }

  private buildZoneBeacons(): THREE.Group {
    const g = new THREE.Group();
    STRATEGIC_ZONES.filter((z) => z.id !== 'overview').forEach((zone) => {
      const ringGeo = new THREE.RingGeometry(3.2, 4.2, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: zone.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(zone.position.x, zone.position.y + 18, zone.position.z);
      g.add(ring);
      this.beacons.push(ring);
    });
    return g;
  }
}
