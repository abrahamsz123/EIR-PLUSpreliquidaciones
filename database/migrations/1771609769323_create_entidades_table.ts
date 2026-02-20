import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'entidades'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('nombre').notNullable()
      table.string('tipo_persona') // J, V, E, G
      table.string('rif').unique().notNullable()
      table.string('status_pago') // Ejemplo: Pago Completo
      table.boolean('contribuyente_especial').defaultTo(false)
      table.string('tipo_entidad') // 'Embarcador' o 'Consignatario'
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}