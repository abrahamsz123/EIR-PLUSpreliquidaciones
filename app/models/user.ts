import { BaseModel, column } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import hash from '@adonisjs/core/services/hash'

// 1. Añadimos .use() para entregarle el motor de encriptación correcto
const Authenticatable = compose(
  BaseModel,
  withAuthFinder(() => hash.use(), { 
    uids: ['correo'],
    passwordColumnName: 'contrasena',
  })
)

export default class User extends Authenticatable {
  public static table = 'usuarios' // Tu tabla de pgAdmin

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nombre: string

  @column()
  declare correo: string

  @column()
  declare rol: string

  @column({ serializeAs: null })
  declare contrasena: string

  // NOTA: He borrado el @beforeSave manual porque 'withAuthFinder' 
  // ya lo hace automáticamente por ti.
}