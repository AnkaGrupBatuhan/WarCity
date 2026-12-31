import * as THREE from 'three';

export interface StrategicZone {
  id: string;
  name: string;
  shortLabel: string;
  position: THREE.Vector3;
  cameraOffset: THREE.Vector3;
  color: number;
  description: string;
}

export const STRATEGIC_ZONES: StrategicZone[] = [
  {
    id: 'overview',
    name: 'Genel Bakış',
    shortLabel: 'Harita',
    position: new THREE.Vector3(0, 0, 15),
    cameraOffset: new THREE.Vector3(0, 145, 195),
    color: 0x60a5fa,
    description: 'Tüm WarCity bölgesi',
  },
  {
    id: 'downtown',
    name: 'Şehir Merkezi',
    shortLabel: 'Merkez',
    position: new THREE.Vector3(52, 8, 28),
    cameraOffset: new THREE.Vector3(55, 58, 72),
    color: 0x38bdf8,
    description: 'Gökdelenler, stadyum ve ana köprüler',
  },
  {
    id: 'airport',
    name: 'Havalimanı',
    shortLabel: 'Havalimanı',
    position: new THREE.Vector3(122, 3, 92),
    cameraOffset: new THREE.Vector3(45, 45, 60),
    color: 0xf59e0b,
    description: 'Çift pistli yarımada havalimanı',
  },
  {
    id: 'port',
    name: 'Konteyner Limanı',
    shortLabel: 'Liman',
    position: new THREE.Vector3(24, 3, 82),
    cameraOffset: new THREE.Vector3(-35, 38, 52),
    color: 0xf97316,
    description: 'Kargo vinçleri ve rıhtım',
  },
  {
    id: 'dam',
    name: 'Hidroelektrik Baraj',
    shortLabel: 'Baraj',
    position: new THREE.Vector3(12, 16, -102),
    cameraOffset: new THREE.Vector3(42, 42, 58),
    color: 0x22d3ee,
    description: 'Kuzey kanyonu ve enerji barajı',
  },
  {
    id: 'villas',
    name: 'Villa Mahallesi',
    shortLabel: 'Villalar',
    position: new THREE.Vector3(-115, 5, 35),
    cameraOffset: new THREE.Vector3(-42, 44, 62),
    color: 0x4ade80,
    description: 'Batı villaları ve tarım arazileri',
  },
  {
    id: 'island',
    name: 'Güney Ada',
    shortLabel: 'Güney Ada',
    position: new THREE.Vector3(-22, 4, 122),
    cameraOffset: new THREE.Vector3(-32, 34, 48),
    color: 0xa78bfa,
    description: 'Kıyıya bağlı stratejik ada',
  },
  {
    id: 'mountains',
    name: 'Dağ Geçidi',
    shortLabel: 'Dağlar',
    position: new THREE.Vector3(-58, 22, -42),
    cameraOffset: new THREE.Vector3(-55, 55, 68),
    color: 0x94a3b8,
    description: 'Tüneller ve yüksek dağ yolları',
  },
];
