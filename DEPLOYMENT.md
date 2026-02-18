# Guía de Deployment - FMV Reportería

## 🚀 Deployment Rápido

### Opción Recomendada: Vercel (Más Fácil)

```bash
# 1. Instalar Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel --prod
```

¡Listo! Tu aplicación estará disponible en `https://fmv-reporteria.vercel.app`

---

## 📋 Otras Opciones

### Netlify

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

### Docker

```bash
docker build -t fmv-reporteria .
docker run -d -p 8080:80 fmv-reporteria
```

O con docker-compose:

```bash
docker-compose up -d
```

### GitHub Pages

```bash
npm run build
npx angular-cli-ghpages --dir=dist/fmv-reporteria/browser
```

---

## 📁 Archivos de Configuración Incluidos

- ✅ `vercel.json` - Configuración para Vercel
- ✅ `netlify.toml` - Configuración para Netlify
- ✅ `Dockerfile` - Para deployment con Docker
- ✅ `docker-compose.yml` - Orquestación Docker
- ✅ `nginx.conf` - Configuración Nginx
- ✅ `web.config` - Configuración IIS
- ✅ `.htaccess` - Configuración Apache

---

## ⚙️ Pre-Deployment Checklist

- [ ] `npm run build` ejecuta sin errores
- [ ] `npm test` pasa todos los tests
- [ ] Verificar que la aplicación funciona localmente
- [ ] Revisar variables de entorno (si aplica)

---

## 🔗 Documentación Completa

Ver `propuesta-sistema-balancin/planificacion-angular-reporteria/GUIA_DEPLOYMENT.md` para guía detallada.

