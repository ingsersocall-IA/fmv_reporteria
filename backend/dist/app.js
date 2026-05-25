"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
require("./config/database"); // Inicializa la base de datos automáticamente
// Cargar variables de entorno
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';
// Middleware CORS - Permitir múltiples orígenes
const allowedOrigins = [
    FRONTEND_URL,
    'http://localhost:4200',
    'https://formulariofmv.ngrok.app',
    'https://heartwarming-superpersonal-edyth.ngrok-free.dev',
    /^https:\/\/.*\.ngrok\.app$/, // Permitir cualquier subdominio de ngrok.app
    /^https:\/\/.*\.ngrok-free\.app$/, // Permitir cualquier subdominio de ngrok-free.app
    /^https:\/\/.*\.ngrok-free\.dev$/, // Permitir cualquier subdominio de ngrok
    /^https:\/\/.*\.ngrok\.io$/ // Permitir cualquier subdominio de ngrok.io
];
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Permitir requests sin origen (mismo origen, mobile apps, etc.)
        if (!origin) {
            return callback(null, true);
        }
        // Verificar si el origen está permitido
        const isAllowed = allowedOrigins.some(allowed => {
            if (typeof allowed === 'string') {
                return allowed === origin;
            }
            if (allowed instanceof RegExp) {
                return allowed.test(origin);
            }
            return false;
        });
        if (isAllowed) {
            callback(null, true);
        }
        else {
            console.warn(`⚠️  Origen bloqueado por CORS: ${origin}`);
            callback(new Error('No permitido por CORS'));
        }
    },
    credentials: true
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Servir archivos estáticos
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
app.use('/reports', express_1.default.static(path_1.default.join(__dirname, '../reports')));
// Rutas de salud
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        message: 'FMV Reportería Backend API',
        timestamp: new Date().toISOString()
    });
});
app.get('/api', (_req, res) => {
    res.json({
        message: 'FMV Reportería Backend API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            archivos: '/api/archivos',
            reportes: '/api/reportes',
            unidades: '/api/unidades'
        }
    });
});
// Importar rutas
const archivos_routes_1 = __importDefault(require("./routes/archivos.routes"));
const unidades_routes_1 = __importDefault(require("./routes/unidades.routes"));
const reportes_routes_1 = __importDefault(require("./routes/reportes.routes"));
// Configurar rutas
app.use('/api/archivos', archivos_routes_1.default);
app.use('/api/unidades', unidades_routes_1.default);
app.use('/api/reportes', reportes_routes_1.default);
// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.path
    });
});
// Manejo de errores global
app.use((err, _req, res, _next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Error interno'
    });
});
// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Frontend URL: ${FRONTEND_URL}`);
    console.log(`✅ Base de datos inicializada`);
});
exports.default = app;
//# sourceMappingURL=app.js.map
