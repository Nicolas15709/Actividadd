
var express = require('express');
var app = express();

// Tu configuración actual...

const express = require('express');
const methodOverride = require('method-override');
const session = require('express-session');
const flash = require('connect-flash');
const { body, validationResult } = require('express-validator');

const app = express();

// Configuración de middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(session({
  secret: 'tu-secreto-aqui',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 60000 * 60 } // 1 hora
}));
app.use(flash());

// Middleware para pasar mensajes flash a todas las vistas
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

app.set('view engine', 'ejs');
app.set('views', './views');

// Simulando base de datos (reemplaza con tu DB real)
let proyectos = [
  { id: 1, grupo: 'Grupo Alpha', titulo: 'Sistema de Inventario', calificacion: '8.5' },
  { id: 2, grupo: 'Grupo Beta', titulo: 'App Móvil de Ventas', calificacion: '9.0' },
  { id: 3, grupo: 'Grupo Gamma', titulo: 'Portal Web Corporativo', calificacion: '7.5' }
];
let nextId = 4;

// Validaciones
const proyectoValidation = [
  body('grupo')
    .trim()
    .notEmpty()
    .withMessage('El grupo es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El grupo debe tener entre 2 y 100 caracteres'),
  
  body('titulo')
    .trim()
    .notEmpty()
    .withMessage('El título es obligatorio')
    .isLength({ min: 5, max: 200 })
    .withMessage('El título debe tener entre 5 y 200 caracteres'),
  
  body('calificacion')
    .isFloat({ min: 1, max: 10 })
    .withMessage('La calificación debe estar entre 1 y 10')
];

// Función auxiliar para manejar errores de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg);
    req.flash('error', errorMessages);
    return res.redirect('back');
  }
  next();
};

// RUTAS

// Mostrar todos los proyectos
app.get('/', (req, res) => {
  res.render('index', { 
    proyectos,
    title: 'Lista de Proyectos'
  });
});

// Mostrar formulario para nuevo proyecto
app.get('/nuevo', (req, res) => {
  res.render('nuevo', {
    title: 'Nuevo Proyecto',
    proyecto: {} // Para manejar datos en caso de error
  });
});

// Crear nuevo proyecto
app.post('/nuevo', 
  proyectoValidation,
  handleValidationErrors,
  (req, res) => {
    try {
      const { grupo, titulo, calificacion } = req.body;
      
      // Verificar si ya existe un proyecto con el mismo título
      const proyectoExistente = proyectos.find(p => 
        p.titulo.toLowerCase() === titulo.trim().toLowerCase()
      );
      
      if (proyectoExistente) {
        req.flash('error', 'Ya existe un proyecto con ese título');
        return res.redirect('/nuevo');
      }
      
      const nuevoProyecto = {
        id: nextId++,
        grupo: grupo.trim(),
        titulo: titulo.trim(),
        calificacion: parseFloat(calificacion).toFixed(1)
      };
      
      proyectos.push(nuevoProyecto);
      req.flash('success', `Proyecto "${titulo}" creado exitosamente`);
      res.redirect('/');
      
    } catch (error) {
      console.error('Error al crear proyecto:', error);
      req.flash('error', 'Error interno del servidor');
      res.redirect('/nuevo');
    }
  }
);

// Mostrar formulario de edición
app.get('/editar/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const proyecto = proyectos.find(p => p.id === id);
    
    if (!proyecto) {
      req.flash('error', 'Proyecto no encontrado');
      return res.redirect('/');
    }
    
    res.render('editar', { 
      proyecto,
      title: `Editar: ${proyecto.titulo}`
    });
    
  } catch (error) {
    console.error('Error al obtener proyecto:', error);
    req.flash('error', 'Error interno del servidor');
    res.redirect('/');
  }
});

// Actualizar proyecto
app.post('/editar/:id',
  proyectoValidation,
  handleValidationErrors,
  (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { grupo, titulo, calificacion } = req.body;
      
      const proyectoIndex = proyectos.findIndex(p => p.id === id);
      
      if (proyectoIndex === -1) {
        req.flash('error', 'Proyecto no encontrado');
        return res.redirect('/');
      }
      
      // Verificar título duplicado (excluyendo el proyecto actual)
      const tituloExistente = proyectos.find(p => 
        p.id !== id && p.titulo.toLowerCase() === titulo.trim().toLowerCase()
      );
      
      if (tituloExistente) {
        req.flash('error', 'Ya existe otro proyecto con ese título');
        return res.redirect(`/editar/${id}`);
      }
      
      // Actualizar proyecto
      proyectos[proyectoIndex] = {
        ...proyectos[proyectoIndex],
        grupo: grupo.trim(),
        titulo: titulo.trim(),
        calificacion: parseFloat(calificacion).toFixed(1)
      };
      
      req.flash('success', `Proyecto "${titulo}" actualizado exitosamente`);
      res.redirect('/');
      
    } catch (error) {
      console.error('Error al actualizar proyecto:', error);
      req.flash('error', 'Error interno del servidor');
      res.redirect('/');
    }
  }
);

// Eliminar proyecto
app.delete('/eliminar/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const proyectoIndex = proyectos.findIndex(p => p.id === id);
    
    if (proyectoIndex === -1) {
      req.flash('error', 'Proyecto no encontrado');
      return res.redirect('/');
    }
    
    const proyectoEliminado = proyectos[proyectoIndex];
    proyectos.splice(proyectoIndex, 1);
    
    req.flash('success', `Proyecto "${proyectoEliminado.titulo}" eliminado exitosamente`);
    res.redirect('/');
    
  } catch (error) {
    console.error('Error al eliminar proyecto:', error);
    req.flash('error', 'Error interno del servidor');
    res.redirect('/');
  }
});

// Ruta POST alternativa para eliminar (para compatibilidad)
app.post('/eliminar/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const proyectoIndex = proyectos.findIndex(p => p.id === id);
    
    if (proyectoIndex === -1) {
      req.flash('error', 'Proyecto no encontrado');
      return res.redirect('/');
    }
    
    const proyectoEliminado = proyectos[proyectoIndex];
    proyectos.splice(proyectoIndex, 1);
    
    req.flash('success', `Proyecto "${proyectoEliminado.titulo}" eliminado exitosamente`);
    res.redirect('/');
    
  } catch (error) {
    console.error('Error al eliminar proyecto:', error);
    req.flash('error', 'Error interno del servidor');
    res.redirect('/');
  }
});

// API REST para obtener proyectos (opcional)
app.get('/api/proyectos', (req, res) => {
  res.json({
    success: true,
    data: proyectos,
    total: proyectos.length
  });
});

// API para obtener un proyecto específico
app.get('/api/proyectos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const proyecto = proyectos.find(p => p.id === id);
  
  if (!proyecto) {
    return res.status(404).json({
      success: false,
      message: 'Proyecto no encontrado'
    });
  }
  
  res.json({
    success: true,
    data: proyecto
  });
});

// Middleware para manejar rutas no encontradas
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Página no encontrada',
    url: req.originalUrl
  });
});

// Middleware para manejar errores globales
app.use((error, req, res, next) => {
  console.error('Error global:', error);
  res.status(500).render('error', {
    title: 'Error del servidor',
    error: process.env.NODE_ENV === 'development' ? error : {}
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`📊 Dashboard disponible en http://localhost:${PORT}`);
  console.log(`➕ Nuevo proyecto en http://localhost:${PORT}/nuevo`);
});

module.exports = app;