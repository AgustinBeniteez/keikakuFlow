# Estilos con Tailwind CSS y DaisyUI - Frontend

Guía rápida sobre cómo están configurados **Tailwind CSS v4** y **DaisyUI v5** en el frontend de KeikakuFlow y qué convenciones seguir para mantener las plantillas HTML limpias y fáciles de leer.

---

## 1. Configuración actual

En este proyecto no se usa `tailwind.config.js`. Toda la configuración está centralizada en CSS:

- `frontend/package.json`: `tailwindcss` (^4.3.5), `daisyui` (^5.8.3) y `@tailwindcss/postcss`.
- `frontend/.postcssrc.json`: registra el plugin `@tailwindcss/postcss`.
- `frontend/src/styles.css`: importa Tailwind, carga DaisyUI con `themes: false` (para desactivar los temas por defecto) y define los dos temas propios de la aplicación: `keikaku-light` y `keikaku-dark`.

---

## 2. Cómo funciona el tema claro y oscuro

El cambio de tema lo gestiona `ThemeService` (`frontend/src/app/shared/theme/theme.service.ts`), que guarda la preferencia en `localStorage` bajo la clave `keikakuflow_theme` y actualiza el elemento `<html>` con dos cosas a la vez:

1. El atributo `data-theme="keikaku-light"` o `data-theme="keikaku-dark"`, que es lo que lee DaisyUI para sus componentes.
2. La clase `.dark` cuando el tema es oscuro, que habilita la variante `dark:` de Tailwind (configurada en `styles.css` con `@custom-variant dark`).

Gracias a esto puedes combinar componentes de DaisyUI con ajustes puntuales de `dark:` en Tailwind sin que se desincronicen.

---

## 3. Qué clases de color usar

En `frontend/src/styles.css` conviven los colores de DaisyUI y los tokens semánticos propios del proyecto (definidos en `@theme`). Para no romper el modo oscuro, evita colores fijos como `bg-white`, `text-black` o `text-gray-500` y usa una de estas dos opciones:

### Tokens de DaisyUI (para componentes DaisyUI)
- `bg-base-100`, `bg-base-200`, `bg-base-300`: fondos base del tema activo.
- `text-base-content`: color de texto principal sobre fondos base.
- `btn-primary`, `btn-secondary`, `btn-accent`, `btn-neutral`, `btn-ghost`: variantes de color para botones y elementos interactivos.
- `text-success`, `text-warning`, `text-error`, `text-info`: estados funcionales.

### Tokens propios del proyecto (para layout y superficies)
- Superficies: `bg-surface-page`, `bg-surface-canvas`, `bg-surface-card`, `bg-surface-elevated`, `bg-surface-subtle`, `bg-surface-deep`.
- Bordes: `border-border-subtle`, `border-border-accent`.
- Texto: `text-text-main`, `text-text-muted`, `text-brand-link`.
- Tipografías: `font-sans` (Manrope), `font-serif` (Instrument Serif), `font-brand` (McLaren).
- Clases de marca en `styles.css`: `.bg-brand-gradient` y `.text-brand-gradient`.

---

## 4. Usar DaisyUI para que el HTML sea más legible

La idea principal de combinar DaisyUI con Tailwind es no repetir bloques largos de utilidades en cada elemento. Si un elemento ya existe en DaisyUI (botón, campo de texto, tarjeta, pestaña, badge, modal), se parte de su clase base y se añaden solo los ajustes necesarios de Tailwind.

Ejemplo con un botón:

```html
<!-- Poco legible: muchas utilidades repetidas a mano -->
<button class="inline-flex items-center justify-center rounded-full bg-lilac-300 text-ink-300 px-7 h-11 text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition">
  Crear cuenta
</button>

<!-- Más claro con DaisyUI + Tailwind -->
<button class="btn btn-primary h-11 px-7 rounded-full! text-sm font-semibold active:scale-[0.99]">
  Crear cuenta
</button>
```

Detalle importante de Tailwind v4: si necesitas sobrescribir una propiedad que ya trae DaisyUI (por ejemplo el `border-radius` de `.btn`), el modificador `!important` se escribe **al final** de la clase (`rounded-full!`, no `!rounded-full`).

---

## 5. Patrones que ya se usan en el proyecto

Antes de inventar estilos nuevos en un componente, revisa si alguno de estos patrones de `styles.css` o de DaisyUI ya encaja:

### Botones
- Primario tipo píldora: `btn btn-primary rounded-full!`
- Secundario discreto o icono: `btn btn-ghost btn-sm` o `btn btn-ghost btn-xs btn-circle`
- Enlace con aspecto de acción: `btn btn-link btn-xs text-brand-link no-underline hover:underline`

### Campos de texto (`.kf-input`)
Para inputs con icono integrado se usa el contenedor `label.input.kf-input`, que adapta automáticamente borde, fondo claro/oscuro y foco:

```html
<label class="input kf-input">
  <kf-icon name="icon-mail" class="w-4 h-4 text-text-muted shrink-0" />
  <input type="email" placeholder="Correo electrónico" />
</label>
```

### Pestañas (`.kf-tabs`)
Para selectores de dos opciones con estado activo marcado por `aria-selected`:

```html
<div class="tabs tabs-box kf-tabs" role="tablist">
  <button type="button" role="tab" [attr.aria-selected]="activeTab() === 'login'" class="tab h-10 text-sm font-medium">
    Iniciar sesión
  </button>
  <button type="button" role="tab" [attr.aria-selected]="activeTab() === 'register'" class="tab h-10 text-sm font-medium">
    Registrarse
  </button>
</div>
```

### Tarjetas
Se puede usar `card bg-base-100 border border-border-subtle rounded-2xl` o bien `bg-surface-card border border-border-subtle rounded-2xl` según si aprovechas utilidades internas de `card` (`card-body`, `card-title`, `card-actions`).

---

## 6. Buenas prácticas de legibilidad en plantillas Angular

1. **Orden lógico en el atributo `class`**: ayuda mucho seguir siempre el mismo orden aproximado:
   `componente DaisyUI -> layout/tamaño -> colores/bordes -> tipografía -> estados (hover:, dark:, md:)`
2. **Extraer patrones repetidos**: si una combinación de 5 o 6 clases se repite idéntica en varias vistas (como pasó con `.kf-input` o `.kf-tabs`), llévala a `frontend/src/styles.css` con prefijo `.kf-` o crea un componente reutilizable en `frontend/src/app/shared/components/`.
3. **No concatenar nombres de clases en Angular**: Tailwind escanea los archivos buscando nombres completos. Usa `[class.btn-active]="condicion()"` o ternarios con clases enteras (`condicion() ? 'btn-primary' : 'btn-ghost'`), nunca `'btn-' + tipo`.
4. **Si un componente tiene demasiadas clases, revisa si el componente HTML es demasiado grande**: normalmente cuando una plantilla cuesta de leer no es solo culpa de Tailwind, sino señal de que conviene dividirla en subcomponentes pequeños.
