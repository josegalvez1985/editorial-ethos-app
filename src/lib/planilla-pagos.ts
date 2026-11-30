/**
 * La planilla de Pagos a Facilitadores (30/11/2026): el formato que Tesorería
 * arma a mano, ahora igual en el Excel y en el PDF. Acá están las columnas, los
 * colores de encabezado y las filas ya armadas (`filasPlanilla`); el `.xlsx`
 * se genera abajo con `exceljs` (cargado recién al tocar el botón) y el PDF en
 * `pdf-pagos-facilitadores.ts`.
 *
 * Decisiones de Jose: el MES es el del período del reporte (el de `desde`);
 * "FACT. ORIG" es 1 si la factura es FÍSICA; las columnas "confirm" y "NRO OP"
 * van vacías (las completa Tesorería); el banco NO se colorea (lo pinta
 * Tesorería a mano).
 */

import { descargarBlob } from "@/lib/excel";
import { argbHex, letra, relleno } from "@/lib/excel-base";
import type { PagoFactura } from "@/lib/facturas-facilitadores";

const MESES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

const AMARILLO = "#FFFF00";
const GRIS_CLARO = "#D9D9D9";
const CELESTE = "#9DC3E6";
const VERDE = "#A9D08E";

export type ColumnaPlanilla = {
  titulo: string;
  /** Color de fondo del encabezado; sin él, queda blanco. */
  fondo?: string;
  /** Ancho en la hoja de Excel. */
  ancho: number;
  /** Los números van a la derecha. */
  numerica?: boolean;
};

/** A..P, en el orden de la planilla. */
export const COLUMNAS_PLANILLA: ColumnaPlanilla[] = [
  { titulo: "", ancho: 5, numerica: true },
  { titulo: "MES", fondo: AMARILLO, ancho: 13 },
  { titulo: "NR. FACTURA", fondo: AMARILLO, ancho: 17 },
  { titulo: "FECHA EMISIÓN", fondo: AMARILLO, ancho: 15 },
  { titulo: "CANT.", fondo: AMARILLO, ancho: 8, numerica: true },
  { titulo: "BI-VOC.", fondo: AMARILLO, ancho: 13, numerica: true },
  { titulo: "NOMBRE COMPLETO", fondo: GRIS_CLARO, ancho: 40 },
  // El encabezado va celeste como en la planilla; las celdas de banco no se pintan (lo hace Tesorería).
  { titulo: "NOMBRE DE BANCO", fondo: CELESTE, ancho: 26 },
  { titulo: "CI TITULAR", fondo: CELESTE, ancho: 14 },
  { titulo: "TIPO CTA.", fondo: CELESTE, ancho: 12 },
  { titulo: "NR. CTA.", fondo: CELESTE, ancho: 22 },
  { titulo: "FACTURA", fondo: VERDE, ancho: 11 },
  { titulo: "FACT. ORIG", fondo: VERDE, ancho: 11, numerica: true },
  { titulo: "NOMBRE EMISOR", fondo: VERDE, ancho: 40 },
  { titulo: "confirm", ancho: 10 },
  { titulo: "NRO OP", ancho: 12 },
];

export type FilaPlanilla = {
  n: number;
  mes: string;
  nroFactura: string;
  /** `DD/MM/YYYY`, vacía si no tiene factura. */
  fecha: string;
  cantidad: number;
  monto: number;
  nombre: string;
  banco: string;
  ciTitular: string;
  tipoCuenta: string;
  nroCuenta: string;
  /** "VIRTUAL", "FÍSICA" o lo que tenga cargado el facilitador. */
  tipoFactura: string;
  fisica: boolean;
  emisor: string;
};

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

const dmy = (iso: string) =>
  iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "";

/** Las filas de la planilla: por nombre, numeradas, con el mes del período. */
export function filasPlanilla(filas: PagoFactura[], desde: string): FilaPlanilla[] {
  const mes = MESES[Number(desde.slice(5, 7)) - 1] ?? "";
  return [...filas]
    .sort(
      (a, b) =>
        a.facilitador.localeCompare(b.facilitador, "es") ||
        a.fechaFactura.localeCompare(b.fechaFactura),
    )
    .map((p, i) => {
      const t = sinTildes(p.tipoFactura.trim().toLowerCase());
      const fisica = t.startsWith("fisic");
      return {
        n: i + 1,
        mes,
        nroFactura: p.sinFactura ? "-" : p.nroFactura,
        fecha: p.sinFactura ? "" : dmy(p.fechaFactura),
        cantidad: p.cantidad,
        monto: p.monto,
        nombre: p.facilitador.toLocaleUpperCase("es"),
        banco: p.banco,
        ciTitular: p.ciTitular,
        tipoCuenta: p.tipoCuenta,
        nroCuenta: p.nroCuenta,
        tipoFactura: fisica
          ? "FÍSICA"
          : t.startsWith("virtual")
            ? "VIRTUAL"
            : p.tipoFactura.toLocaleUpperCase("es"),
        fisica,
        emisor: p.nombreEmisor,
      };
    });
}

/** Genera y descarga el `.xlsx` de la planilla con lo filtrado en pantalla. */
export async function descargarExcelPagos(
  archivo: string,
  pagos: PagoFactura[],
  desde: string,
): Promise<void> {
  const mod = await import("exceljs");
  // exceljs es CommonJS: según el empaquetador llega como `default` o suelto.
  const ExcelJS = (mod as unknown as { default?: typeof mod }).default ?? mod;

  const filas = filasPlanilla(pagos, desde);
  const wb = new ExcelJS.Workbook();
  wb.creator = "Juventud con Valores";
  wb.title = "Pagos a Facilitadores";
  const ws = wb.addWorksheet("Pagos", {
    views: [{ state: "frozen", ySplit: 1 }],
    pageSetup: {
      paperSize: 9, // A4
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: "1:1",
      margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 },
    },
  });
  ws.columns = COLUMNAS_PLANILLA.map((c) => ({ width: c.ancho }));

  const fino = { style: "thin", color: { argb: "FF000000" } } as const;
  const bordes = { top: fino, left: fino, bottom: fino, right: fino };

  const cab = ws.getRow(1);
  cab.height = 20;
  COLUMNAS_PLANILLA.forEach((c, i) => {
    const celda = cab.getCell(i + 1);
    celda.value = c.titulo;
    celda.font = letra({ bold: true });
    if (c.fondo) celda.fill = relleno(argbHex(c.fondo));
    celda.border = bordes;
    celda.alignment = { vertical: "middle", horizontal: "center" };
  });

  filas.forEach((f, i) => {
    const fila = ws.getRow(i + 2);
    const valores: (string | number)[] = [
      f.n,
      f.mes,
      f.nroFactura,
      f.fecha,
      f.cantidad,
      f.monto,
      f.nombre,
      f.banco,
      f.ciTitular,
      f.tipoCuenta,
      f.nroCuenta,
      f.tipoFactura,
      f.fisica ? 1 : "",
      f.emisor,
      "",
      "",
    ];
    valores.forEach((v, j) => {
      const celda = fila.getCell(j + 1);
      celda.value = v;
      celda.font = letra();
      celda.border = bordes;
      celda.alignment = {
        vertical: "middle",
        horizontal: COLUMNAS_PLANILLA[j].numerica ? "right" : "left",
      };
    });
    fila.getCell(6).numFmt = "#,##0";
    // Texto, para que Excel no pase la cuenta a notación científica ni le saque ceros o guiones.
    for (const col of [3, 9, 11]) fila.getCell(col).numFmt = "@";
    if (f.fisica) fila.getCell(12).font = letra({ bold: true, color: { argb: "FFFF0000" } });
  });

  // El total al pie, fuera del autofiltro.
  const ultima = filas.length + 1;
  const total = ws.getRow(ultima + 1);
  COLUMNAS_PLANILLA.forEach((_, j) => {
    const celda = total.getCell(j + 1);
    celda.font = letra({ bold: true });
    celda.border = bordes;
  });
  total.getCell(7).value = "TOTAL";
  total.getCell(5).value = filas.reduce((s, f) => s + f.cantidad, 0);
  total.getCell(6).value = filas.reduce((s, f) => s + f.monto, 0);
  total.getCell(6).numFmt = "#,##0";
  total.getCell(5).alignment = { horizontal: "right" };
  total.getCell(6).alignment = { horizontal: "right" };

  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: ultima, column: COLUMNAS_PLANILLA.length },
  };

  const buf = await wb.xlsx.writeBuffer();
  descargarBlob(
    new Blob([buf as ArrayBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `${archivo}.xlsx`,
  );
}
