import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';

interface Empleado {
  id_empleado: number;
  nombre: string;
  apellido_p: string;
  apellido_m: string;
  area: string;
  turno: string;
  salariodiario: number;
  activo: boolean;
}

interface Asistencia {
  id: number;
  fecha: string;
  horaentrada: string;
  horasalida: string;
  puntual: boolean;
  horastrabajadas: number;
  turno: string;
  estatus: string;
  id_empleado: number;
}

interface Produccion {
  id: number;
  fecha: string;
  turno: string;
  unidadesproducidas: number;
  id_empleado: number;
}

interface Estadisticas {
  empleadosPorArea: Record<string, number>;
  empleadosPorTurno: Record<string, number>;
  totales: {
    empleados: number;
    asistencias: number;
    producciones: number;
  };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#2563eb',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  statCardGreen: {
    backgroundColor: '#10b981',
  },
  statCardYellow: {
    backgroundColor: '#f59e0b',
  },
  statCardPurple: {
    backgroundColor: '#8b5cf6',
  },
  statTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  statValue: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabContainer: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  tabNav: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#2563eb',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    textAlign: 'center',
  },
  tabButtonTextActive: {
    color: '#2563eb',
  },
  filterContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 6,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  tableHeader: {
    backgroundColor: '#f9fafb',
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tableCell: {
    fontSize: 14,
    color: '#111827',
    flex: 1,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    gap: 8,
  },
  paginationButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  paginationButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  paginationButtonText: {
    color: '#111827',
  },
  paginationButtonTextActive: {
    color: 'white',
  },
});

const API_BASE = 'http://192.168.1.8:1000/api';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'empleados' | 'asistencias' | 'producciones'>('empleados');
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
  const [producciones, setProducciones] = useState<Produccion[]>([]);
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Filtros
  const [filtroArea, setFiltroArea] = useState('');
  const [filtroTurno, setFiltroTurno] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroIdEmpleado, setFiltroIdEmpleado] = useState('');

  const fetchEstadisticas = async () => {
    try {
      const response = await fetch(`${API_BASE}/estadisticas`);
      const data = await response.json();
      setEstadisticas(data);
    } catch (error) {
      console.error('Error fetching estadísticas:', error);
    }
  };

  const fetchEmpleados = async (page = 1) => {
    try {
      setLoading(true);
      let url = `${API_BASE}/empleados?page=${page}&limit=50`;
      if (filtroArea) url += `&area=${filtroArea}`;
      if (filtroTurno) url += `&turno=${filtroTurno}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      setEmpleados(data.empleados);
      setTotalPages(Math.ceil(data.total / data.limit));
      setCurrentPage(data.page);
    } catch (error) {
      console.error('Error fetching empleados:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAsistencias = async (page = 1) => {
    try {
      setLoading(true);
      let url = `${API_BASE}/asistencias?page=${page}&limit=50`;
      if (filtroFecha) url += `&fecha=${filtroFecha}`;
      if (filtroIdEmpleado) url += `&id_empleado=${filtroIdEmpleado}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      setAsistencias(data.asistencias);
      setTotalPages(Math.ceil(data.total / data.limit));
      setCurrentPage(data.page);
    } catch (error) {
      console.error('Error fetching asistencias:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducciones = async (page = 1) => {
    try {
      setLoading(true);
      let url = `${API_BASE}/producciones?page=${page}&limit=50`;
      if (filtroFecha) url += `&fecha=${filtroFecha}`;
      if (filtroIdEmpleado) url += `&id_empleado=${filtroIdEmpleado}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      setProducciones(data.producciones);
      setTotalPages(Math.ceil(data.total / data.limit));
      setCurrentPage(data.page);
    } catch (error) {
      console.error('Error fetching producciones:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstadisticas();
    fetchEmpleados();
  }, []);

  useEffect(() => {
    if (activeTab === 'empleados') {
      fetchEmpleados();
    } else if (activeTab === 'asistencias') {
      fetchAsistencias();
    } else if (activeTab === 'producciones') {
      fetchProducciones();
    }
  }, [activeTab]);

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleFilter = () => {
    if (activeTab === 'empleados') {
      fetchEmpleados(1);
    } else if (activeTab === 'asistencias') {
      fetchAsistencias(1);
    } else if (activeTab === 'producciones') {
      fetchProducciones(1);
    }
  };

  const handlePageChange = (page: number) => {
    if (activeTab === 'empleados') {
      fetchEmpleados(page);
    } else if (activeTab === 'asistencias') {
      fetchAsistencias(page);
    } else if (activeTab === 'producciones') {
      fetchProducciones(page);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={[]} // FlatList vacío solo para hacer scroll
        keyExtractor={(item, index) => index.toString()}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerText}>Sistema de Gestión de Empleados</Text>
            </View>

            {/* Estadísticas */}
            {estadisticas && (
              <View style={styles.statsContainer}>
                <View style={[styles.statCard]}>
                  <Text style={styles.statTitle}>Total Empleados</Text>
                  <Text style={styles.statValue}>{estadisticas.totales.empleados}</Text>
                </View>
                <View style={[styles.statCard, styles.statCardGreen]}>
                  <Text style={styles.statTitle}>Total Asistencias</Text>
                  <Text style={styles.statValue}>{estadisticas.totales.asistencias}</Text>
                </View>
                <View style={[styles.statCard, styles.statCardYellow]}>
                  <Text style={styles.statTitle}>Total Producciones</Text>
                  <Text style={styles.statValue}>{estadisticas.totales.producciones}</Text>
                </View>
                <View style={[styles.statCard, styles.statCardPurple]}>
                  <Text style={styles.statTitle}>Promedio Producción</Text>
                  <Text style={styles.statValue}>
                    {estadisticas.totales.empleados > 0 
                      ? Math.round(estadisticas.totales.producciones / estadisticas.totales.empleados)
                      : 0}
                  </Text>
                </View>
              </View>
            )}

            {/* Tabs */}
            <View style={styles.tabContainer}>
              {/* Tab Navigation */}
              <View style={styles.tabNav}>
                <TouchableOpacity
                  onPress={() => handleTabChange('empleados')}
                  style={[styles.tabButton, activeTab === 'empleados' && styles.tabButtonActive]}
                >
                  <Text style={[styles.tabButtonText, activeTab === 'empleados' && styles.tabButtonTextActive]}>
                    Empleados
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleTabChange('asistencias')}
                  style={[styles.tabButton, activeTab === 'asistencias' && styles.tabButtonActive]}
                >
                  <Text style={[styles.tabButtonText, activeTab === 'asistencias' && styles.tabButtonTextActive]}>
                    Asistencias
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleTabChange('producciones')}
                  style={[styles.tabButton, activeTab === 'producciones' && styles.tabButtonActive]}
                >
                  <Text style={[styles.tabButtonText, activeTab === 'producciones' && styles.tabButtonTextActive]}>
                    Producciones
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Filters */}
              <View style={styles.filterContainer}>
                {activeTab === 'empleados' && (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Todas las áreas"
                      value={filtroArea}
                      onChangeText={setFiltroArea}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Todos los turnos"
                      value={filtroTurno}
                      onChangeText={setFiltroTurno}
                    />
                  </>
                )}
                {(activeTab === 'asistencias' || activeTab === 'producciones') && (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Fecha"
                      value={filtroFecha}
                      onChangeText={setFiltroFecha}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="ID Empleado"
                      value={filtroIdEmpleado}
                      onChangeText={setFiltroIdEmpleado}
                      keyboardType="numeric"
                    />
                  </>
                )}
                <TouchableOpacity style={styles.button} onPress={handleFilter}>
                  <Text style={styles.buttonText}>Aplicar Filtros</Text>
                </TouchableOpacity>
              </View>

              {/* Content */}
              <View style={styles.content}>
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text style={{marginTop: 8, color: '#6b7280'}}>Cargando...</Text>
                  </View>
                ) : (
                  <>
                    {/* Empleados Table */}
                    {activeTab === 'empleados' && (
                      <FlatList
                        data={empleados}
                        keyExtractor={(item) => item.id_empleado.toString()}
                        ListHeaderComponent={
                          <View style={styles.tableHeader}>
                            <Text style={styles.tableHeaderText}>ID</Text>
                            <Text style={styles.tableHeaderText}>Nombre</Text>
                            <Text style={styles.tableHeaderText}>Área</Text>
                            <Text style={styles.tableHeaderText}>Turno</Text>
                          </View>
                        }
                        renderItem={({ item }) => (
                          <View style={styles.tableRow}>
                            <Text style={styles.tableCell}>{item.id_empleado}</Text>
                            <Text style={styles.tableCell}>{item.nombre} {item.apellido_p}</Text>
                            <Text style={styles.tableCell}>{item.area}</Text>
                            <Text style={styles.tableCell}>{item.turno}</Text>
                          </View>
                        )}
                        ListFooterComponent={
                          totalPages > 1 ? (
                            <View style={styles.paginationContainer}>
                              <TouchableOpacity
                                onPress={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                style={[styles.paginationButton, currentPage === 1 && {opacity: 0.5}]}
                              >
                                <Text style={styles.paginationButtonText}>Anterior</Text>
                              </TouchableOpacity>
                              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <TouchableOpacity
                                  key={page}
                                  onPress={() => handlePageChange(page)}
                                  style={[
                                    styles.paginationButton,
                                    currentPage === page && styles.paginationButtonActive
                                  ]}
                                >
                                  <Text style={[
                                    styles.paginationButtonText,
                                    currentPage === page && styles.paginationButtonTextActive
                                  ]}>
                                    {page}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                              <TouchableOpacity
                                onPress={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                style={[styles.paginationButton, currentPage === totalPages && {opacity: 0.5}]}
                              >
                                <Text style={styles.paginationButtonText}>Siguiente</Text>
                              </TouchableOpacity>
                            </View>
                          ) : null
                        }
                        scrollEnabled={false} // Desactivar scroll en la FlatList interna
                      />
                    )}

                    {/* Asistencias Table */}
                    {activeTab === 'asistencias' && (
                      <FlatList
                        data={asistencias}
                        keyExtractor={(item) => item.id.toString()}
                        ListHeaderComponent={
                          <View style={styles.tableHeader}>
                            <Text style={styles.tableHeaderText}>ID</Text>
                            <Text style={styles.tableHeaderText}>Fecha</Text>
                            <Text style={styles.tableHeaderText}>Puntual</Text>
                            <Text style={styles.tableHeaderText}>Turno</Text>
                          </View>
                        }
                        renderItem={({ item }) => (
                          <View style={styles.tableRow}>
                            <Text style={styles.tableCell}>{item.id}</Text>
                            <Text style={styles.tableCell}>{item.fecha}</Text>
                            <Text style={styles.tableCell}>{item.puntual ? 'Sí' : 'No'}</Text>
                            <Text style={styles.tableCell}>{item.turno}</Text>
                          </View>
                        )}
                        ListFooterComponent={
                          totalPages > 1 ? (
                            <View style={styles.paginationContainer}>
                              <TouchableOpacity
                                onPress={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                style={[styles.paginationButton, currentPage === 1 && {opacity: 0.5}]}
                              >
                                <Text style={styles.paginationButtonText}>Anterior</Text>
                              </TouchableOpacity>
                              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <TouchableOpacity
                                  key={page}
                                  onPress={() => handlePageChange(page)}
                                  style={[
                                    styles.paginationButton,
                                    currentPage === page && styles.paginationButtonActive
                                  ]}
                                >
                                  <Text style={[
                                    styles.paginationButtonText,
                                    currentPage === page && styles.paginationButtonTextActive
                                  ]}>
                                    {page}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                              <TouchableOpacity
                                onPress={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                style={[styles.paginationButton, currentPage === totalPages && {opacity: 0.5}]}
                              >
                                <Text style={styles.paginationButtonText}>Siguiente</Text>
                              </TouchableOpacity>
                            </View>
                          ) : null
                        }
                        scrollEnabled={false} // Desactivar scroll en la FlatList interna
                      />
                    )}

                    {/* Producciones Table */}
                    {activeTab === 'producciones' && (
                      <FlatList
                        data={producciones}
                        keyExtractor={(item) => item.id.toString()}
                        ListHeaderComponent={
                          <View style={styles.tableHeader}>
                            <Text style={styles.tableHeaderText}>ID</Text>
                            <Text style={styles.tableHeaderText}>Fecha</Text>
                            <Text style={styles.tableHeaderText}>Turno</Text>
                            <Text style={styles.tableHeaderText}>Unidades</Text>
                          </View>
                        }
                        renderItem={({ item }) => (
                          <View style={styles.tableRow}>
                            <Text style={styles.tableCell}>{item.id}</Text>
                            <Text style={styles.tableCell}>{item.fecha}</Text>
                            <Text style={styles.tableCell}>{item.turno}</Text>
                            <Text style={styles.tableCell}>{item.unidadesproducidas}</Text>
                          </View>
                        )}
                        ListFooterComponent={
                          totalPages > 1 ? (
                            <View style={styles.paginationContainer}>
                              <TouchableOpacity
                                onPress={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                style={[styles.paginationButton, currentPage === 1 && {opacity: 0.5}]}
                              >
                                <Text style={styles.paginationButtonText}>Anterior</Text>
                              </TouchableOpacity>
                              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <TouchableOpacity
                                  key={page}
                                  onPress={() => handlePageChange(page)}
                                  style={[
                                    styles.paginationButton,
                                    currentPage === page && styles.paginationButtonActive
                                  ]}
                                >
                                  <Text style={[
                                    styles.paginationButtonText,
                                    currentPage === page && styles.paginationButtonTextActive
                                  ]}>
                                    {page}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                              <TouchableOpacity
                                onPress={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                style={[styles.paginationButton, currentPage === totalPages && {opacity: 0.5}]}
                              >
                                <Text style={styles.paginationButtonText}>Siguiente</Text>
                              </TouchableOpacity>
                            </View>
                          ) : null
                        }
                        scrollEnabled={false} // Desactivar scroll en la FlatList interna
                      />
                    )}
                  </>
                )}
              </View>
            </View>
          </View>
        }
        renderItem={() => null} // No renderizar items para la FlatList principal
      />
    </SafeAreaView>
  );
};

export default App;
