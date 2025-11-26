// hooks/useCamera.tsx
import { useState, useRef } from 'react';
import { Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';

export const useCamera = (onImageCaptured: (uri: string) => Promise<void>) => {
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
    // Si ya tiene permisos, abrir cámara
    if (permission?.granted) {
      setMostrarCamara(true);
      return;
    }

    // Si nunca ha pedido permisos, mostrar explicación primero
    if (permission && !permission.granted && permission.canAskAgain) {
      Alert.alert(
        '📸 Permiso de Cámara',
        'Esta aplicación necesita acceso a tu cámara para escanear los sobres de diezmos y ofrendas.\n\n¿Deseas permitir el acceso?',
        [
          {
            text: 'No, gracias',
            style: 'cancel',
          },
          {
            text: 'Sí, permitir',
            onPress: async () => {
              const result = await requestPermission();
              if (result.granted) {
                setMostrarCamara(true);
              } else {
                Alert.alert(
                  '❌ Permiso Denegado',
                  'No podrás escanear sobres sin acceso a la cámara. Puedes cambiar esto en la configuración de tu dispositivo.'
                );
              }
            },
          },
        ]
      );
    } else {
      // Si ya rechazó antes, pedir directamente
      const result = await requestPermission();
      if (result.granted) {
        setMostrarCamara(true);
      } else {
        Alert.alert(
          '⚙️ Permiso Denegado',
          'Para usar la cámara, debes habilitar los permisos en la configuración de tu dispositivo:\n\n1. Ve a Configuración\n2. Busca esta app\n3. Activa el permiso de Cámara',
          [
            { text: 'Entendido', style: 'cancel' },
          ]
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
          await onImageCaptured(foto.uri);
        }
      } catch (error) {
        Alert.alert('❌ Error', 'No se pudo tomar la foto. Intenta nuevamente.');
      } finally {
        setProcesando(false);
      }
    }
  };

  const seleccionarImagen = async (): Promise<void> => {
    try {
      // Pedir permisos de galería primero
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          '📷 Permiso de Galería',
          'Necesitamos acceso a tus fotos para seleccionar imágenes de sobres.\n\n¿Deseas permitir el acceso?',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Ir a Configuración',
              onPress: () => {
                Alert.alert(
                  '⚙️ Instrucciones',
                  '1. Ve a Configuración\n2. Busca esta app\n3. Activa el permiso de Fotos'
                );
              },
            },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled) {
        setProcesando(true);
        await onImageCaptured(result.assets[0].uri);
        setProcesando(false);
      }
    } catch (error) {
      Alert.alert('❌ Error', 'No se pudo seleccionar la imagen. Intenta nuevamente.');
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