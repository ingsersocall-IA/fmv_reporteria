/**
 * Utilidades para formatear fechas y números
 * Equivalente a funciones de formato en VBA
 */
export class DateFormatterUtil {
  /**
   * Formatea una fecha para usar en nombres de archivo
   * Equivalente a Format(Now, "yyyymmdd_hhnnss") en VBA
   * 
   * @param date Fecha a formatear (por defecto: fecha actual)
   * @returns String con formato yyyymmdd_hhnnss
   * 
   * @example
   * formatForFilename() // "20250127_143025"
   * formatForFilename(new Date(2025, 0, 15, 10, 30, 45)) // "20250115_103045"
   */
  static formatForFilename(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}${month}${day}_${hours}${minutes}${seconds}`;
  }

  /**
   * Formatea un número como moneda
   * Equivalente a NumberFormat = "#,##0.00" en VBA
   * 
   * @param value Valor numérico a formatear
   * @param locale Locale para formateo (por defecto: 'es-PE')
   * @returns String formateado como moneda
   * 
   * @example
   * formatCurrency(1234.56) // "1,234.56"
   * formatCurrency(1234567.89) // "1,234,567.89"
   */
  static formatCurrency(value: number, locale: string = 'es-PE'): string {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true
    }).format(value);
  }

  /**
   * Formatea un número con separadores de miles
   * 
   * @param value Valor numérico a formatear
   * @param decimals Número de decimales (por defecto: 2)
   * @returns String formateado
   */
  static formatNumber(value: number, decimals: number = 2): string {
    return new Intl.NumberFormat('es-PE', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: true
    }).format(value);
  }

  /**
   * Convierte una fecha de Excel (número serial) a Date de JavaScript
   * 
   * @param excelDate Número serial de fecha de Excel
   * @returns Objeto Date
   */
  static excelDateToJSDate(excelDate: number): Date {
    // Excel cuenta los días desde el 1 de enero de 1900
    // Pero tiene un bug: considera 1900 como año bisiesto
    const excelEpoch = new Date(1899, 11, 30);
    const jsDate = new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000);
    return jsDate;
  }

  /**
   * Valida si un valor es una fecha válida
   * Equivalente a IsDate() en VBA
   * 
   * @param value Valor a validar
   * @returns true si es una fecha válida
   */
  static isValidDate(value: any): boolean {
    if (value instanceof Date) {
      return !isNaN(value.getTime());
    }
    if (typeof value === 'string' || typeof value === 'number') {
      const date = new Date(value);
      return !isNaN(date.getTime());
    }
    return false;
  }

  /**
   * Convierte un valor a Date si es posible
   * Equivalente a CDate() en VBA
   * 
   * @param value Valor a convertir
   * @returns Date o null si no se puede convertir
   */
  static toDate(value: any): Date | null {
    if (value instanceof Date) {
      return value;
    }
    if (typeof value === 'number') {
      // Podría ser un número serial de Excel
      if (value > 1 && value < 1000000) {
        return this.excelDateToJSDate(value);
      }
      return new Date(value);
    }
    if (typeof value === 'string') {
      const date = new Date(value);
      return this.isValidDate(date) ? date : null;
    }
    return null;
  }

  /**
   * Formatea una fecha para mostrar
   * 
   * @param date Fecha a formatear
   * @param format Formato deseado ('short', 'medium', 'long', 'full')
   * @returns String formateado
   */
  static formatDate(date: Date, format: 'short' | 'medium' | 'long' | 'full' = 'short'): string {
    return new Intl.DateTimeFormat('es-PE', {
      dateStyle: format
    }).format(date);
  }
}

