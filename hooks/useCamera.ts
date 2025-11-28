// hooks/useCamera.tsx
import { useState, useRef } from 'react';
import { Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import VisionService from '../services/visionService';
import { OCRResult } from '../types/types';

export const useCamera = (
  onImageCaptured: (uri: string, datosOCR?: OCRResult) => Promise<void>
) => {
  const [mostrarCamara, setMostrarCamara] = useState<boolean>(false);
  const [procesando, setProcesando] = useState<boolean>(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const setCamara = (ref: CameraView | null) => {
    if (ref) {
      cameraRef.current = ref;
    }
  };

  const solicitarPermisosCamara = async (): Promise<void> => {
    if (permission?.granted) {
      setMostrarCamara(true);
      return;
    }

    if (permission && !permission.granted && permission.canAskAgain) {
      Alert.alert(
        '📸 Permiso de Cámara',
        'Esta aplicación necesita acceso a tu cámara para escanear los sobres.\n\n¿Deseas permitir el acceso?',
        [
          { text: 'No, gracias', style: 'cancel' },
          {
            text: 'Sí, permitir',
            onPress: async () => {
              const result = await requestPermission();
              if (result.granted) {
                setMostrarCamara(true);
              } else {
                Alert.alert(
                  '❌ Permiso Denegado',
                  'No podrás escanear sobres sin acceso a la cámara.'
                );
              }
            },
          },
        ]
      );
    } else {
      const result = await requestPermission();
      if (result.granted) {
        setMostrarCamara(true);
      } else {
        Alert.alert(
          '⚙️ Permiso Denegado',
          'Ve a Configuración → Esta app → Activar Cámara'
        );
      }
    }
  };

  const tomarFoto = async (): Promise<void> => {
    if (cameraRef.current) {
      setProcesando(true);
      try {
        const foto = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        if (foto) {
          setMostrarCamara(false);

          // Procesar con OCR
          console.log('📸 Foto capturada, procesando con OCR...');
          const datosOCR = await VisionService.extraerTextoDeImagen(foto.uri);

          await onImageCaptured(foto.uri, datosOCR);
        }
      } catch (error) {
        Alert.alert('❌ Error', 'No se pudo tomar la foto');
      } finally {
        setProcesando(false);
      }
    }
  };

  const seleccionarImagen = async (): Promise<void> => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('📷 Permiso de Galería', 'Necesitamos acceso a tus fotos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled) {
        setProcesando(true);

        // Procesar con OCR
        console.log('📷 Imagen seleccionada, procesando con OCR...');
        const datosOCR = await VisionService.extraerTextoDeImagen(result.assets[0].uri);

        await onImageCaptured(result.assets[0].uri, datosOCR);
        setProcesando(false);
      }
    } catch (error) {
      Alert.alert('❌ Error', 'No se pudo seleccionar la imagen');
      setProcesando(false);
    }
  };

  const cerrarCamara = (): void => {
    setMostrarCamara(false);
  };

  return {
    mostrarCamara,
    camara: cameraRef.current,
    procesando,
    setCamara,
    solicitarPermisosCamara,
    tomarFoto,
    seleccionarImagen,
    cerrarCamara,
  };
};