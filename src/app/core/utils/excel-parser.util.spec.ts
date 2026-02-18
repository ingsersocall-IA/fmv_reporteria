import { describe, it, expect } from 'vitest';
import { ExcelParserUtil } from './excel-parser.util';

describe('ExcelParserUtil', () => {
  describe('findColumnIndex', () => {
    it('debería encontrar el índice de una columna existente', () => {
      const headers = ['MES', 'FECHA', 'COD_UNIDAD', 'UNIDAD', 'IMPORTE'];
      const index = ExcelParserUtil.findColumnIndex(headers, 'UNIDAD');
      expect(index).toBe(3);
    });

    it('debería retornar -1 si la columna no existe', () => {
      const headers = ['MES', 'FECHA', 'COD_UNIDAD'];
      const index = ExcelParserUtil.findColumnIndex(headers, 'NO_EXISTE');
      expect(index).toBe(-1);
    });

    it('debería ser case-insensitive', () => {
      const headers = ['MES', 'FECHA', 'COD_UNIDAD'];
      const index = ExcelParserUtil.findColumnIndex(headers, 'mes');
      expect(index).toBe(0);
    });

    it('debería ignorar espacios en blanco', () => {
      const headers = [' MES ', 'FECHA', 'COD_UNIDAD'];
      const index = ExcelParserUtil.findColumnIndex(headers, 'MES');
      expect(index).toBe(0);
    });
  });

  describe('filterSheetsByName', () => {
    it('debería filtrar hojas que contienen el patrón', () => {
      const workbook = {
        SheetNames: ['Ingresos_Enero', 'Egresos_Enero', 'Ingresos_Febrero', 'OtraHoja'],
        Sheets: {}
      } as any;

      const filtered = ExcelParserUtil.filterSheetsByName(workbook, 'Ing');
      expect(filtered).toEqual(['Ingresos_Enero', 'Ingresos_Febrero']);
    });

    it('debería ser case-insensitive', () => {
      const workbook = {
        SheetNames: ['ingresos_enero', 'EGRESOS_ENERO'],
        Sheets: {}
      } as any;

      const filtered = ExcelParserUtil.filterSheetsByName(workbook, 'ING');
      expect(filtered).toEqual(['ingresos_enero']);
    });
  });
});

