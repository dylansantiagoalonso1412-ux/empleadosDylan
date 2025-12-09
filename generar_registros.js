const { createClient } = require('@supabase/supabase-js');


const TOTAL_EMPLEADOS = 100;
const YEAR = 2025;

// Configuración de Supabase - REEMPLAZA CON TUS VALORES
const SUPABASE_URL = 'https://tnewmaqcqsenpkalgovg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuZXdtYXFjcXNlbnBrYWxnb3ZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMzk3MTcsImV4cCI6MjA4MDgxNTcxN30.stPLU6D029QNJHKU6yGl3YFFFcOGzZQiCJYRJ6Rs3Ts';


const AREAS = ["OFICINA", "PRODUCCION", "INVENTARIO"];
const TURNOS = ["MATUTINO", "VESPERTINO", "NOCTURNO", "MIXTO"];
const STATUS_ASISTENCIA = ["EN_TURNO", "FINALIZADO"];


const NOMBRES = [
  "Juan","Carlos","Luis","Miguel","Jose","Jorge","Felipe","Hector",
  "Marco","Ricardo","Fernando","Pablo","Rafael","Alberto","Andres",
  "Roberto","Eduardo","Cristian","Mario","Diego","Omar","Sergio",
  "Francisco","Adrian","Hernan","Erick","Kevin","Oscar","Manuel",
  "Víctor","Alan","Emilio","Ramiro","Leonardo","Esteban","Bruno",
  "Mauricio","Gustavo","Elías","Tomás",
];


const APELLIDOS = [
  "Hernandez","Martinez","Gomez","Perez","Lopez","Garcia",
  "Rodriguez","Sanchez","Ramirez","Cruz","Torres","Rivera",
  "Gonzalez","Flores","Vargas","Castillo","Ortega","Ruiz",
  "Aguilar","Chavez","Dominguez","Silva","Navarro","Salazar",
  "Mendoza","Ponce","Morales","Soto","Camacho","Cortés",
  "Arias","Palacios","Estrada","Valdez","Montoya","Ramos"
];


const random = arr => arr[Math.floor(Math.random() * arr.length)];


const generarNombreCompleto = () => ({
    nombre: random(NOMBRES),
    apellido_p: random(APELLIDOS),
    apellido_m: random(APELLIDOS)
});


// Inicializar cliente de Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


const generarFechas2025 = () => {
  const fechas = [];
  const inicio = new Date(`${YEAR}-01-01T00:00:00Z`);
  for (let d = 0; d < 365; d++) {
    const cur = new Date(inicio);
    cur.setUTCDate(cur.getUTCDate() + d);
    fechas.push(cur.toISOString().slice(0, 10));
  }
  return fechas;
};


const FECHAS_2025 = generarFechas2025();


// Función para insertar empleados en lotes
const insertarEmpleados = async () => {
    console.log('Insertando empleados...');
    const empleados = [];
    
    for (let i = 1; i <= TOTAL_EMPLEADOS; i++) {
        const n = generarNombreCompleto();
        const area = random(AREAS);
        const turno = random(TURNOS);
        const salario = parseFloat((200 + Math.random() * 350).toFixed(2));
        
        empleados.push({
            nombre: n.nombre,
            apellido_p: n.apellido_p,
            apellido_m: n.apellido_m,
            area: area,
            turno: turno,
            salariodiario: salario,
            activo: true
        });
        
        // Insertar en lotes de 1000
        if (empleados.length === 1000 || i === TOTAL_EMPLEADOS) {
            const { data, error } = await supabase
                .from('empleado')
                .insert(empleados)
                .select('id_empleado');
                
            if (error) {
                console.error('Error insertando empleados:', error);
                throw error;
            }
            
            console.log(`Insertados ${i} de ${TOTAL_EMPLEADOS} empleados`);
            empleados.length = 0; // Vaciar array
        }
    }
};


// Función para insertar asistencias
const insertarAsistencias = async () => {
    console.log('Obteniendo IDs de empleados...');
    const { data: empleados, error } = await supabase
        .from('empleado')
        .select('id_empleado');
        
    if (error) {
        console.error('Error obteniendo empleados:', error);
        throw error;
    }
    
    console.log('Insertando asistencias...');
    let contador = 0;
    
    for (const fecha of FECHAS_2025) {
        const asistencias = [];
        
        for (const empleado of empleados) {
            const entradaMySQL = `${fecha} 08:00:00`;
            const salidaMySQL = `${fecha} 17:00:00`;
            const horas = 9;
            
            asistencias.push({
                fecha: fecha,
                horaentrada: entradaMySQL,
                horasalida: salidaMySQL,
                puntual: true,
                horastrabajadas: horas,
                turno: random(TURNOS),
                estatus: random(STATUS_ASISTENCIA),
                id_empleado: empleado.id_empleado
            });
            
            contador++;
            
            // Insertar en lotes de 1000
            if (asistencias.length === 1000) {
                const { error } = await supabase
                    .from('registroasistencia')
                    .insert(asistencias);
                    
                if (error) {
                    console.error('Error insertando asistencias:', error);
                    throw error;
                }
                
                console.log(`Insertadas ${contador} asistencias`);
                asistencias.length = 0;
            }
        }
        
        // Insertar remaining records for this date
        if (asistencias.length > 0) {
            const { error } = await supabase
            .from('registroasistencia')
            .insert(asistencias);
                
            if (error) {
                console.error('Error insertando asistencias finales:', error);
                throw error;
            }
        }
    }
};


// Función para insertar producciones
const insertarProducciones = async () => {
    console.log('Insertando producciones...');
    const { data: empleados, error } = await supabase
        .from('empleado')
        .select('id_empleado');
        
    if (error) {
        console.error('Error obteniendo empleados:', error);
        throw error;
    }
    
    let contador = 0;
    
    for (const fecha of FECHAS_2025) {
        const producciones = [];
        
        for (const empleado of empleados) {
            producciones.push({
                fecha: fecha,
                turno: random(TURNOS),
                unidadesproducidas: Math.floor(Math.random() * 3000),
                id_empleado: empleado.id_empleado
            });
            
            contador++;
            
            // Insertar en lotes de 1000
            if (producciones.length === 1000) {
                const { error } = await supabase
                    .from('registroproduccion')
                    .insert(producciones);
                    
                if (error) {
                    console.error('Error insertando producciones:', error);
                    throw error;
                }
                
                console.log(`Insertadas ${contador} producciones`);
                producciones.length = 0;
            }
        }
        
        // Insertar remaining records for this date
        if (producciones.length > 0) {
            const { error } = await supabase
            .from('registroproduccion')
            .insert(producciones);
                
            if (error) {
                console.error('Error insertando producciones finales:', error);
                throw error;
            }
        }
    }
};


// Función principal
(async () => {
    try {
        await insertarEmpleados();
        await insertarAsistencias();
        await insertarProducciones();
        console.log("Todos los registros han sido insertados correctamente en Supabase.");
    } catch (error) {
        console.error("Error en el proceso:", error);
    }
})();
