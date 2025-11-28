
export enum AppMode {
  VIEW = 'VIEW',
  GUESTBOOK = 'GUESTBOOK',
  UPLOAD = 'UPLOAD',
  WISHES = 'WISHES'
}

export interface Memory {
  id: string;
  url: string;
  timestamp: number;
  position: [number, number, number]; // x, y, z
}

export interface Wish {
  id: string;
  text: string;
  color: string;
  speed: number;
  radius: number;
  yOffset: number;
  inclination: number; // Tilt of the orbit
  size: number;
}
