// hooks/useSobres.tsx
import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Sobre, Totales, CampoEditable } from '../types/types';
import FirebaseService from '../services/firebaseService';

export const useSobres = () => {
  const [sobres, setSobres] = useState<Sobre[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [procesando, setProcesando] = useState<boolean>(false);

  useEffect(() => {
    cargarSobres();
  }, []);

  const cargarSobres = async (): Promise<void> => {
    try {
      setCargando(true);
      const data = await FirebaseService.obtenerSobres();
      setSobres(data);
    } catch (error) {
      console.error('Error al cargar sobres:', error);
      Alert.alert('Error', 'No se pudieron cargar los registros');
    } finally {
      setCargando(false);
      setRefreshing(false);
    }
  };

  const onRefresh = (): void => {
    setRefreshing(true);
    cargarSobres();
  };

  const procesarImagen = async (uri: string): Promise<void> => {
    try {
      const nuevoSobre = await FirebaseService.crearSobre(uri);
      setSobres(prev => [nuevoSobre, ...prev]);
      Alert.alert('Éxito', 'Imagen capturada. Completa los datos del sobre');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro');
    }
  };

  const actualizarSobre = async (
    id: string,
    campo: CampoEditable,
    valor: string | number
  ): Promise<void> => {
    try {
      // Actualizar localmente primero (optimistic update)
      setSobres(prev =>
        prev.map(sobre =>
          sobre.id === id
            ? { ...sobre, [campo]: campo === 'nombre' ? valor : parseFloat(valor as string) || 0 }
            : sobre
        )
      );

      // Actualizar en Firebase
      await FirebaseService.actualizarSobre(id, campo, valor);
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar');
      // Revertir cambios
      cargarSobres();
    }
  };

  const eliminarSobre = (id: string): void => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Estás seguro de eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await FirebaseService.eliminarSobre(id);
              setSobres(prev => prev.filter(sobre => sobre.id !== id));
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar');
            }
          }
        }
      ]
    );
  };

  const calcularTotales = (): Totales => {
    return sobres.reduce(
      (acc, sobre) => ({
        diezmo: acc.diezmo + (sobre.diezmo || 0),
        ofrenda: acc.ofrenda + (sobre.ofrenda || 0),
        otro: acc.otro + (sobre.otro || 0),
        total: acc.total + (sobre.diezmo || 0) + (sobre.ofrenda || 0) + (sobre.otro || 0),
      }),
      { diezmo: 0, ofrenda: 0, otro: 0, total: 0 }
    );
  };

  const exportarCSV = async (): Promise<void> => {
    try {
      const headers = 'Fecha,Nombre,Diezmo,Ofrenda,Otro,Total\n';
      const rows = sobres.map(sobre => {
        const total = sobre.diezmo + sobre.ofrenda + sobre.otro;
        return `${sobre.fecha},"${sobre.nombre}",${sobre.diezmo},${sobre.ofrenda},${sobre.otro},${total.toFixed(2)}`;
      }).join('\n');

      const totales = calcularTotales();
      const totalesRow = `\n,"TOTALES",${totales.diezmo.toFixed(2)},${totales.ofrenda.toFixed(2)},${totales.otro.toFixed(2)},${totales.total.toFixed(2)}`;

      const csvContent = headers + rows + totalesRow;
      const fileName = `diezmos_ofrendas_${new Date().toISOString().split('T')[0]}.csv`;
      
      // Usar tipo 'any' para evitar errores de TypeScript
      const fs = FileSystem as any;
      const fileUri = (fs.documentDirectory || fs.cacheDirectory) + fileName;

      await FileSystem.writeAsStringAsync(fileUri, csvContent);

      const sharingAvailable = await Sharing.isAvailableAsync();
      if (sharingAvailable) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        Alert.alert('Éxito', `Archivo guardado en: ${fileName}`);
      }
    } catch (error) {
      console.error('Error exportando CSV:', error);
      Alert.alert('Error', 'No se pudo exportar el archivo');
    }
  };

  return {
    // Estado
    sobres,
    cargando,
    refreshing,
    procesando,
    
    // Acciones
    cargarSobres,
    onRefresh,
    procesarImagen,
    actualizarSobre,
    eliminarSobre,
    exportarCSV,
    calcularTotales,
    
    // Setters (para estados locales)
    setProcesando,
  };
};