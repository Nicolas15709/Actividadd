const express = require('express');
const router = express.Router();
const { proyecto } = require('../models');
const { body, validationResult } = require('express-validator');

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

// Función auxiliar para manejar errores
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg);
    req.flash('error', errorMessages);
    return res.redirect('back');
  }
  next();
};

// GET / - Mostrar todos los proyectos
router.get('/', async (req, res) => {
  try {
    const proyectos = await proyecto.findAll({
      order: [['id', 'DESC']]
    });
    res.render('index', { 
      proyectos,
      title: 'Lista de Proyectos'
    });
  } catch (error) {
    console.error('Error:', error);
    req.flash('error', 'Error al cargar proyectos');
    res.render('index', { proyectos: [], title: 'Lista de Proyectos' });
  }
});

// GET /nuevo - Mostrar formulario nuevo proyecto
router.get('/nuevo', (req, res) => {
  res.render('nuevo', {
    title: 'Nuevo Proyecto',
    proyecto: {}
  });
});

// POST /nuevo - Crear nuevo proyecto
router.post('/nuevo', 
  proyectoValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { grupo, titulo, calificacion } = req.body;
      
      // Verificar título duplicado
      const proyectoExistente = await proyecto.findOne({
        where: {
          titulo: titulo.trim()
        }
      });
      
      if (proyectoExistente) {
        req.flash('error', 'Ya existe un proyecto con ese título');
        return res.redirect('/nuevo');
      }
      
      await proyecto.create({
        grupo: grupo.trim(),
        titulo: titulo.trim(),
        calificacion: parseFloat(calificacion)
      });
      
      req.flash('success', `Proyecto "${titulo}" creado exitosamente`);
      res.redirect('/');
      
    } catch (error) {
      console.error('Error:', error);
      req.flash('error', 'Error interno del servidor');
      res.redirect('/nuevo');
    }
  }
);

// GET /editar/:id - Mostrar formulario de edición
router.get('/editar/:id', async (req, res) => {
  try {
    const proyectoData = await proyecto.findByPk(req.params.id);
    
    if (!proyectoData) {
      req.flash('error', 'Proyecto no encontrado');
      return res.redirect('/');
    }
    
    res.render('editar', { 
      proyecto: proyectoData,
      title: `Editar: ${proyectoData.titulo}`
    });
    
  } catch (error) {
    console.error('Error:', error);
    req.flash('error', 'Error interno del servidor');
    res.redirect('/');
  }
});

// POST /editar/:id - Actualizar proyecto
router.post('/editar/:id',
  proyectoValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { grupo, titulo, calificacion } = req.body;
      const id = req.params.id;
      
      // Verificar si existe el proyecto
      const proyectoData = await proyecto.findByPk(id);
      if (!proyectoData) {
        req.flash('error', 'Proyecto no encontrado');
        return res.redirect('/');
      }
      
      // Verificar título duplicado (excluyendo el actual)
      const tituloExistente = await proyecto.findOne({
        where: {
          titulo: titulo.trim(),
          id: { [require('sequelize').Op.ne]: id }
        }
      });
      
      if (tituloExistente) {
        req.flash('error', 'Ya existe otro proyecto con ese título');
        return res.redirect(`/editar/${id}`);
      }
      
      // Actualizar
      await proyectoData.update({
        grupo: grupo.trim(),
        titulo: titulo.trim(),
        calificacion: parseFloat(calificacion)
      });
      
      req.flash('success', `Proyecto "${titulo}" actualizado exitosamente`);
      res.redirect('/');
      
    } catch (error) {
      console.error('Error:', error);
      req.flash('error', 'Error interno del servidor');
      res.redirect('/');
    }
  }
);

// DELETE /eliminar/:id - Eliminar proyecto
router.delete('/eliminar/:id', async (req, res) => {
  try {
    const proyectoData = await proyecto.findByPk(req.params.id);
    
    if (!proyectoData) {
      req.flash('error', 'Proyecto no encontrado');
      return res.redirect('/');
    }
    
    const titulo = proyectoData.titulo;
    await proyectoData.destroy();
    
    req.flash('success', `Proyecto "${titulo}" eliminado exitosamente`);
    res.redirect('/');
    
  } catch (error) {
    console.error('Error:', error);
    req.flash('error', 'Error interno del servidor');
    res.redirect('/');
  }
});

// POST /eliminar/:id - Eliminar proyecto (alternativo)
router.post('/eliminar/:id', async (req, res) => {
  try {
    const proyectoData = await proyecto.findByPk(req.params.id);
    
    if (!proyectoData) {
      req.flash('error', 'Proyecto no encontrado');
      return res.redirect('/');
    }
    
    const titulo = proyectoData.titulo;
    await proyectoData.destroy();
    
    req.flash('success', `Proyecto "${titulo}" eliminado exitosamente`);
    res.redirect('/');
    
  } catch (error) {
    console.error('Error:', error);
    req.flash('error', 'Error interno del servidor');
    res.redirect('/');
  }
});

module.exports = router;