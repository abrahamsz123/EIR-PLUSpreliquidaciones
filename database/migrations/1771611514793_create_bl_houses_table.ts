import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bl_houses'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      
      // Relaciones (Foreign Keys)
      table.integer('bl_master_id').unsigned().references('id').inTable('bl_masters').onDelete('CASCADE')
      table.integer('usuario_id').unsigned().references('id').inTable('usuarios')
      
      // Las 3 entidades (Embarcador, Consignatario, Consolidador) apuntan a la tabla 'entidades'
      table.integer('embarcador_id').unsigned().references('id').inTable('entidades')
      table.integer('consignatario_id').unsigned().references('id').inTable('entidades')
      table.integer('consolidador_id').unsigned().references('id').inTable('entidades')

      // Datos del BL House (Fiel a tus fotos)
      table.string('codigo_bl').notNullable() // Codigo BL*
      table.string('puerto_embarque') // Puerto Embarque* (Heredado)
      table.date('fecha_atraque') // Fecha de Atraque*
      table.date('fecha_fin_operaciones') // Fecha Fin de Operaciones*
      table.string('referencia') // Referencia
      table.string('status').defaultTo('Creado') // status [default: 'Creado']
      table.string('condicion_pago') // condicion_pago varchar
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}