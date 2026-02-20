import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'condiciones_por_tipo_equipo'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id [pk, increment]

      // Relaciones (Foreign Keys)
      table.integer('bl_house_id').unsigned().references('id').inTable('bl_houses').onDelete('CASCADE')
      table.integer('tipo_equipo_id').unsigned().references('id').inTable('tipo_equipos')
      table.integer('grupo_gastos_id').unsigned().references('id').inTable('grupos_gastos')

      // Montos y Días (Configuración Financiera)
      table.decimal('monto_deposito', 15, 2).defaultTo(0)
      table.decimal('monto_demora_diaria', 15, 2).defaultTo(0)
      table.integer('dias_libres').defaultTo(0)
      table.string('intervalo') // varchar (Ej: Diario, Semanal)
      
      // Seguros y Coberturas
      table.decimal('monto_seguro', 15, 2).defaultTo(0)
      table.decimal('cobertura', 15, 2).defaultTo(0)
      table.decimal('deducible', 15, 2).defaultTo(0)
      
      // Otros cargos
      table.decimal('multa', 15, 2).defaultTo(0)
      table.decimal('recovery_fee', 15, 2).defaultTo(0)
      table.string('codigo_factura') // Para vinculación externa
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}