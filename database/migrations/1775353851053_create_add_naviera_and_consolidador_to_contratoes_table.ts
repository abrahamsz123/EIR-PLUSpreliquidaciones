import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'contratos'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // 1. Agregamos la relación con Navieras
      table.integer('naviera_id').unsigned().references('id').inTable('navieras').onDelete('SET NULL').nullable().after('id')
      
      // 2. Agregamos la relación con Entidades (para el Consolidador)
      table.integer('consolidador_id').unsigned().references('id').inTable('entidades').onDelete('SET NULL').nullable().after('naviera_id')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      // Revertimos los cambios si es necesario
      table.dropColumn('naviera_id')
      table.dropColumn('consolidador_id')
    })
  }
}