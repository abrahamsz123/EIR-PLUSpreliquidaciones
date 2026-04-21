import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // 1. TRANSFORMACIÓN: Cambiamos la columna existente de DATE a TIMESTAMP
      // El .alter() al final es la clave para que no intente crearla de nuevo, sino modificarla
      table.timestamp('fecha_solicitud', { useTz: true }).alter() 
      
      // 2. TUS COLUMNAS NUEVAS (Mantenemos lo que ya tenías)
      table.integer('usuario_id').unsigned().references('id').inTable('usuarios')
      table.decimal('sub_total', 15, 2).defaultTo(0)
      table.decimal('total_preliquidacion', 15, 2).defaultTo(0) 
      table.decimal('tasa_iva_usada', 5, 2).defaultTo(0.16)
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      // Revertimos a date por si haces rollback
      table.date('fecha_solicitud').alter()
      table.dropColumns('usuario_id', 'sub_total', 'total_preliquidacion', 'tasa_iva_usada')
    })
  }
}