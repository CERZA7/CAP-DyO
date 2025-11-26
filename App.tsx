// App.tsx
import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { CameraView } from 'expo-camera'; 
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';

// Hooks personalizados
import { useSobres } from './hooks/useSobres';
import { useCamera } from './hooks/useCamera';

const { width } = Dimensions.get('window');

export default function App() {
  // Hook de sobres (toda la lógica de datos)
  const {
    sobres,
    cargando,
    refreshing,
    onRefresh,
    actualizarSobre,
    eliminarSobre,
    exportarCSV,
    calcularTotales,
    procesarImagen,
  } = useSobres();

  // Hook de cámara (toda la lógica de cámara)
  const {
    mostrarCamara,
    procesando,
    setCamara,
    solicitarPermisosCamara,
    tomarFoto,
    seleccionarImagen,
    cerrarCamara,
  } = useCamera(procesarImagen);

  const totales = calcularTotales();

  if (mostrarCamara) {
    return (
      <View style={styles.container}>
        <CameraView
          style={styles.camera}
          facing="back"
          ref={setCamara}
        >
          <View style={styles.cameraOverlay}>
            <TouchableOpacity style={styles.closeButton} onPress={cerrarCamara}>
              <Ionicons name="close" size={32} color="white" />
            </TouchableOpacity>
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.captureButton}
                onPress={tomarFoto}
                disabled={procesando}
              >
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>
            </View>
          </View>
        </CameraView>
      </View>
    );
  }

  // Vista principal - DISEÑO MODERNO Y COLORIDO
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header con gradiente vibrante */}
      <LinearGradient
        colors={['#4f46e5', '#7c3aed', '#db2777']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContainer}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconBox}>
              <Text style={styles.headerIcon}>⛪</Text>
            </View>
            <Text style={styles.headerTitle}>Diezmos y Ofrendas</Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>Gestión inteligente para tu iglesia</Text>
      </LinearGradient>

      {/* Tarjetas de totales con glassmorphism */}
      {sobres.length > 0 && (
        <View style={styles.totalesSection}>
          <View style={styles.totalesRow}>
            {/* Tarjeta Diezmos */}
            <View style={styles.cardWrapper}>
              <LinearGradient
                colors={['rgba(16, 185, 129, 0.9)', 'rgba(5, 150, 105, 0.9)']}
                style={styles.totalCard}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardIconBox}>
                    <Ionicons name="trending-up" size={20} color="white" />
                  </View>
                  <View style={styles.percentBadge}>
                    <Text style={styles.percentText}>+12%</Text>
                  </View>
                </View>
                <Text style={styles.cardLabel}>Diezmos</Text>
                <Text style={styles.cardValue}>${totales.diezmo.toLocaleString()}</Text>
                <Text style={styles.cardSubtext}>{sobres.length} contribuciones</Text>
              </LinearGradient>
            </View>

            {/* Tarjeta Ofrendas */}
            <View style={styles.cardWrapper}>
              <LinearGradient
                colors={['rgba(59, 130, 246, 0.9)', 'rgba(37, 99, 235, 0.9)']}
                style={styles.totalCard}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardIconBox}>
                    <Ionicons name="cash-outline" size={20} color="white" />
                  </View>
                  <View style={styles.percentBadge}>
                    <Text style={styles.percentText}>+8%</Text>
                  </View>
                </View>
                <Text style={styles.cardLabel}>Ofrendas</Text>
                <Text style={styles.cardValue}>${totales.ofrenda.toLocaleString()}</Text>
                <Text style={styles.cardSubtext}>Generales y especiales</Text>
              </LinearGradient>
            </View>
          </View>

          <View style={styles.totalesRow}>
            {/* Tarjeta Otros */}
            <View style={styles.cardWrapper}>
              <LinearGradient
                colors={['rgba(168, 85, 247, 0.9)', 'rgba(147, 51, 234, 0.9)']}
                style={styles.totalCard}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardIconBox}>
                    <Ionicons name="add-circle-outline" size={20} color="white" />
                  </View>
                  <View style={styles.percentBadge}>
                    <Text style={styles.percentText}>+5%</Text>
                  </View>
                </View>
                <Text style={styles.cardLabel}>Otros</Text>
                <Text style={styles.cardValue}>${totales.otro.toLocaleString()}</Text>
                <Text style={styles.cardSubtext}>Donaciones especiales</Text>
              </LinearGradient>
            </View>

            {/* Tarjeta Total - MÁS GRANDE */}
            <View style={styles.cardWrapper}>
              <LinearGradient
                colors={['rgba(79, 70, 229, 0.95)', 'rgba(124, 58, 237, 0.95)']}
                style={styles.totalCard}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardIconBox}>
                    <Ionicons name="people-outline" size={20} color="white" />
                  </View>
                  <View style={styles.percentBadge}>
                    <Text style={styles.percentText}>Total</Text>
                  </View>
                </View>
                <Text style={styles.cardLabel}>TOTAL GENERAL</Text>
                <Text style={[styles.cardValue, { fontSize: 32 }]}>
                  ${totales.total.toLocaleString()}
                </Text>
                <Text style={styles.cardSubtext}>{sobres.length} sobres registrados</Text>
              </LinearGradient>
            </View>
          </View>
        </View>
      )}

      {/* Botones de acción rápida */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.primaryActionButton}
          onPress={solicitarPermisosCamara}
          disabled={procesando}
        >
          <LinearGradient
            colors={['#4f46e5', '#7c3aed']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryActionGradient}
          >
            <Ionicons name="camera" size={22} color="white" />
            <Text style={styles.primaryActionText}>Escanear Sobre</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryActionButton} onPress={seleccionarImagen}>
          <Ionicons name="images-outline" size={20} color="#4f46e5" />
          <Text style={styles.secondaryActionText}>Subir Imagen</Text>
        </TouchableOpacity>

        {sobres.length > 0 && (
          <TouchableOpacity style={styles.secondaryActionButton} onPress={exportarCSV}>
            <Ionicons name="download-outline" size={20} color="#10b981" />
            <Text style={styles.secondaryActionText}>Exportar</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de sobres con diseño moderno */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {cargando ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4f46e5" />
            <Text style={styles.loadingText}>Cargando registros...</Text>
          </View>
        ) : sobres.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📸</Text>
            <Text style={styles.emptyTitle}>Comienza a escanear</Text>
            <Text style={styles.emptyText}>
              Toca el botón de cámara para registrar tu primer sobre
            </Text>
          </View>
        ) : (
          <View style={styles.sobresContainer}>
            <View style={styles.sobresHeader}>
              <Text style={styles.sobresHeaderTitle}>Registros de Hoy</Text>
              <Text style={styles.sobresHeaderSubtitle}>
                Gestiona y edita tus contribuciones
              </Text>
            </View>

            {sobres.map((sobre, index) => (
              <View key={sobre.id} style={styles.sobreCard}>
                <View style={styles.sobreRow}>
                  {/* Número con gradiente */}
                  <LinearGradient colors={['#4f46e5', '#7c3aed']} style={styles.sobreNumber}>
                    <Text style={styles.sobreNumberText}>{index + 1}</Text>
                  </LinearGradient>

                  {/* Info principal */}
                  <View style={styles.sobreInfo}>
                    <TextInput
                      style={styles.sobreNombre}
                      value={sobre.nombre}
                      onChangeText={(text) => actualizarSobre(sobre.id, 'nombre', text)}
                      placeholder="Nombre del miembro"
                      placeholderTextColor="#9ca3af"
                    />
                    <View style={styles.sobreFechaRow}>
                      <Ionicons name="calendar-outline" size={12} color="#6b7280" />
                      <TextInput
                        style={styles.sobreFecha}
                        value={sobre.fecha}
                        onChangeText={(text) => actualizarSobre(sobre.id, 'fecha', text)}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#9ca3af"
                      />
                    </View>
                  </View>

                  {/* Montos en cajas coloridas */}
                  <View style={styles.montosContainer}>
                    <View style={[styles.montoBox, { backgroundColor: '#d1fae5' }]}>
                      <Text style={styles.montoLabel}>Diezmo</Text>
                      <TextInput
                        style={[styles.montoValue, { color: '#059669' }]}
                        value={sobre.diezmo.toString()}
                        onChangeText={(text) => actualizarSobre(sobre.id, 'diezmo', text)}
                        keyboardType="numeric"
                        placeholder="0"
                      />
                    </View>

                    <View style={[styles.montoBox, { backgroundColor: '#dbeafe' }]}>
                      <Text style={styles.montoLabel}>Ofrenda</Text>
                      <TextInput
                        style={[styles.montoValue, { color: '#2563eb' }]}
                        value={sobre.ofrenda.toString()}
                        onChangeText={(text) => actualizarSobre(sobre.id, 'ofrenda', text)}
                        keyboardType="numeric"
                        placeholder="0"
                      />
                    </View>

                    <View style={[styles.montoBox, { backgroundColor: '#ede9fe' }]}>
                      <Text style={styles.montoLabel}>Otro</Text>
                      <TextInput
                        style={[styles.montoValue, { color: '#7c3aed' }]}
                        value={sobre.otro.toString()}
                        onChangeText={(text) => actualizarSobre(sobre.id, 'otro', text)}
                        keyboardType="numeric"
                        placeholder="0"
                      />
                    </View>

                    <LinearGradient
                      colors={['rgba(79, 70, 229, 0.15)', 'rgba(124, 58, 237, 0.15)']}
                      style={[styles.montoBox, styles.totalBox]}
                    >
                      <Text style={styles.montoLabel}>Total</Text>
                      <Text style={[styles.montoValue, styles.totalValue]}>
                        ${(sobre.diezmo + sobre.ofrenda + sobre.otro).toLocaleString()}
                      </Text>
                    </LinearGradient>
                  </View>

                  {/* Acciones */}
                  <View style={styles.sobreActions}>
                    <TouchableOpacity style={styles.editButton}>
                      <Text style={styles.editButtonText}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteIconButton}
                      onPress={() => eliminarSobre(sobre.id)}
                    >
                      <Ionicons name="trash-outline" size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}

            {/* Footer con total */}
            <LinearGradient colors={['#4f46e5', '#7c3aed']} style={styles.footerTotal}>
              <View style={styles.footerTotalLeft}>
                <Text style={styles.footerTotalLabel}>Total del Período</Text>
                <Text style={styles.footerTotalValue}>${totales.total.toLocaleString()}</Text>
              </View>
              <TouchableOpacity style={styles.footerButton} onPress={exportarCSV}>
                <Ionicons name="download-outline" size={18} color="#4f46e5" />
                <Text style={styles.footerButtonText}>Exportar Reporte</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}
      </ScrollView>

      {procesando && (
        <View style={styles.procesandoOverlay}>
          <ActivityIndicator size="large" color="white" />
          <Text style={styles.procesandoText}>Procesando imagen...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIcon: {
    fontSize: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    marginLeft: 60,
  },
  totalesSection: {
    marginTop: -40,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  totalesRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  cardWrapper: {
    flex: 1,
  },
  totalCard: {
    padding: 20,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIconBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  percentText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
  },
  cardLabel: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardValue: {
    color: 'white',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  cardSubtext: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  primaryActionButton: {
    flex: 2,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 18,
  },
  primaryActionText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
  secondaryActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'white',
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  secondaryActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 24,
  },
  sobresContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  sobresHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#fafbfc',
  },
  sobresHeaderTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  sobresHeaderSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  sobreCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  sobreRow: {
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
    gap: 16,
  },
  sobreNumber: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  sobreNumberText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sobreInfo: {
    flex: 1,
  },
  sobreNombre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  sobreFechaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sobreFecha: {
    fontSize: 13,
    color: '#6b7280',
  },
  montosContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  montoBox: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 80,
  },
  montoLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
    opacity: 0.8,
  },
  montoValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalBox: {
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  totalValue: {
    fontSize: 22,
    color: '#4f46e5',
  },
  sobreActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    width: 36,
    height: 36,
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 16,
  },
  deleteIconButton: {
    width: 36,
    height: 36,
    backgroundColor: '#fee2e2',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  footerTotalLeft: {
    flex: 1,
  },
  footerTotalLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginBottom: 4,
  },
  footerTotalValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  footerButtonText: {
    color: '#4f46e5',
    fontSize: 15,
    fontWeight: 'bold',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'white',
  },
  procesandoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  procesandoText: {
    marginTop: 16,
    fontSize: 18,
    color: 'white',
    fontWeight: '600',
  },
});