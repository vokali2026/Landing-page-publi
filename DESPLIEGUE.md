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

## Dominio propio: vokali.es

En el sitio de Render, **Settings → Custom Domains → Add**, y añadir los dos:
`vokali.es` y `www.vokali.es`. Render devuelve los registros que hay que crear en
el panel del registrador donde se compró el dominio:

| Tipo    | Nombre | Valor                          |
|---------|--------|--------------------------------|
| `A`     | `@`    | la IP que indique Render       |
| `CNAME` | `www`  | `vokali-landing.onrender.com`  |

El certificado HTTPS lo emite Render solo en cuanto propaga el DNS (suele tardar
minutos, el registrador puede decir hasta 24 h).

Conviene dejar `www` redirigiendo al dominio raíz —o al revés, pero uno solo— para
no partir el SEO entre dos direcciones con el mismo contenido.

### Cuando el ERP también se mude

La idea natural es `vokali.es` para la web comercial y `app.vokali.es` para el ERP.
El día que se haga, hay que tocar tres sitios:

1. El `CNAME` de `app` apuntando al servicio del ERP en Render.
2. `data-vokali-api` en `index.html` de este repositorio.
3. `CORS_ORIGINS` en el backend, para que acepte el nuevo origen.

## En local

```bash
cd "Landing page"
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
npm run preview  # sirve dist/ para comprobarlo antes de subir
```
