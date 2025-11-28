// services/firebaseService.ts
import { db } from './firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  Timestamp,
  DocumentData,
} from 'firebase/firestore';
import { Sobre, CampoEditable, OCRResult } from '../types/types';

class FirebaseService {
  private collectionName = 'sobres';

  async obtenerSobres(): Promise<Sobre[]> {
  console.log('🔵 Obteniendo sobres de Firebase...');
  try {
    const sobresRef = collection(db, this.collectionName);
    const q = query(sobresRef, orderBy('fechaCreacion', 'desc'));
    const querySnapshot = await getDocs(q);

    const sobres: Sobre[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as DocumentData;
      
      // Manejar campos con diferentes tipos
      let fechaString = '';
      if (data.fecha) {
        if (typeof data.fecha === 'string') {
          fechaString = data.fecha;
        } else if (data.fecha.toDate) {
          fechaString = data.fecha.toDate().toISOString().split('T')[0];
        }
      }

      // ✅ Validar estado con tipo explícito
      const estadoValido: 'pendiente' | 'completado' = 
        data.estado === 'pendiente' || data.estado === 'completado' 
          ? data.estado 
          : 'pendiente';

      sobres.push({
        id: docSnap.id,
        fecha: fechaString || new Date().toISOString().split('T')[0],
        nombre: data.nombre || '',
        diezmo: Number(data.diezmo) || 0,
        ofrenda: Number(data.ofrenda || data.ofrenza) || 0,
        otro: Number(data.otro) || 0,
        imagenUri: data.imagenUri,
        fechaCreacion: data.fechaCreacion || data.fecha_creacion || Timestamp.now(),
        estado: estadoValido,
      });
    });

    console.log(`✅ ${sobres.length} sobres obtenidos`);
    return sobres;
  } catch (error) {
    console.error('❌ Error obteniendo sobres:', error);
    throw error;
  }
}

  async crearSobre(imagenUri: string, datosOCR?: OCRResult): Promise<Sobre> {
    console.log('🔵 Creando sobre en Firebase...');
    try {
      const nuevoSobre: Omit<Sobre, 'id'> = {
        fecha: datosOCR?.fecha || new Date().toISOString().split('T')[0],
        nombre: datosOCR?.nombre || '',
        diezmo: datosOCR?.diezmo || 0,
        ofrenda: datosOCR?.ofrenda || 0,
        otro: datosOCR?.otro || 0,
        imagenUri,
        fechaCreacion: Timestamp.now(),
        estado: 'pendiente',
      };

      const docRef = await addDoc(collection(db, this.collectionName), nuevoSobre);
      console.log('✅ Sobre creado con ID:', docRef.id);

      return { ...nuevoSobre, id: docRef.id };
    } catch (error) {
      console.error('❌ Error creando sobre:', error);
      throw error;
    }
  }

  async actualizarSobre(
    id: string,
    campo: CampoEditable,
    valor: string | number
  ): Promise<void> {
    console.log(`🔵 Actualizando sobre ${id}`);
    try {
      const sobreRef = doc(db, this.collectionName, id);
      const valorActualizar = campo === 'nombre' || campo === 'fecha' 
        ? valor 
        : parseFloat(valor as string) || 0;

      await updateDoc(sobreRef, {
        [campo]: valorActualizar,
        estado: 'completado',
      });

      console.log('✅ Sobre actualizado');
    } catch (error) {
      console.error('❌ Error actualizando:', error);
      throw error;
    }
  }

  async eliminarSobre(id: string): Promise<void> {
    console.log('🔵 Eliminando sobre:', id);
    try {
      await deleteDoc(doc(db, this.collectionName, id));
      console.log('✅ Sobre eliminado');
    } catch (error) {
      console.error('❌ Error eliminando:', error);
      throw error;
    }
  }
}

export default new FirebaseService();