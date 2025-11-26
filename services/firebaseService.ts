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
import { Sobre, CampoEditable } from '../types/types';

class FirebaseService {
  private collectionName = 'sobres';

  async obtenerSobres(): Promise<Sobre[]> {
    const sobresRef = collection(db, this.collectionName);
    const q = query(sobresRef, orderBy('fechaCreacion', 'desc'));
    const querySnapshot = await getDocs(q);

    const sobres: Sobre[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as DocumentData;
      sobres.push({
        id: docSnap.id,
        fecha: data.fecha || '',
        nombre: data.nombre || '',
        diezmo: data.diezmo || 0,
        ofrenda: data.ofrenda || 0,
        otro: data.otro || 0,
        imagenUri: data.imagenUri,
        fechaCreacion: data.fechaCreacion || Timestamp.now(),
        estado: data.estado || 'pendiente',
      });
    });

    return sobres;
  }

  async crearSobre(imagenUri: string): Promise<Sobre> {
    const nuevoSobre: Omit<Sobre, 'id'> = {
      fecha: new Date().toISOString().split('T')[0],
      nombre: '',
      diezmo: 0,
      ofrenda: 0,
      otro: 0,
      imagenUri,
      fechaCreacion: Timestamp.now(),
      estado: 'pendiente',
    };

    const docRef = await addDoc(collection(db, this.collectionName), nuevoSobre);
    return { ...nuevoSobre, id: docRef.id };
  }

  async actualizarSobre(
    id: string,
    campo: CampoEditable,
    valor: string | number
  ): Promise<void> {
    const sobreRef = doc(db, this.collectionName, id);
    const valorActualizar = campo === 'nombre' ? valor : parseFloat(valor as string) || 0;
    
    await updateDoc(sobreRef, {
      [campo]: valorActualizar,
      estado: 'completado',
    });
  }

  async eliminarSobre(id: string): Promise<void> {
    await deleteDoc(doc(db, this.collectionName, id));
  }

  async limpiarTodos(): Promise<void> {
    const sobres = await this.obtenerSobres();
    const promesas = sobres.map(sobre => this.eliminarSobre(sobre.id));
    await Promise.all(promesas);
  }
}

export default new FirebaseService();