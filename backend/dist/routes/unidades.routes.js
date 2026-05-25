"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const unidades_repository_1 = require("../repositories/unidades.repository");
const router = (0, express_1.Router)();
/**
 * Rutas para unidades
 */
// Obtener todas las unidades
router.get('/', async (_req, res) => {
    try {
        const unidades = await unidades_repository_1.UnidadesRepository.findAll();
        res.json({
            success: true,
            data: unidades
        });
    }
    catch (error) {
        res.status(500).json({
            error: 'Error al obtener unidades',
            message: error.message
        });
    }
});
// Obtener nombres de unidades (para dropdowns)
router.get('/nombres', async (_req, res) => {
    try {
        const nombres = await unidades_repository_1.UnidadesRepository.getUnidadesNames();
        res.json({
            success: true,
            data: nombres
        });
    }
    catch (error) {
        res.status(500).json({
            error: 'Error al obtener nombres de unidades',
            message: error.message
        });
    }
});
// Obtener unidad por código
router.get('/:codigo', async (req, res) => {
    try {
        const codigo = Number(req.params.codigo);
        const unidad = await unidades_repository_1.UnidadesRepository.findByCodigo(codigo);
        if (!unidad) {
            res.status(404).json({ error: 'Unidad no encontrada' });
            return;
        }
        res.json({
            success: true,
            data: unidad
        });
    }
    catch (error) {
        res.status(500).json({
            error: 'Error al obtener unidad',
            message: error.message
        });
    }
});
exports.default = router;
//# sourceMappingURL=unidades.routes.js.map