# Atajos de Teclado con Componente `kbd` (DaisyUI) - Frontend

## 1. Componente utilizado

Para mostrar los atajos de teclado como teclas en la interfaz se utiliza el componente **`kbd` de DaisyUI 5** (`https://daisyui.com/components/kbd/`).

- Se usa en **Ajustes → Atajos de teclado** (`kbd kbd-sm`) y en el **buscador de la Navbar** (`kbd kbd-xs`).
- No necesita CSS extra y se adapta automáticamente a los temas `keikaku-light` y `keikaku-dark`.

## 2. Ejemplo de uso

```html
<span class="inline-flex items-center gap-1">
  <kbd class="kbd kbd-sm">Ctrl</kbd>
  <span class="text-xs">+</span>
  <kbd class="kbd kbd-sm">K</kbd>
</span>
```
