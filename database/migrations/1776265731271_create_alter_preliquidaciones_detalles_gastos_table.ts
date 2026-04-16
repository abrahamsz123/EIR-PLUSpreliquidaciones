import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones_detalles_gastos'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('tipo_gasto').notNullable() // 'POR_BL' o 'POR_EQUIPO'
      table.decimal('monto_unitario', 15, 2).defaultTo(0)
      table.integer('cantidad').defaultTo(1)
      table.decimal('monto_iva', 15, 2).defaultTo(0)
      table.string('tipo_equipo_siglas') // Para agrupar la Sección 05
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns('tipo_gasto', 'monto_unitario', 'cantidad', 'monto_iva', 'tipo_equipo_siglas')
    })
  }
}