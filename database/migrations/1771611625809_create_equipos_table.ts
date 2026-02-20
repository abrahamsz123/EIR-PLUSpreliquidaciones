import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'equipos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      
      // Relaciones (Foreign Keys)
      table.integer('bl_master_id').unsigned().references('id').inTable('bl_masters').onDelete('CASCADE')
      table.integer('bl_house_id').unsigned().references('id').inTable('bl_houses').nullable() // Puede ser nulo inicialmente
      table.integer('tipo_equipo_id').unsigned().references('id').inTable('tipo_equipos')
      table.integer('usuario_id').unsigned().references('id').inTable('usuarios')

      // Datos del Equipo (Fiel a tus fotos y diseño)
      table.string('codigo_equipo').notNullable() // El código de 4 letras y 7 números
      table.date('facturado_at').nullable() // Fecha de facturación
      table.integer('dias_extra').defaultTo(0) // dias_extra integer [default: 0]
      table.string('status').defaultTo('Creado') // status [default: 'Creado']
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}