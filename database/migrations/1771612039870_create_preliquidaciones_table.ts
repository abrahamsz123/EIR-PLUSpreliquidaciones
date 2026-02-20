import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      
      // Relación con el BL House
      table
        .integer('bl_house_id')
        .unsigned()
        .references('id')
        .inTable('bl_houses')
        .onDelete('CASCADE')

      // Datos de Control
      table.string('numero_control')
      table.date('fecha_solicitud')
      table.date('fecha_devolucion')
      table.string('status')
      
      // Datos de Pago/Facturación
      table.string('num_factura')
      table.string('num_transferencia')
      table.date('fecha_pago')
      table.string('num_factura_dhl')
      
      // Lógica Monetaria
      table.string('moneda') // Bs o $
      table.decimal('tasa_cambio', 15, 4) // Usamos 4 decimales para tasas BCV
      
      // Totales Fiscales
      table.decimal('base_imponible_total', 15, 2).defaultTo(0)
      table.decimal('monto_exento_total', 15, 2).defaultTo(0)
      table.decimal('iva_total', 15, 2).defaultTo(0)
      table.decimal('total_general', 15, 2).defaultTo(0)
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}