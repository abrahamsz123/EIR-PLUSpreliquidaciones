import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones_equipos'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // IdentificaciónSnapshot
      table.string('codigo_equipo').notNullable() // Ej: ZXCV9638527
      table.string('tipo_equipo_siglas').notNullable() // Ej: 40HQ
      
      // Datos del cálculo de demora
      table.integer('dias_libres').defaultTo(0)
      table.integer('dias_pasados').defaultTo(0)
      table.integer('dias_demora').defaultTo(0)
      table.date('fecha_desde')
      table.date('fecha_hasta')
      table.text('tarifa_snapshot') // Guarda el texto "1-14: $202 / ..."
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns(
        'codigo_equipo', 'tipo_equipo_siglas', 'dias_libres', 
        'dias_pasados', 'dias_demora', 'fecha_desde', 'fecha_hasta', 'tarifa_snapshot'
      )
    })
  }
}