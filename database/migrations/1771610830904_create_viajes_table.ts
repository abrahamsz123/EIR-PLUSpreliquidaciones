import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'viajes'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      
      // Relaciones (Foreign Keys)
      table
        .integer('buque_id')
        .unsigned()
        .references('id')
        .inTable('buques')
        .onDelete('CASCADE')
        
      table
        .integer('naviera_id')
        .unsigned()
        .references('id')
        .inTable('navieras')
        
      table
        .integer('usuario_id')
        .unsigned()
        .references('id')
        .inTable('usuarios')

      // Campos de datos
      table.string('codigo_viaje').notNullable() // codigo_viaje varchar
      table.string('puerto_descarga') // puerto_descarga varchar
      table.date('fecha_atraque') // fecha_atraque date
      table.string('status').defaultTo('Creado') // status varchar [default: 'Creado']
      table.text('referencia') // referencia text
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}