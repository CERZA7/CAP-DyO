// services/visionService.ts
import { OCRResult } from '../types/types';
import * as ImageManipulator from 'expo-image-manipulator';

interface WordPosition {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

class VisionService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.EXPO_PUBLIC_OCR_API_KEY;
    console.log('🔑 OCR API configurada');
  }

  async extraerTextoDeImagen(imagenUri: string): Promise<OCRResult> {
    try {
      console.log('🔵 Iniciando OCR con detección de posición...');

      const imagenComprimida = await this.comprimirImagen(imagenUri);
      const base64Image = await this.convertirImagenABase64(imagenComprimida);

      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          apikey: this.apiKey,
          language: 'spa',
          isOverlayRequired: 'true',
          OCREngine: '2',
          base64Image: `data:image/jpeg;base64,${base64Image}`,
          detectOrientation: 'true',
        }).toString(),
      });

      const data = await response.json();

      if (data.IsErroredOnProcessing) {
        console.error('❌ Error OCR:', data.ErrorMessage);
        throw new Error(data.ErrorMessage.join(', '));
      }

      if (data.ParsedResults && data.ParsedResults.length > 0) {
        const resultado = data.ParsedResults[0];
        const textoCompleto = resultado.ParsedText;
        const lineas = resultado.TextOverlay?.Lines || [];

        console.log('✅ Texto detectado:\n', textoCompleto);

        if (lineas.length > 0) {
          return this.procesarTextoConPosiciones(textoCompleto, lineas);
        } else {
          return this.procesarTextoSimple(textoCompleto);
        }
      }

      console.log('⚠️ No se detectó texto');
      return this.resultadoVacio();
    } catch (error) {
      console.error('❌ Error en OCR:', error);
      throw error;
    }
  }

  private async comprimirImagen(uri: string): Promise<string> {
    try {
      const resultado = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1024 } }],
        {
          compress: 0.7,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );
      return resultado.uri;
    } catch (error) {
      console.error('Error comprimiendo imagen:', error);
      throw error;
    }
  }

  private async convertirImagenABase64(uri: string): Promise<string> {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64data = reader.result as string;
          const base64 = base64data.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error convirtiendo imagen:', error);
      throw error;
    }
  }

  private procesarTextoConPosiciones(texto: string, lineas: any[]): OCRResult {
    console.log('\n🎯 Procesando con posiciones...');

    // Extraer todas las palabras con posiciones
    const palabras: WordPosition[] = [];
    
    for (const linea of lineas) {
      const y = linea.MinTop || 0;
      
      if (linea.Words) {
        for (const palabra of linea.Words) {
          palabras.push({
            text: palabra.WordText || '',
            x: palabra.Left || 0,
            y: y,
            width: palabra.Width || 0,
            height: linea.MaxHeight || 0,
          });
        }
      }
    }

    console.log(`📍 ${palabras.length} palabras detectadas`);

    if (palabras.length === 0) {
      console.log('⚠️ No hay palabras con posición, usando método simple');
      return this.procesarTextoSimple(texto);
    }

    // Imprimir todas las palabras para debug
    console.log('\n📋 Palabras detectadas:');
    palabras.forEach(p => {
      console.log(`  "${p.text}" → X:${p.x}, Y:${p.y}`);
    });

    // Extraer campos
    const fecha = this.extraerFechaPorPosicion(palabras);
    const nombre = this.extraerNombrePorPosicion(palabras);
    const diezmo = this.extraerMontoConEtiqueta(palabras, 'DIEZMO');
    const ofrenda = this.extraerMontoConEtiqueta(palabras, 'OFRENDA');
    const otro = this.extraerOtroConEtiqueta(palabras);

    let confianza = 0;
    if (nombre) confianza += 20;
    if (diezmo > 0) confianza += 20;
    if (ofrenda > 0) confianza += 20;
    if (otro > 0) confianza += 20;
    if (fecha !== new Date().toISOString().split('T')[0]) confianza += 20;

    console.log('\n✅ RESULTADO:', { nombre, diezmo, ofrenda, otro, fecha, confianza });

    return { nombre, diezmo, ofrenda, otro, fecha, confianza };
  }

  private extraerFechaPorPosicion(palabras: WordPosition[]): string {
    console.log('\n📅 Buscando fecha...');
    
    const texto = palabras.map(p => p.text).join(' ');
    const regexFecha = /(\d{1,2})\s*[\/\-]\s*([0-9oOzZ]{1,2})\s*[\/\-]\s*([0-9tT]{4})/;
    const match = texto.match(regexFecha);
    
    if (match) {
      let dia = match[1].padStart(2, '0');
      let mes = match[2].replace(/o/gi, '0').replace(/z/gi, '2');
      let año = match[3].replace(/o/gi, '0').replace(/t/gi, '1');

      if (/^\d+$/.test(mes) && /^\d+$/.test(año)) {
        mes = mes.padStart(2, '0');
        const fechaISO = `${año}-${mes}-${dia}`;
        console.log('✅ Fecha:', fechaISO);
        return fechaISO;
      }
    }

    return new Date().toISOString().split('T')[0];
  }

  private extraerNombrePorPosicion(palabras: WordPosition[]): string {
    console.log('\n👤 Buscando nombre...');
    
    const texto = palabras.map(p => p.text).join(' ');
    const regex = /Nombre[:\s]*([A-Za-zÀ-ÿ_\s]+?)(?:DIEZMO|Pues|$)/i;
    const match = texto.match(regex);
    
    if (match && match[1]) {
      const nombre = match[1]
        .replace(/_/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (nombre.length >= 3) {
        console.log('✅ Nombre:', nombre);
        return nombre;
      }
    }

    return '';
  }

  private extraerMontoConEtiqueta(palabras: WordPosition[], etiqueta: string): number {
    console.log(`\n💰 Buscando ${etiqueta}...`);
    
    // Encontrar la palabra que contiene la etiqueta
    const palabraEtiqueta = palabras.find(p => 
      p.text.toUpperCase().includes(etiqueta)
    );

    if (!palabraEtiqueta) {
      console.log(`⚠️ No se encontró "${etiqueta}"`);
      return 0;
    }

    console.log(`📍 "${etiqueta}" en Y=${palabraEtiqueta.y}, X=${palabraEtiqueta.x}`);

    // Buscar números a la DERECHA de la etiqueta y a la misma altura (±30px)
    const numerosCercanos = palabras.filter(p => {
      const mismaAltura = Math.abs(p.y - palabraEtiqueta.y) <= 30;
      const estaDerecha = p.x > palabraEtiqueta.x;
      return mismaAltura && estaDerecha;
    });

    console.log(`🔍 Palabras cercanas a la derecha:`, numerosCercanos.map(p => p.text));

    // Buscar el primer número válido
    for (const palabra of numerosCercanos) {
      const textoLimpio = palabra.text.replace(/[\$,_]/g, '').trim();
      const numero = parseFloat(textoLimpio);
      
      if (!isNaN(numero) && numero > 0 && numero < 10000) {
        console.log(`✅ ${etiqueta}: $${numero}`);
        return numero;
      }
    }

    console.log(`⚠️ No se encontró número para ${etiqueta}`);
    return 0;
  }

  private extraerOtroConEtiqueta(palabras: WordPosition[]): number {
    console.log('\n📝 Buscando OTRO...');
    
    const palabraEtiqueta = palabras.find(p => 
      /OTRO/i.test(p.text)
    );

    if (!palabraEtiqueta) {
      console.log('⚠️ No se encontró "OTRO"');
      return 0;
    }

    console.log(`📍 "OTRO" en Y=${palabraEtiqueta.y}, X=${palabraEtiqueta.x}`);

    // Buscar a la derecha
    const cercanos = palabras.filter(p => {
      const mismaAltura = Math.abs(p.y - palabraEtiqueta.y) <= 30;
      const estaDerecha = p.x > palabraEtiqueta.x;
      return mismaAltura && estaDerecha;
    });

    console.log(`🔍 Palabras cercanas:`, cercanos.map(p => p.text));

    // Buscar número
    for (const palabra of cercanos) {
      const textoLimpio = palabra.text.replace(/[\$,_]/g, '').trim();
      const numero = parseFloat(textoLimpio);
      
      if (!isNaN(numero) && numero > 0 && numero < 10000) {
        console.log(`✅ OTRO: $${numero}`);
        return numero;
      }
    }

    console.log('📝 OTRO es texto, retornando 0');
    return 0;
  }

  private procesarTextoSimple(texto: string): OCRResult {
    console.log('\n📝 Fallback: procesando sin posiciones...');
    
    const nombre = this.extraerNombreSimple(texto);
    const fecha = this.extraerFechaSimple(texto);
    
    // Buscar números después de las etiquetas
    const diezmoMatch = texto.match(/DIEZMO[:\s_]*[\r\n\s]*\$?\s*(\d+)/i);
    const ofrendaMatch = texto.match(/OFRENDA[:\s_]*[\r\n\s]*\$?\s*(\d+)/i);
    
    const diezmo = diezmoMatch ? parseFloat(diezmoMatch[1]) : 0;
    const ofrenda = ofrendaMatch ? parseFloat(ofrendaMatch[1]) : 0;

    let confianza = 20;
    if (nombre) confianza += 20;
    if (diezmo > 0) confianza += 20;
    if (ofrenda > 0) confianza += 20;

    console.log('✅ Fallback resultado:', { nombre, diezmo, ofrenda, fecha });

    return { nombre, diezmo, ofrenda, otro: 0, fecha, confianza };
  }

  private extraerNombreSimple(texto: string): string {
    const regex = /Nombre[:\s]*([A-Za-zÀ-ÿ_\s]+?)(?:\r?\n|DIEZMO|Pues|$)/i;
    const match = texto.match(regex);
    return match && match[1] ? match[1].replace(/_/g, ' ').replace(/\s+/g, ' ').trim() : '';
  }

  private extraerFechaSimple(texto: string): string {
    const match = texto.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (match) {
      const dia = match[1].padStart(2, '0');
      const mes = match[2].padStart(2, '0');
      const año = match[3];
      return `${año}-${mes}-${dia}`;
    }
    return new Date().toISOString().split('T')[0];
  }

  private resultadoVacio(): OCRResult {
    return {
      nombre: '',
      diezmo: 0,
      ofrenda: 0,
      otro: 0,
      fecha: new Date().toISOString().split('T')[0],
      confianza: 0,
    };
  }
}

export default new VisionService();