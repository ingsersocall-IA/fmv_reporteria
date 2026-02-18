import { describe, it, expect } from 'vitest';
import { DateFormatterUtil } from './date-formatter.util';

describe('DateFormatterUtil', () => {
  describe('formatForFilename', () => {
    it('debería formatear la fecha actual correctamente', () => {
      const result = DateFormatterUtil.formatForFilename();
      // Formato esperado: yyyymmdd_hhnnss (14 caracteres + guion bajo)
      expect(result).toMatch(/^\d{8}_\d{6}$/);
    });

    it('debería formatear una fecha específica correctamente', () => {
      const date = new Date(2025, 0, 15, 10, 30, 45); // 15 enero 2025, 10:30:45
      const result = DateFormatterUtil.formatForFilename(date);
      expect(result).toBe('20250115_103045');
    });

    it('debería agregar ceros a la izquierda cuando es necesario', () => {
      const date = new Date(2025, 0, 5, 3, 5, 7); // 5 enero 2025, 03:05:07
      const result = DateFormatterUtil.formatForFilename(date);
      expect(result).toBe('20250105_030507');
    });
  });

  describe('formatCurrency', () => {
    it('debería formatear números con separadores de miles', () => {
      const result = DateFormatterUtil.formatCurrency(1234.56);
      expect(result).toContain('1');
      expect(result).toContain('234');
      expect(result).toContain('56');
    });

    it('debería incluir siempre 2 decimales', () => {
      const result1 = DateFormatterUtil.formatCurrency(100);
      expect(result1).toContain('.00');
      
      const result2 = DateFormatterUtil.formatCurrency(1234.5);
      expect(result2).toContain('.50');
    });

    it('debería manejar números grandes correctamente', () => {
      const result = DateFormatterUtil.formatCurrency(1234567.89);
      expect(result).toContain('1,234,567');
    });
  });

  describe('isValidDate', () => {
    it('debería retornar true para fechas válidas', () => {
      expect(DateFormatterUtil.isValidDate(new Date())).toBe(true);
      expect(DateFormatterUtil.isValidDate(new Date(2025, 0, 15))).toBe(true);
    });

    it('debería retornar false para fechas inválidas', () => {
      expect(DateFormatterUtil.isValidDate(new Date('invalid'))).toBe(false);
      expect(DateFormatterUtil.isValidDate(null)).toBe(false);
      expect(DateFormatterUtil.isValidDate(undefined)).toBe(false);
    });

    it('debería retornar true para strings de fecha válidos', () => {
      expect(DateFormatterUtil.isValidDate('2025-01-15')).toBe(true);
      expect(DateFormatterUtil.isValidDate('2025/01/15')).toBe(true);
    });
  });

  describe('toDate', () => {
    it('debería convertir strings de fecha válidos', () => {
      const result = DateFormatterUtil.toDate('2025-01-15');
      expect(result).toBeInstanceOf(Date);
      expect(result?.getFullYear()).toBe(2025);
    });

    it('debería retornar null para valores inválidos', () => {
      expect(DateFormatterUtil.toDate('invalid')).toBeNull();
      expect(DateFormatterUtil.toDate(null)).toBeNull();
    });

    it('debería manejar números seriales de Excel', () => {
      // 1 de enero de 2025 en Excel es aproximadamente 45292
      const result = DateFormatterUtil.toDate(45292);
      expect(result).toBeInstanceOf(Date);
    });
  });
});

