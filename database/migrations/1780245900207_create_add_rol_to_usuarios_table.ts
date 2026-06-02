import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'usuarios'

  public async up() {
    // 1. Agregamos la columna 'rol', haciendo que por defecto todos sean 'EMPLEADO'
    this.schema.alterTable(this.tableName, (table) => {
      table.string('rol', 50).notNullable().defaultTo('EMPLEADO')
    })

    // 2. Ejecutamos un script seguro para actualizar específicamente a tu Admin
    this.defer(async (db) => {
      await db.from(this.tableName)
        .where('correo', 'admin@eirplus.com')
        .update({ rol: 'ADMIN' })
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('rol')
    })
  }
}