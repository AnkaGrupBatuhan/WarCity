import * as THREE from 'three';

interface Peak {
  x: number;
  z: number;
  height: number;
  rx: number;
  rz: number;
}

const PEAKS: Peak[] = [
  // Western & Northwestern mountain range
  { x: -72, z: -48, height: 42, rx: 38, rz: 34 },
  { x: -110, z: -85, height: 36, rx: 42, rz: 35 },
  { x: -32, z: -78, height: 34, rx: 28, rz: 28 },
  { x: -155, z: -20, height: 30, rx: 34, rz: 42 },
  // Northern dam canyon walls
  { x: -18, z: -118, height: 38, rx: 30, rz: 26 },
  { x: 48, z: -115, height: 34, rx: 32, rz: 28 },
  { x: 95, z: -85, height: 24, rx: 35, rz: 32 },
  // Downtown peninsula & coastline base
  { x: 52, z: 26, height: 4.2, rx: 44, rz: 38 },
  { x: 112, z: 12, height: 5.5, rx: 36, rz: 32 },
  { x: 122, z: 92, height: 2.8, rx: 34, rz: 20 }, // Airport peninsula
  { x: 24, z: 80, height: 2.6, rx: 26, rz: 18 },  // Port docks
  // West suburbs & farmland plateau
  { x: -115, z: 38, height: 5.2, rx: 48, rz: 42 },
  { x: -55, z: 35, height: 3.8, rx: 28, rz: 26 },
  // Southern island
  { x: -22, z: 122, height: 4.0, rx: 14, rz: 12 },
];

export function sampleTerrainHeight(x: number, z: number): number {
  let h = -4.5; // Seafloor baseline

  for (const p of PEAKS) {
    const dx = (x - p.x) / p.rx;
    const dz = (z - p.z) / p.rz;
    const d2 = dx * dx + dz * dz;
    if (d2 < 4.5) {
      h += p.height * Math.exp(-d2 * 1.15);
    }
  }

  // Carve central river channel from the northern dam (x:12, z:-100) into the bay (x:25, z:0)
  const riverCenterX = 12 + Math.sin((z + 100) * 0.04) * 14;
  if (z < 15 && z > -135) {
    const distToRiver = Math.abs(x - riverCenterX);
    if (distToRiver < 16) {
      const carve = Math.exp(-(distToRiver * distToRiver) / 85);
      h -= carve * 14;
    }
  }

  // Carve southern bay between west suburbs and downtown
  const bayDx = (x - 2) / 28;
  const bayDz = (z - 55) / 36;
  const bayD2 = bayDx * bayDx + bayDz * bayDz;
  if (bayD2 < 2.2) {
    h -= 6.5 * Math.exp(-bayD2 * 1.5);
  }

  // Carve western bay
  const westBayDx = (x + 178) / 28;
  const westBayDz = (z - 25) / 40;
  const westBayD2 = westBayDx * westBayDx + westBayDz * westBayDz;
  if (westBayD2 < 2.2) {
    h -= 7.0 * Math.exp(-westBayD2 * 1.4);
  }

  return h;
}

export class MapBuilder {
  public build(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'WarCityTerrain';

    // 1. Procedural Terrain Mesh
    const width = 440;
    const depth = 340;
    const segX = 160;
    const segZ = 130;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cSand = new THREE.Color(0xc2b280);
    const cGrass = new THREE.Color(0x4b7744);
    const cForest = new THREE.Color(0x2f5a32);
    const cRock = new THREE.Color(0x707880);
    const cSnow = new THREE.Color(0xdbe4ee);
    const cUrban = new THREE.Color(0x5b6470);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sampleTerrainHeight(x, z);
      pos.setY(i, y);

      if (y < 0.8) {
        tmp.copy(cSand);
      } else if (y < 8) {
        // Urban asphalt tint around downtown, port, airport
        const inDowntown = x > 18 && x < 145 && z > -5 && z < 115;
        tmp.copy(inDowntown ? cUrban : cGrass);
      } else if (y < 20) {
        tmp.copy(cForest);
      } else if (y < 34) {
        tmp.copy(cRock);
      } else {
        tmp.copy(cSnow);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(geo, terrainMat);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = true;
    group.add(terrainMesh);

    // 2. Ocean & River Water Plane
    const waterGeo = new THREE.PlaneGeometry(520, 420);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0d4f73,
      roughness: 0.22,
      metalness: 0.35,
      transparent: true,
      opacity: 0.9,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = 0;
    water.receiveShadow = true;
    group.add(water);

    // 3. Hydroelectric Dam in Northern Canyon
    group.add(this.buildDam());

    // 4. Pine Trees on hills & mountains
    group.add(this.buildTrees());

    return group;
  }

  private buildDam(): THREE.Group {
    const damGroup = new THREE.Group();
    damGroup.position.set(12, 4, -104);

    const wallGeo = new THREE.BoxGeometry(34, 16, 5);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.7 });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.y = 6;
    wall.castShadow = true;
    wall.receiveShadow = true;
    damGroup.add(wall);

    // Spillway waterfall
    const fallGeo = new THREE.PlaneGeometry(14, 12);
    const fallMat = new THREE.MeshBasicMaterial({
      color: 0x99f6ff,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    const fall = new THREE.Mesh(fallGeo, fallMat);
    fall.position.set(0, 5, 2.7);
    damGroup.add(fall);

    // Reservoir elevated water behind dam
    const resGeo = new THREE.PlaneGeometry(34, 34);
    resGeo.rotateX(-Math.PI / 2);
    const resMat = new THREE.MeshStandardMaterial({
      color: 0x136a8a,
      roughness: 0.2,
      metalness: 0.3,
    });
    const res = new THREE.Mesh(resGeo, resMat);
    res.position.set(0, 11, -18);
    damGroup.add(res);

    return damGroup;
  }

  private buildTrees(): THREE.InstancedMesh {
    const treeGeo = new THREE.ConeGeometry(1.4, 4.5, 5);
    treeGeo.translate(0, 2.25, 0);
    const treeMat = new THREE.MeshStandardMaterial({
      color: 0x264d2b,
      roughness: 0.9,
      flatShading: true,
    });

    const positions: THREE.Vector3[] = [];
    // Deterministic pseudo-random scatter
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 1600; i++) {
      const x = (rand() - 0.5) * 380;
      const z = (rand() - 0.5) * 280;
      const y = sampleTerrainHeight(x, z);
      const inDowntown = x > 18 && x < 145 && z > -5 && z < 115;
      const inVillas = x > -145 && x < -85 && z > 10 && z < 65;
      if (y > 2.2 && y < 24 && !inDowntown && !inVillas) {
        positions.push(new THREE.Vector3(x, y - 0.2, z));
      }
    }

    const inst = new THREE.InstancedMesh(treeGeo, treeMat, positions.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();

    positions.forEach((p, idx) => {
      dummy.position.copy(p);
      const s = 0.7 + ((idx % 5) * 0.14);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });

    return inst;
  }
}
