# Desplegar la web de Vokali

La web es estática: Vite compila `Landing page/` y el resultado (`dist/`) se sirve
tal cual. No hay servidor propio ni base de datos.

## Qué lleva dentro

- La landing en sí (`index.html`, `style.css`, `main.js`).
- `public/widget.js` — la demo de IA que se prueba en la sección **Probar la IA**.
  Habla con el backend de Vokali; el atributo `data-vokali-api` del `<script>` al
  final de `index.html` dice contra qué entorno. Hoy apunta a
  `https://leadmedix.onrender.com`. **Si el ERP cambia de dominio, hay que
  cambiarlo ahí.**

El widget es una copia de `frontend/public/widget.js` del repositorio del ERP.
Cuando se toque allí, hay que traerlo aquí:

```bash
cp ../vokali-erp/frontend/public/widget.js "Landing page/public/widget.js"
```

## Desplegar en Render (gratis)

1. Dar acceso a la app de GitHub de Render sobre la organización `vokali2026`:
   <https://github.com/apps/render/installations/new> → marcar `Landing-page-publi`.
2. En Render: **New → Blueprint** → elegir este repositorio. Lee `render.yaml` y
   crea el sitio solo.
3. Queda publicado en `https://vokali-landing.onrender.com`.

## Dominio propio

En el sitio, **Settings → Custom Domains → Add**. Render da los registros DNS que
hay que crear en el registrador del dominio:

| Registro | Nombre | Valor                        |
|----------|--------|------------------------------|
| `CNAME`  | `www`  | `vokali-landing.onrender.com` |
| `A`      | `@`    | la IP que indique Render      |

El certificado HTTPS lo emite Render solo en cuanto el DNS propaga (minutos).

## En local

```bash
cd "Landing page"
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
npm run preview  # sirve dist/ para comprobarlo antes de subir
```
