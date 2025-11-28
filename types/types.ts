import { Timestamp } from 'firebase/firestore';

export interface Sobre {
  id: string;
  fecha: string;
  nombre: string;
  diezmo: number;
  ofrenda: number;
  otro: number;
  imagenUri?: string;
  fechaCreacion: Timestamp;
  estado: 'pendiente' | 'completado';
}

export interface Totales {
  diezmo: number;
  ofrenda: number;
  otro: number;
  total: number;
}

export type CampoEditable = 'fecha' | 'nombre' | 'diezmo' | 'ofrenda' | 'otro';

export interface OCRResult {
  nombre: string;
  diezmo: number;
  ofrenda: number;
  otro: number;
  fecha: string;
  confianza: number; 
}