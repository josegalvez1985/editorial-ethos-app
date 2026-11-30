/**
 * El PDF de Pagos a Facilitadores (04/11/2026), para Tesorería.
 *
 * Desde el 30/11/2026 es la MISMA planilla que el Excel (`planilla-pagos.ts`):
 * mismas columnas, orden y colores de encabezado. Va en A4 apaisado y sin las
 * columnas "confirm" y "NRO OP" (las completa Tesorería a mano): con ellas la
 * letra quedaría demasiado chica; las 14 restantes entran en los 269 mm útiles.
 *
 * Lo común de los reportes —encabezado con logo, pie, estilo de tabla, abrir
 * en pestaña nueva— está en `pdf-base.ts`. Recibe las filas que se ven en la
 * pantalla (con los filtros de columna), igual que el Excel.
 */

import type { PagoFactura } from "@/lib/facturas-facilitadores";
import { COLUMNAS_PLANILLA, filasPlanilla } from "@/lib/planilla-pagos";
import {
  dibujarFiltros,
  ESTILO_TABLA,
  fmt,
  INICIO_PRIMERA,
  MARGEN,
  nuevoReporte,
  t,
} from "@/lib/pdf-base";

export { abrirPdfEnPestana } from "@/lib/pdf-base";

/** Lo que el encabezado dice del filtro usado. Ya en texto legible. */
export type MetaPdfPagos = {
  /** "01/10/2026 al 31/10/2026". */
  periodo: string;
  /** `YYYY-MM-DD` del inicio del período: de ahí sale el MES. */
  desde: string;
  facilitador: string;
  /** El sueldo por intervención con el que se calcularon las filas sin factura. */
  sueldo: number;
  /** Si hay filtros de columna puestos: el PDF lo avisa. */
  conFiltrosColumna: boolean;
  usuario: string;
};

/** Las columnas del PDF: A a N (la planilla sin "confirm" y "NRO OP"), en mm. */
const ANCHOS = [7, 15, 22, 17, 9, 16, 42, 26, 17, 15, 26, 13, 10, 24];
const COLUMNAS = COLUMNAS_PLANILLA.slice(0, ANCHOS.length);

const NUMERICAS = COLUMNAS.flatMap((c, i) => (c.numerica ? [i] : []));
const COL_FACTURA = 11;
const ROJO_FISICA: [number, number, number] = [192, 0, 0];

/** "#FFFF00" → [255, 255, 0]. */
const rgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

export async function generarPdfPagos(pagos: PagoFactura[], meta: MetaPdfPagos): Promise<Blob> {
  const { doc, autoTable, cerrar } = await nuevoReporte({
    titulo: "Pagos a Facilitadores",
    subtitulo: `Facturas emitidas del ${meta.periodo} e intervenciones de quien no facturó`,
    usuario: meta.usuario,
    apaisado: true,
  });

  const filas = filasPlanilla(pagos, meta.desde);
  const cuantosSinFactura = pagos.filter((p) => p.sinFactura).length;
  const totalCant = filas.reduce((s, f) => s + f.cantidad, 0);
  const totalMonto = filas.reduce((s, f) => s + f.monto, 0);

  const y = dibujarFiltros(doc, INICIO_PRIMERA - 4, [
    `Por fecha de la factura: ${meta.periodo}   ·   Facilitador: ${meta.facilitador}`,
    ...(cuantosSinFactura
      ? [
          `${fmt(cuantosSinFactura)} sin factura: intervenciones desarrolladas × ${fmt(meta.sueldo)} por intervención.`,
        ]
      : []),
    ...(meta.conFiltrosColumna ? ["Con filtros de columna aplicados en la pantalla."] : []),
  ]);

  if (!filas.length) {
    doc.setFontSize(10);
    doc.text("No hay facturas ni intervenciones desarrolladas en este período.", MARGEN, y + 4);
    return cerrar();
  }

  autoTable(doc, {
    ...ESTILO_TABLA,
    startY: y,
    styles: {
      ...ESTILO_TABLA.styles,
      fontSize: 6.5,
      cellPadding: 1,
      lineWidth: 0.15,
      lineColor: [120, 120, 120],
    },
    headStyles: { textColor: [0, 0, 0], fontStyle: "bold", halign: "center" },
    alternateRowStyles: {},
    head: [COLUMNAS.map((c) => t(c.titulo))],
    body: filas.map((f) =>
      [
        String(f.n),
        f.mes,
        f.nroFactura,
        f.fecha,
        fmt(f.cantidad),
        fmt(f.monto),
        f.nombre,
        f.banco,
        f.ciTitular,
        f.tipoCuenta,
        f.nroCuenta,
        f.tipoFactura,
        f.fisica ? "1" : "",
        f.emisor,
      ].map(t),
    ),
    foot: [
      COLUMNAS.map((_, i) =>
        i === 2 ? "TOTAL" : i === 4 ? fmt(totalCant) : i === 5 ? fmt(totalMonto) : "",
      ),
    ],
    footStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: "bold" },
    columnStyles: Object.fromEntries(
      ANCHOS.map((w, i) => [
        i,
        { cellWidth: w, ...(NUMERICAS.includes(i) ? { halign: "right" } : {}) },
      ]),
    ),
    didParseCell: (data) => {
      const i = data.column.index;
      if (data.section === "head") {
        const fondo = COLUMNAS[i].fondo;
        data.cell.styles.fillColor = fondo ? rgb(fondo) : [255, 255, 255];
        return;
      }
      if (data.section === "body" && i === COL_FACTURA && filas[data.row.index].fisica) {
        data.cell.styles.textColor = ROJO_FISICA;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  return cerrar();
}
