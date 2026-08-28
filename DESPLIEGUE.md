# Desplegar la web de Vokali

La web es estática: Vite compila `Landing page/` y el resultado (`dist/`) se sirve
tal cual. No hay servidor propio ni base de datos.

## Qué lleva dentro

- La landing en sí (`index.html`, `style.css`, `main.js`).
- `public/widget.js` — la demo de IA que se prueba en la sección **Probar la IA**.

## Las dos conexiones con el backend

La web es estática, pero dos cosas hablan con el backend de Vokali. Ambas usan la
**dirección absoluta** del backend, no rutas relativas: la web vive en su dominio y
el backend en otro, así que una ruta relativa pediría la API al servidor de la web y
daría 404. El backend acepta origen cruzado en esos dos endpoints justo para esto.

| Qué | Dónde se configura |
|---|---|
| Demo de IA | `data-vokali-api` en el `<script>` del final de `index.html` |
| Formulario del Founders Club | `const API` en `main.js`, apartado 5 |

Hoy las dos apuntan a `https://app.vokali.es`. **Si el backend cambia de dirección,
hay que cambiarlo en los dos sitios.**

## Quién firma los commits

La web se despliega sola en Vercel al subir a `main`, pero **el plan Hobby solo
construye los commits cuyo autor tenga acceso al proyecto en Vercel**. Un commit
firmado con otro correo se salta sin avisar: no falla, sencillamente no despliega y
la web se queda con la versión anterior.

Por eso este repositorio tiene el autor fijado:

```bash
git config user.name  "Vokali"
git config user.email "vokali2026@gmail.com"
```

Si alguna vez subes algo y no aparece en la web, mira primero quién firma el último
commit con `git log -1 --format='%an <%ae>'`.

Para probar contra un backend local sin tocar el código, se puede definir
`window.VOKALI_API` antes de que cargue `main.js`.

### Dónde acaban las altas del formulario

Se guardan en la base de datos del backend **antes** de intentar mandar el correo, y
se pueden consultar desde el panel de plataforma. Si el aviso por correo falla, el
contacto no se pierde: queda marcado con `notified: false`.

## Actualizar el widget

Es una copia de `frontend/public/widget.js` del repositorio del ERP. Cuando se toque
allí, hay que traerlo aquí:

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
