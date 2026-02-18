import * as XLSX from 'xlsx';

/**
 * Utilidades para parsear archivos Excel
 * Equivalente a funciones helper de VBA como FindTableColumn
 */
export class ExcelParserUtil {
  /**
   * Busca el índice de una columna por nombre
   * Equivalente a FindTableColumn en VBA
   * 
   * @param headers Array de nombres de columnas
   * @param columnName Nombre de la columna a buscar
   * @returns Índice de la columna (0-based) o -1 si no se encuentra
   */
  static findColumnIndex(headers: string[], columnName: string): number {
    const normalizedName = columnName.trim().toUpperCase();
    return headers.findIndex(h => h.trim().toUpperCase() === normalizedName);
  }

  /**
   * Lee un archivo Excel y retorna el workbook
   * 
   * @param file Archivo Excel a leer
   * @returns Promise con el workbook de XLSX
   */
  static readWorkbook(file: File): Promise<XLSX.WorkBook> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          resolve(workbook);
        } catch (error) {
          reject(new Error(`Error al leer el archivo Excel: ${error}`));
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Error al leer el archivo'));
      };
      
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Filtra hojas del workbook por patrón en el nombre
   * Equivalente a Text.Contains([Name], "Ing") o Text.Contains([Name], "Egre")
   * 
   * @param workbook Workbook de XLSX
   * @param pattern Patrón a buscar en el nombre de las hojas
   * @returns Array de nombres de hojas que coinciden con el patrón
   */
  static filterSheetsByName(workbook: XLSX.WorkBook, pattern: string): string[] {
    return workbook.SheetNames.filter(name => 
      name.toUpperCase().includes(pattern.toUpperCase())
    );
  }

  /**
   * Convierte una hoja de Excel a array de objetos
   * 
   * @param workbook Workbook de XLSX
   * @param sheetName Nombre de la hoja a convertir
   * @returns Array de objetos con los datos de la hoja
   */
  static sheetToJson(workbook: XLSX.WorkBook, sheetName: string): any[] {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) {
      throw new Error(`La hoja "${sheetName}" no existe en el workbook`);
    }
    return XLSX.utils.sheet_to_json(worksheet, { defval: null });
  }

  /**
   * Obtiene los encabezados de una hoja
   * 
   * @param workbook Workbook de XLSX
   * @param sheetName Nombre de la hoja
   * @returns Array con los nombres de las columnas
   */
  static getHeaders(workbook: XLSX.WorkBook, sheetName: string): string[] {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) {
      throw new Error(`La hoja "${sheetName}" no existe en el workbook`);
    }
    
    // Obtener el rango de la hoja
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    
    // Leer la primera fila como encabezados
    const headers: string[] = [];
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      const cell = worksheet[cellAddress];
      headers.push(cell ? String(cell.v || '') : '');
    }
    
    return headers;
  }

  /**
   * Valida que un workbook tenga las hojas esperadas
   * 
   * @param workbook Workbook a validar
   * @param expectedSheets Array de nombres de hojas esperadas
   * @returns true si todas las hojas existen, false en caso contrario
   */
  static validateSheets(workbook: XLSX.WorkBook, expectedSheets: string[]): boolean {
    return expectedSheets.every(sheetName => 
      workbook.SheetNames.includes(sheetName)
    );
  }
}

