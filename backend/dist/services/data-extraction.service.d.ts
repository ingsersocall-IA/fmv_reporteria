import { Ingreso, Egreso, Unidad, Clasificador } from '../models';
/**
 * Servicio de extracción de datos
 * Equivalente a las consultas Power Query en Excel
 * Implementa la lógica de filtrado y transformación de datos
 */
export declare class DataExtractionService {
    /**
     * Extrae ingresos desde archivo Excel
     * Equivalente a: Ingresos_cons = Table.SelectRows(Origen, each Text.Contains([Name], "Ing"))
     *                = Table.ExpandTableColumn(#"Personalizada agregada", "Egresos", {"Data"}, {"Data"})
     */
    static extractIngresos(filePath: string): Promise<Ingreso[]>;
    /**
     * Extrae egresos desde archivo Excel
     * Equivalente a: Egresos_cons = Table.SelectRows(Origen, each Text.Contains([Name], "Egre"))
     *                = Table.ExpandTableColumn(#"Columnas quitadas", "Data", {...})
     *                = Table.RemoveColumns(#"Changed Type",{"Name"})
     */
    static extractEgresos(filePath: string): Promise<Egreso[]>;
    /**
     * Extrae unidades desde archivo Excel
     * Equivalente a: BD_Unidades = Excel.Workbook(File.Contents(RUTA&"bd\Unidades_FMV.xlsx"))
     *                = Table.RenameColumns(#"Otras columnas quitadas",{{"ID_UNIDADES", "COD_UNIDAD"}})
     */
    static extractUnidades(filePath: string): Promise<Unidad[]>;
    /**
     * Extrae clasificadores desde archivo Excel
     * Equivalente a: CLASIFICADORES = Excel.Workbook(File.Contents(RUTA&"bd\2025_Clasificadores.xlsx"))
     *                = Table.TransformColumnTypes(#"Columnas reordenadas",{{"CLASIFICADOR - SIAF", type text}, {"GENERICA", type text}})
     */
    static extractClasificadores(filePath: string): Promise<Clasificador[]>;
    /**
     * Mapea una fila de Excel a Ingreso
     */
    private static mapToIngreso;
    /**
     * Mapea una fila de Excel a Egreso
     */
    private static mapToEgreso;
    /**
     * Mapea una fila de Excel a Unidad
     */
    private static mapToUnidad;
    /**
     * Mapea una fila de Excel a Clasificador
     */
    private static mapToClasificador;
    /**
     * Parsea fecha desde diferentes formatos
     */
    private static parseDate;
}
//# sourceMappingURL=data-extraction.service.d.ts.map