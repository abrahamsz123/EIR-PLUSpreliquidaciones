import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Contrato from '#models/contrato'
import GrupoGasto from '#models/grupo_gasto'
import DetalleGasto from '#models/detalle_gasto'
import CondicionPorTipoEquipo from '#models/condicion_por_tipo_equipo'
import TipoEquipo from '#models/tipo_equipo'

export default class Contrato809Seeder extends BaseSeeder {
  public async run() {
    
    // --- 1. GRUPOS DE GASTOS ---
    const grupoMSCBL = await GrupoGasto.create({ 
      nombre: 'Gastos Administrativos (Por BL) - MSC 809' 
    })
    const grupoMSCEquipo = await GrupoGasto.create({ 
      nombre: 'Gastos Operativos (Por Equipo) - MSC 809' 
    })

    // --- 2. DETALLES DE GASTOS ---
    await DetalleGasto.createMany([
      // Gastos por BL
      { grupoGastosId: grupoMSCBL.id, concepto: 'Emisión de BL', monto: 110.00, iva: 0.16, periodicidad: 'Por BL', moneda: 'USD' }, // Según tu texto
      
      // Gastos por Equipo
      { grupoGastosId: grupoMSCEquipo.id, concepto: 'Gastos adm VE', monto: 46.00, iva: 0.16, periodicidad: 'Por Equipo', moneda: 'USD' }, // Según Excel
      { grupoGastosId: grupoMSCEquipo.id, concepto: 'Manejo de equipo vacío', monto: 546.00, iva: 0.16, periodicidad: 'Por Equipo', moneda: 'USD' }, // Según Excel
    ])

    // --- 3. EL CONTRATO MAESTRO (MSC ID: 2, DHL ID: 10) ---
    const contrato = await Contrato.create({
      navieraId: 2,           // MSC VENEZUELA, C.A.
      consolidadorId: 10,     // DHL GLOBAL FORWARDING DE VENEZUELA, C.A.
      nombreContrato: 'DHL/MSC/BASE',
      numeroContrato: '809',
      referencia: '7 DIAS LIBRES (MSC)',
      diaInicio: -1,
      haySeguro: true,
      hayDeposito: false,
      hayRecoveryFee: false,
      calculoDemora: 'Calendario',
      moneda: 'USD',
      grupoGastosId: grupoMSCBL.id
    })

    // --- 4. CONDICIONES POR TIPO DE EQUIPO ---
    const t20st = await TipoEquipo.findByOrFail('siglas', '20ST')
    const t40hq = await TipoEquipo.findByOrFail('siglas', '40HQ')
    const t20ot = await TipoEquipo.findByOrFail('siglas', '20OT')

  await CondicionPorTipoEquipo.createMany([
    // --- 20 ST: ESCALA 1 (Día 1 al 14) ---
    {
      contratoId: contrato.id,
      tipoEquipoId: t20st.id,
      grupoGastosId: grupoMSCEquipo.id,
      diasLibres: 7,
      montoDemoraDiaria: 213.00,
      intervalo: '1-14',
      montoSeguro: 39.00,
      cobertura: 250.00,
      deducible: 50.00,
      montoDeposito: 500.00,
      multa: 0.00,
      recoveryFee: 0.00,
      codigoFactura: 'MSC-20ST-809-E1'
    },
    // --- 20 ST: ESCALA 2 (Día 15 en adelante) ---
    {
      contratoId: contrato.id,
      tipoEquipoId: t20st.id,
      grupoGastosId: grupoMSCEquipo.id,
      diasLibres: 7,
      montoDemoraDiaria: 228.00, // <--- MONTO INCREMENTADO
      intervalo: '15-99',        // '99' o un número alto para indicar "en adelante"
      montoSeguro: 0.00,         // 0 para no duplicar el cobro del seguro
      cobertura: 0.00,
      deducible: 0.00,
      montoDeposito: 0.00,
      multa: 0.00,
      recoveryFee: 0.00,
      codigoFactura: 'MSC-20ST-809-E2'
    },

    // --- 40 HQ: ESCALA 1 (Día 1 al 14) ---
    {
      contratoId: contrato.id,
      tipoEquipoId: t40hq.id,
      grupoGastosId: grupoMSCEquipo.id,
      diasLibres: 7,
      montoDemoraDiaria: 213.00,
      intervalo: '1-14',
      montoSeguro: 59.00,
      cobertura: 500.00,
      deducible: 100.00,
      montoDeposito: 800.00,
      multa: 0.00,
      recoveryFee: 0.00,
      codigoFactura: 'MSC-40HQ-809-E1'
    },
    // --- 40 HQ: ESCALA 2 (Día 15 en adelante) ---
    {
      contratoId: contrato.id,
      tipoEquipoId: t40hq.id,
      grupoGastosId: grupoMSCEquipo.id,
      diasLibres: 7,
      montoDemoraDiaria: 228.00, // <--- MONTO INCREMENTADO
      intervalo: '15-99',
      montoSeguro: 0.00,
      cobertura: 0.00,
      deducible: 0.00,
      montoDeposito: 0.00,
      multa: 0.00,
      recoveryFee: 0.00,
      codigoFactura: 'MSC-40HQ-809-E2'
    },

    // --- ESPECIAL (OT): ESCALA 1 (Día 1 al 5) ---
    {
      contratoId: contrato.id,
      tipoEquipoId: t20ot.id,
      grupoGastosId: grupoMSCEquipo.id,
      diasLibres: 5,
      montoDemoraDiaria: 325.00,
      intervalo: '1-5',
      montoSeguro: 257.00,
      cobertura: 1000.00,
      deducible: 200.00,
      montoDeposito: 1200.00,
      multa: 0.00,
      recoveryFee: 0.00,
      codigoFactura: 'MSC-OT-809-E1'
    },
    // --- ESPECIAL (OT): ESCALA 2 (Día 6 en adelante) ---
    {
      contratoId: contrato.id,
      tipoEquipoId: t20ot.id,
      grupoGastosId: grupoMSCEquipo.id,
      diasLibres: 5,
      montoDemoraDiaria: 351.00, // <--- MONTO INCREMENTADO
      intervalo: '6-99',
      montoSeguro: 0.00,
      cobertura: 0.00,
      deducible: 0.00,
      montoDeposito: 0.00,
      multa: 0.00,
      recoveryFee: 0.00,
      codigoFactura: 'MSC-OT-809-E2'
      }
    ])
  }
}