import { STRATEGIC_ZONES, StrategicZone } from '../world/ZoneRegistry';
import { ControlMode } from '../entities/UnitController';

export interface HudCallbacks {
  onSelectZone: (zone: StrategicZone) => void;
  onSelectMode: (mode: ControlMode) => void;
}

export class HudController {
  private coordsEl: HTMLElement;
  private modeNameEl: HTMLElement;
  private zoneButtons = new Map<string, HTMLButtonElement>();
  private modeButtons = new Map<ControlMode, HTMLButtonElement>();

  public constructor(container: HTMLElement, callbacks: HudCallbacks) {
    container.innerHTML = `
      <div class="hud-top">
        <div class="hud-panel">
          <div class="brand-title">
            WarCity
            <span class="brand-badge">3D Prototip v0.1</span>
          </div>
          <div class="brand-sub" id="hud-zone-desc">Tüm WarCity bölgesi</div>
        </div>
        <div class="hud-panel stats-row">
          <div class="stat-item">
            <span class="stat-label">Aktif Mod</span>
            <span class="stat-value" id="hud-mode-name">Keşif İHA</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Koordinat</span>
            <span class="stat-value" id="hud-coords">X: 52  Z: 28</span>
          </div>
        </div>
      </div>

      <div class="hud-bottom">
        <div class="hud-panel">
          <div class="zone-bar" id="hud-zone-bar"></div>
        </div>
        <div class="hud-panel">
          <div class="zone-bar" id="hud-mode-bar" style="margin-bottom: 8px;"></div>
          <div class="controls-hint">
            <strong>Fare:</strong> Döndür / Yakınlaş &nbsp;|&nbsp;
            <strong>WASD:</strong> Birimi Sür &nbsp;|&nbsp;
            <strong>Shift:</strong> Hızlan &nbsp;|&nbsp;
            <strong>Space:</strong> Tarama Dalgası
          </div>
        </div>
      </div>
    `;

    this.coordsEl = container.querySelector('#hud-coords')!;
    this.modeNameEl = container.querySelector('#hud-mode-name')!;
    const zoneDescEl = container.querySelector('#hud-zone-desc')!;
    const zoneBar = container.querySelector('#hud-zone-bar')!;
    const modeBar = container.querySelector('#hud-mode-bar')!;

    STRATEGIC_ZONES.forEach((zone, idx) => {
      const btn = document.createElement('button');
      btn.className = `hud-btn${idx === 0 ? ' active' : ''}`;
      btn.textContent = zone.shortLabel;
      btn.title = `${zone.name} — ${zone.description}`;
      btn.addEventListener('click', () => {
        this.setActiveZone(zone.id);
        zoneDescEl.textContent = `${zone.name}: ${zone.description}`;
        callbacks.onSelectZone(zone);
      });
      zoneBar.appendChild(btn);
      this.zoneButtons.set(zone.id, btn);
    });

    const modes: Array<{ id: ControlMode; label: string }> = [
      { id: 'drone', label: '1: Keşif İHA' },
      { id: 'rover', label: '2: Zırhlı Araç' },
      { id: 'freecam', label: '3: Serbest Kamera' },
    ];

    modes.forEach((m) => {
      const btn = document.createElement('button');
      btn.className = `hud-btn${m.id === 'drone' ? ' active' : ''}`;
      btn.textContent = m.label;
      btn.addEventListener('click', () => {
        this.setActiveMode(m.id);
        callbacks.onSelectMode(m.id);
      });
      modeBar.appendChild(btn);
      this.modeButtons.set(m.id, btn);
    });
  }

  public setActiveZone(id: string): void {
    this.zoneButtons.forEach((btn, key) => {
      btn.classList.toggle('active', key === id);
    });
  }

  public setActiveMode(mode: ControlMode): void {
    this.modeButtons.forEach((btn, key) => {
      btn.classList.toggle('active', key === mode);
    });
    const labels: Record<ControlMode, string> = {
      drone: 'Keşif İHA',
      rover: 'Zırhlı Araç',
      freecam: 'Serbest Kamera',
    };
    this.modeNameEl.textContent = labels[mode];
  }

  public updateCoords(x: number, z: number): void {
    this.coordsEl.textContent = `X: ${Math.round(x)}  Z: ${Math.round(z)}`;
  }
}
