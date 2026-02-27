import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Entidad extends BaseModel {
  // Definimos explícitamente el nombre de la tabla según tu esquema
  public static table = 'entidades'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nombre: string

  @column({ columnName: 'tipo_persona' })
  declare tipoPersona: string

  @column()
  declare rif: string

  @column({ columnName: 'status_pago' })
  declare statusPago: string

  @column({ columnName: 'contribuyente_especial' })
  declare contribuyenteEspecial: boolean

  @column({ columnName: 'tipo_entidad' })
  declare tipoEntidad: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}