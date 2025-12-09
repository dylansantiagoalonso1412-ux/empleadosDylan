import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator, TouchableOpacity, FlatList, SafeAreaView, Alert } from 'react-native';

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

const API_BASE = 'http://192.168.1.8:1000/api';

const AREAS = ["OFICINA", "PRODUCCION", "INVENTARIO"];
const TURNOS = ["MATUTINO", "VESPERTINO", "NOCTURNO", "MIXTO"];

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
  content: {
    padding: 16,
  },
  formContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    marginBottom: 12,
  },
  pickerButton: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: '#111827',
  },
  pickerPlaceholder: {
    fontSize: 16,
    color: '#9ca3af',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  buttonDanger: {
    backgroundColor: '#dc2626',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  buttonSuccess: {
    backgroundColor: '#16a34a',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
  },
  itemContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  itemText: {
    fontSize: 16,
    marginBottom: 4,
  },
  itemSubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    padding: 8,
    borderRadius: 4,
  },
  editButton: {
    backgroundColor: '#3b82f6',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  pickerOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  pickerOptionText: {
    fontSize: 16,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
});

const EmpleadoCRUD: React.FC = () => {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEmpleado, setEditingEmpleado] = useState<Empleado | null>(null);
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const [showTurnoPicker, setShowTurnoPicker] = useState(false);
  
  // Form fields
  const [nombre, setNombre] = useState('');
  const [apellido_p, setApellido_p] = useState('');
  const [apellido_m, setApellido_m] = useState('');
  const [area, setArea] = useState('');
  const [turno, setTurno] = useState('');
  const [salariodiario, setSalariodiario] = useState('');

  useEffect(() => {
    fetchEmpleados();
  }, []);

  const fetchEmpleados = async () => {
    try {
      const response = await fetch(`${API_BASE}/empleados`);
      const data = await response.json();
      setEmpleados(data.empleados || []);
    } catch (error) {
      console.error('Error fetching empleados:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNombre('');
    setApellido_p('');
    setApellido_m('');
    setArea('');
    setTurno('');
    setSalariodiario('');
    setEditingEmpleado(null);
  };

  const handleSubmit = async () => {
    if (!nombre || !apellido_p || !apellido_m || !area || !turno || !salariodiario) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      const empleadoData = {
        nombre,
        apellido_p,
        apellido_m,
        area,
        turno,
        salariodiario: parseFloat(salariodiario),
        activo: true
      };

      let response;
      if (editingEmpleado) {
        response = await fetch(`${API_BASE}/empleados/${editingEmpleado.id_empleado}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(empleadoData)
        });
      } else {
        response = await fetch(`${API_BASE}/empleados`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(empleadoData)
        });
      }

      if (response.ok) {
        Alert.alert('Éxito', editingEmpleado ? 'Empleado actualizado' : 'Empleado creado');
        resetForm();
        setShowForm(false);
        fetchEmpleados();
      } else {
        throw new Error('Error al guardar');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el empleado');
    }
  };

  const handleEdit = (empleado: Empleado) => {
    setEditingEmpleado(empleado);
    setNombre(empleado.nombre);
    setApellido_p(empleado.apellido_p);
    setApellido_m(empleado.apellido_m);
    setArea(empleado.area);
    setTurno(empleado.turno);
    setSalariodiario(empleado.salariodiario.toString());
    setShowForm(true);
  };

  const handleDelete = (empleado: Empleado) => {
    Alert.alert(
      'Confirmar',
      `¿Eliminar a ${empleado.nombre} ${empleado.apellido_p}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_BASE}/empleados/${empleado.id_empleado}`, {
                method: 'DELETE'
              });
              if (response.ok) {
                Alert.alert('Éxito', 'Empleado eliminado');
                fetchEmpleados();
              } else {
                throw new Error('Error al eliminar');
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el empleado');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={{marginTop: 8, color: '#6b7280'}}>Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Gestión de Empleados</Text>
      </View>

      <View style={styles.content}>
        {/* Add Button */}
        <TouchableOpacity 
          style={styles.buttonSuccess} 
          onPress={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Text style={styles.buttonText}>Agregar Nuevo Empleado</Text>
        </TouchableOpacity>

        {/* Form */}
        {showForm && (
          <View style={styles.formContainer}>
            <TextInput
              style={styles.input}
              placeholder="Nombre"
              value={nombre}
              onChangeText={setNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Apellido Paterno"
              value={apellido_p}
              onChangeText={setApellido_p}
            />
            <TextInput
              style={styles.input}
              placeholder="Apellido Materno"
              value={apellido_m}
              onChangeText={setApellido_m}
            />
            
            {/* Area Picker */}
            <View style={styles.pickerContainer}>
              <TouchableOpacity 
                style={styles.pickerButton}
                onPress={() => setShowAreaPicker(true)}
              >
                <Text style={area ? styles.pickerText : styles.pickerPlaceholder}>
                  {area || 'Seleccionar área'}
                </Text>
                <Text style={styles.pickerText}>▼</Text>
              </TouchableOpacity>
            </View>

            {/* Turno Picker */}
            <View style={styles.pickerContainer}>
              <TouchableOpacity 
                style={styles.pickerButton}
                onPress={() => setShowTurnoPicker(true)}
              >
                <Text style={turno ? styles.pickerText : styles.pickerPlaceholder}>
                  {turno || 'Seleccionar turno'}
                </Text>
                <Text style={styles.pickerText}>▼</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Salario Diario"
              value={salariodiario}
              onChangeText={setSalariodiario}
              keyboardType="numeric"
            />

            <View style={{flexDirection: 'row', gap: 8}}>
              <TouchableOpacity style={[styles.button, {flex: 1}]} onPress={handleSubmit}>
                <Text style={styles.buttonText}>
                  {editingEmpleado ? 'Actualizar' : 'Guardar'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.buttonDanger, {flex: 1}]} 
                onPress={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                <Text style={styles.buttonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* List */}
        <View style={styles.listContainer}>
          <FlatList
            data={empleados}
            keyExtractor={(item) => item.id_empleado.toString()}
            renderItem={({ item }) => (
              <View style={styles.itemContainer}>
                <Text style={styles.itemText}>
                  {item.nombre} {item.apellido_p} {item.apellido_m}
                </Text>
                <Text style={styles.itemSubtext}>
                  Área: {item.area} | Turno: {item.turno}
                </Text>
                <Text style={styles.itemSubtext}>
                  Salario: ${item.salariodiario}
                </Text>
                <View style={styles.actionsContainer}>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => handleEdit(item)}
                  >
                    <Text style={styles.actionButtonText}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(item)}
                  >
                    <Text style={styles.actionButtonText}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      </View>

      {/* Area Picker Modal */}
      {showAreaPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seleccionar Área</Text>
            {AREAS.map((areaOption) => (
              <TouchableOpacity
                key={areaOption}
                style={styles.pickerOption}
                onPress={() => {
                  setArea(areaOption);
                  setShowAreaPicker(false);
                }}
              >
                <Text style={styles.pickerOptionText}>{areaOption}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.pickerOption, {backgroundColor: '#f3f4f6'}]}
              onPress={() => setShowAreaPicker(false)}
            >
              <Text style={styles.pickerOptionText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Turno Picker Modal */}
      {showTurnoPicker && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seleccionar Turno</Text>
            {TURNOS.map((turnoOption) => (
              <TouchableOpacity
                key={turnoOption}
                style={styles.pickerOption}
                onPress={() => {
                  setTurno(turnoOption);
                  setShowTurnoPicker(false);
                }}
              >
                <Text style={styles.pickerOptionText}>{turnoOption}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.pickerOption, {backgroundColor: '#f3f4f6'}]}
              onPress={() => setShowTurnoPicker(false)}
            >
              <Text style={styles.pickerOptionText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default EmpleadoCRUD;
