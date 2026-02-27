import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    // 1. Modificamos la tabla de BL Master
    this.schema.alterTable('bl_masters', (table) => {
      // Eliminamos la columna de texto viejo
      table.dropColumn('puerto_embarque')
      
      // Añadimos la relación formal con la tabla puertos
      table
        .integer('puerto_embarque_id')
        .unsigned()
        .references('id')
        .inTable('puertos')
        .onDelete('CASCADE') // Si se borra el puerto, se borra la relación
        .after('codigo_bl')   // Lo posicionamos para que el orden sea limpio
    })

    // 2. Modificamos la tabla de BL House
    this.schema.alterTable('bl_houses', (table) => {
      // Repetimos el proceso para la tabla de houses
      table.dropColumn('puerto_embarque')
      
      table
        .integer('puerto_embarque_id')
        .unsigned()
        .references('id')
        .inTable('puertos')
        .onDelete('CASCADE')
        .after('codigo_bl')
    })
  }

  async down() {
    // Revertimos los cambios por si necesitas volver atrás
    this.schema.alterTable('bl_masters', (table) => {
      table.dropColumn('puerto_embarque_id')
      table.string('puerto_embarque').nullable()
    })

    this.schema.alterTable('bl_houses', (table) => {
      table.dropColumn('puerto_embarque_id')
      table.string('puerto_embarque').nullable()
    })
  }
}