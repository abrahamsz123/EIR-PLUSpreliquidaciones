import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bl_masters'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      
      // Relaciones (Foreign Keys)
      table
        .integer('viaje_id')
        .unsigned()
        .references('id')
        .inTable('viajes')
        .onDelete('CASCADE') // Si se borra el viaje, se borra el Master

      table
        .integer('usuario_id')
        .unsigned()
        .references('id')
        .inTable('usuarios')

      table
        .integer('embarcador_id')
        .unsigned()
        .references('id')
        .inTable('entidades')

      table
        .integer('consignatario_id')
        .unsigned()
        .references('id')
        .inTable('entidades')

      // Datos del BL
      table.string('codigo_bl').notNullable() // codigo_bl varchar
      table.string('puerto_embarque') // puerto_embarque varchar
      table.date('fecha_atraque') // fecha_atraque date
      table.date('fecha_fin_operaciones') // fecha_fin_operaciones date
      table.string('referencia') // referencia varchar
      table.string('status').defaultTo('Creado') // status varchar [default: 'Creado']
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}