# Ícono de Rinde

Logo definitivo: «R» amarilla `percha` con regla a la izquierda, barra blanca y check verde `rinde`, sobre fondo `tinta` #13233f. Generado desde la imagen entregada por el equipo; el motivo está centrado por su peso visual (la «R» pesa más que la barra, así que queda 24 px a la derecha del centro geométrico) y ocupa el 56 % del ancho (dentro del círculo del 80 % que exige el ícono web «maskable»).

- `icono-1024.png`: con fondo tinta; base para Android, Expo (`app.json`) y la tienda.
- `marca-1024.png`: solo el motivo con fondo transparente (portada de Expo).
- `adaptativo-1024.png`: motivo al 42 %, capa frontal y monocroma del ícono adaptable de Android. Cabe en la zona segura de 66/108 dp.
- `icono-512/192/180/48.png`: manifiesto web, apple-touch y favicon.

Para reemplazarlo, sobrescribir estos archivos con los mismos nombres y correr `node scripts/preparar-expo.mjs`.
