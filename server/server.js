const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = 1000;

// Configuración de Supabase
const SUPABASE_URL = 'https://tnewmaqcqsenpkalgovg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuZXdtYXFjcXNlbnBrYWxnb3ZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMzk3MTcsImV4cCI6MjA4MDgxNTcxN30.stPLU6D029QNJHKU6yGl3YFFFcOGzZQiCJYRJ6Rs3Ts';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Endpoints
app.get('/api/empleados', async (req, res) => {
  try {
    const { page = 1, limit = 50, area, turno } = req.query;
    const offset = (page - 1) * limit;
    
    let query = supabase
      .from('empleado')
      .select('*', { count: 'exact' });
    
    if (area) query = query.eq('area', area);
    if (turno) query = query.eq('turno', turno);
    
    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('id_empleado');
    
    if (error) throw error;
    
    res.json({
      empleados: data,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/asistencias', async (req, res) => {
    try {
        const { page = 1, limit = 50, fecha, id_empleado } = req.query;
        let query = supabase.from('registroasistencia').select('*', { count: 'exact' });
        
        if (fecha) query = query.eq('fecha', fecha);
        if (id_empleado) query = query.eq('id_empleado', id_empleado);
        
        const { data, error, count } = await query
            .range((page - 1) * limit, page * limit - 1)
            .order('fecha');
        
        if (error) throw error;
        
        res.json({
            asistencias: data,
            total: count,
            page: parseInt(page),
            limit: parseInt(limit)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/producciones', async (req, res) => {
    try {
        const { page = 1, limit = 50, fecha, id_empleado } = req.query;
        let query = supabase.from('registroproduccion').select('*', { count: 'exact' });
        
        if (fecha) query = query.eq('fecha', fecha);
        if (id_empleado) query = query.eq('id_empleado', id_empleado);
        
        const { data, error, count } = await query
            .range((page - 1) * limit, page * limit - 1)
            .order('fecha');
        
        if (error) throw error;
        
        res.json({
            producciones: data,
            total: count,
            page: parseInt(page),
            limit: parseInt(limit)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/estadisticas', async (req, res) => {
    try {
        // Estadísticas de empleados por área
        const { data: empleadosPorArea, error: errorArea } = await supabase
            .from('empleado')
            .select('area')
            .then(result => {
                const areas = {};
                result.data.forEach(emp => {
                    areas[emp.area] = (areas[emp.area] || 0) + 1;
                });
                return { data: areas };
            });
        
        // Estadísticas de empleados por turno
        const { data: empleadosPorTurno } = await supabase
            .from('empleado')
            .select('turno')
            .then(result => {
                const turnos = {};
                result.data.forEach(emp => {
                    turnos[emp.turno] = (turnos[emp.turno] || 0) + 1;
                });
                return { data: turnos };
            });
        
        // Total de registros
        const { count: totalEmpleados } = await supabase
            .from('empleado')
            .select('*', { count: 'exact', head: true });
        
        const { count: totalAsistencias } = await supabase
            .from('registroasistencia')
            .select('*', { count: 'exact', head: true });
        
        const { count: totalProducciones } = await supabase
            .from('registroproduccion')
            .select('*', { count: 'exact', head: true });
        
        res.json({
            empleadosPorArea,
            empleadosPorTurno,
            totales: {
                empleados: totalEmpleados,
                asistencias: totalAsistencias,
                producciones: totalProducciones
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CRUD endpoints para empleados
app.post('/api/empleados', async (req, res) => {
  try {
    console.log('POST /api/empleados - Body recibido:', req.body);
    const { nombre, apellido_p, apellido_m, area, turno, salariodiario, activo = true } = req.body;
    
    console.log('Intentando insertar en Supabase...');
    const { data, error } = await supabase
      .from('empleado')
      .insert([{ nombre, apellido_p, apellido_m, area, turno, salariodiario, activo }])
      .select()
      .single();
    
    console.log('Resultado Supabase:', { data, error });
    
    if (error) throw error;
    
    console.log('Empleado creado exitosamente:', data);
    res.json(data);
  } catch (error) {
    console.error('Error en POST /api/empleados:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/empleados/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido_p, apellido_m, area, turno, salariodiario, activo } = req.body;
    
    const { data, error } = await supabase
      .from('empleado')
      .update({ nombre, apellido_p, apellido_m, area, turno, salariodiario, activo })
      .eq('id_empleado', id)
      .select()
      .single();
    
    if (error) throw error;
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/empleados/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('empleado')
      .delete()
      .eq('id_empleado', id);
    
    if (error) throw error;
    
    res.json({ message: 'Empleado eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor corriendo en http://192.168.1.8:${PORT}`);
});
