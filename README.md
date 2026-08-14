# Mi Bitacora

App de anotaciones tipo pizarra hecha en Next.js (App Router). Permite pegar texto e
imágenes libremente en un lienzo, arrastrarlos donde quieras, y guardar cada anotación
como una nota independiente (podés tener una por materia, por clase, etc).

## Cómo correrla

Necesitás [Node.js](https://nodejs.org/) 18 o superior instalado.

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en el navegador.

## Cómo se usa

- **"+ Nueva nota"**: abre un lienzo en blanco.
- **Pegar (Ctrl+V)** en cualquier parte del lienzo: si el portapapeles tiene una imagen,
  la agrega como elemento flotante (se comprime automáticamente). Si tiene texto, crea un
  cuadro de texto nuevo con ese contenido (a menos que ya estés escribiendo dentro de otro
  cuadro de texto, en cuyo caso pega ahí adentro).
- **Arrastrar**: los cuadros de texto se arrastran desde la barra naranja de arriba; las
  imágenes se arrastran desde cualquier parte de la imagen.
- **Redimensionar imágenes**: desde la esquina inferior derecha.
- **Título y materia**: opcionales, arriba a la izquierda. La materia se usa para filtrar
  notas en la lista principal.
- **Guardar y cerrar** (o la flecha ← de volver) guarda todo y te lleva a la lista de notas.

## Dónde se guardan los datos

Todo se guarda en el `localStorage` del navegador (no hay backend ni base de datos). Esto
significa que las notas quedan asociadas a ese navegador/dispositivo específico — si
querés acceder a ellas desde otro dispositivo, necesitarías agregar un backend (por
ejemplo, una base de datos + API routes de Next.js). Si en algún momento querés eso,
avisame y lo armamos.

## Estructura del proyecto

```
app/
  layout.js         → layout raíz, carga fuentes (Poppins, Inter, Caveat) y CSS global
  globals.css        → toda la identidad visual (negro, blanco, naranja)
  page.js             → lista de notas (búsqueda, filtro por materia, crear/eliminar)
  note/[id]/page.js  → editor tipo pizarra (el lienzo en sí)
components/
  BoardElement.js     → un elemento del lienzo (texto o imagen), con drag y resize
lib/
  notes.js            → helpers de localStorage (leer/guardar notas e índice)
```
# MiBitacora
