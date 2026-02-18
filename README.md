# FMV Reportería - Sistema de Reportes Angular

Sistema web de reportería para la Facultad de Medicina Veterinaria, migrado desde macros VBA a Angular.

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 18+ 
- npm 9+

### Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start

# La aplicación estará disponible en http://localhost:4200
```

## 📁 Estructura del Proyecto

```
fmv-reporteria/
├── src/
│   ├── app/
│   │   ├── core/              # Servicios, modelos y utilidades core
│   │   │   ├── services/      # Servicios principales
│   │   │   ├── models/        # Interfaces y modelos TypeScript
│   │   │   └── utils/         # Utilidades compartidas
│   │   ├── features/          # Módulos de funcionalidades
│   │   │   ├── dashboard/     # Dashboard principal
│   │   │   ├── reportes/      # Generación de reportes
│   │   │   ├── data-loader/   # Carga de archivos Excel
│   │   │   └── configuracion/ # Configuración del sistema
│   │   └── shared/            # Componentes y pipes compartidos
│   │       ├── components/
│   │       └── pipes/
│   └── assets/
│       └── excel-templates/   # Plantillas Excel
```

## 🛠️ Tecnologías Utilizadas

- **Angular 21** - Framework principal
- **TypeScript** - Lenguaje de programación
- **Angular Material** - Componentes UI
- **ExcelJS** - Lectura y escritura de Excel
- **xlsx** - Parser de archivos Excel
- **Chart.js** - Gráficos y visualizaciones
- **date-fns** - Manejo de fechas

## 📋 Funcionalidades

- ✅ Carga de archivos Excel (Ingresos/Egresos, Unidades, Clasificadores)
- ✅ Generación de reportes consolidados por unidades
- ✅ Generación de reportes individuales por unidad
- ✅ Exportación a Excel con formato profesional
- ✅ Dashboard con resumen y gráficos

## 📚 Documentación

Ver la carpeta `propuesta-sistema-balancin/planificacion-angular-reporteria/` para:
- Plan de desarrollo detallado
- Mapeo VBA → Angular
- Checklist de implementación

## 🧪 Testing

```bash
# Ejecutar tests
npm test
```

## 📦 Build

```bash
# Build para producción
npm run build

# Los archivos compilados estarán en dist/
```

## 👥 Desarrollo

Este proyecto migra la funcionalidad de macros VBA a una aplicación web Angular moderna.

**Estado:** En desarrollo - Fase 0 completada

---

**Versión:** 0.0.0  
**Última actualización:** 2025-01-27
