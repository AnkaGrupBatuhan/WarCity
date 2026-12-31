import './style.css';
import { WarCityGame } from './game/WarCityGame';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hud = document.getElementById('hud') as HTMLElement;

const game = new WarCityGame(canvas, hud);
game.start();
