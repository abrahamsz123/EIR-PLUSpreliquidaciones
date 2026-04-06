import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Contrato from '#models/contrato'
import GrupoGasto from '#models/grupo_gasto'
import DetalleGasto from '#models/detalle_gasto'
import CondicionPorTipoEquipo from '#models/condicion_por_tipo_equipo'
import TipoEquipo from '#models/tipo_equipo'

export default class Contrato288Seeder extends BaseSeeder {
  public async run() {
    
    // --- 1. GRUPOS DE GASTOS ---
    const grupoMaerskBL = await GrupoGasto.create({ 
      nombre: 'Gastos Administrativos (Por BL) - Maersk 288' 
    })
    const grupoMaerskEquipo = await GrupoGasto.create({ 
      nombre: 'Gastos Operativos (Por Equipo) - Maersk 288' 
    })

    // --- 2. DETALLES DE GASTOS (Basado en imagen Maersk/DHL) ---
    await DetalleGasto.createMany([
      // Gastos por BL
      { grupoGastosId: grupoMaerskBL.id, concepto: 'Gastos adm Portuarios (GAP)', monto: 54.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoMaerskBL.id, concepto: 'Gasto adm terceros (NVOCC)', monto: 0.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' },
      { grupoGastosId: grupoMaerskBL.id, concepto: 'Tarifa Spot (Origen)', monto: 221.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' }, // <--- NUEVA LÍNEA
    ])

    // --- 3. EL CONTRATO MAESTRO (Maersk ID: 1, DHL ID: 10) ---
    const contrato = await Contrato.create({
      navieraId: 1,           // MAERSK VENEZUELA, C.A.
      consolidadorId: 10,     // DHL GLOBAL FORWARDING DE VENEZUELA, C.A.
      nombreContrato: 'DHL/MAERSK/BASE',
      numeroContrato: '288',
      referencia: '7 DIAS LIBRES (MAERSK)',
      diaInicio: -1,
      haySeguro: true,
      hayDeposito: false,
      hayRecoveryFee: false,
      calculoDemora: 'Calendario',
      moneda: 'USD',
      grupoGastosId: grupoMaerskBL.id
    })

    // --- 4. CONDICIONES POR TIPO DE EQUIPO ---
    const t20st = await TipoEquipo.findByOrFail('siglas', '20ST')
    const t40hq = await TipoEquipo.findByOrFail('siglas', '40HQ')
    const t20ot = await TipoEquipo.findByOrFail('siglas', '20OT')

    await CondicionPorTipoEquipo.createMany([
      // --- 20 ST: ESCALA ÚNICA ($200 según imagen) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t20st.id,
        grupoGastosId: grupoMaerskEquipo.id,
        diasLibres: 7,
        montoDemoraDiaria: 200.00,
        intervalo: '1-99',
        montoSeguro: 39.00,
        cobertura: 250.00,
        deducible: 50.00,
        montoDeposito: 500.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'MAERSK-20ST-288'
      },

      // --- 40 HQ: ESCALA ÚNICA ($200 según imagen) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t40hq.id,
        grupoGastosId: grupoMaerskEquipo.id,
        diasLibres: 7,
        montoDemoraDiaria: 200.00,
        intervalo: '1-99',
        montoSeguro: 59.00,
        cobertura: 500.00,
        deducible: 100.00,
        montoDeposito: 800.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'MAERSK-40HQ-288'
      },

      // --- ESPECIAL (OT): ESCALA ÚNICA ($330 según imagen) ---
      {
        contratoId: contrato.id,
        tipoEquipoId: t20ot.id,
        grupoGastosId: grupoMaerskEquipo.id,
        diasLibres: 7,
        montoDemoraDiaria: 330.00,
        intervalo: '1-99',
        montoSeguro: 257.00,
        cobertura: 1000.00,
        deducible: 200.00,
        montoDeposito: 1200.00,
        multa: 0.00,
        recoveryFee: 0.00,
        codigoFactura: 'MAERSK-OT-288'
      }
    ])
  }
}