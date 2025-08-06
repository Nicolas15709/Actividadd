'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Proyectos', [
      {
        grupo: 'Grupo 1',
        titulo: 'Sistema de Control Escolar',
        calificacion: 9.5,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        grupo: 'Grupo 2',
        titulo: 'App de Recetas Saludables',
        calificacion: 8.0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Proyectos', null, {});
  }
};
