import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Entidad from '#models/entidad'

export default class DireccionFiscal extends BaseModel {
  public static table = 'direcciones_fiscales'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'entidad_id' })
  declare entidadId: number

  @column()
  declare estado: string

  @column()
  declare ciudad: string

  @column()
  declare oficina: string

  @column({ columnName: 'codigo_postal' })
  declare codigoPostal: string

  @column()
  declare direccion: string

  @belongsTo(() => Entidad, { foreignKey: 'entidadId' })
  declare entidad: BelongsTo<typeof Entidad>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}