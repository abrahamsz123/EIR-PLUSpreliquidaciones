import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // 1. Renombramos la columna actual para que sea específica
      table.renameColumn('tasa_cambio', 'tasa_dolar')
      
      // 2. Creamos la nueva columna para el euro
      // La ponemos después de la de dólar para que sea ordenado
      table.decimal('tasa_euro', 15, 4).nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      // Revertimos los cambios en caso de error
      table.renameColumn('tasa_dolar', 'tasa_cambio')
      table.dropColumn('tasa_euro')
    })
  }
}