# Taller de pruebas

Aplicación web para diseñar, organizar y preparar gincanas, campamentos y juegos de pistas. Reúne en un mismo proyecto las ubicaciones, pruebas, equipos, rutas, materiales imprimibles y explicaciones para monitores.

> [!NOTE]
> **Estado: prototipo funcional en desarrollo.** Es adecuado para pruebas locales y validación del concepto, pero todavía no es una aplicación multiusuario ni un despliegue de producción.

## Qué permite hacer

- Crear proyectos con tema, descripción, edad orientativa y duración.
- Registrar lugares y las características reales de cada espacio.
- Crear pruebas mediante plantillas deterministas: César, A1Z26, Morse, coordenadas, sustitución de símbolos, fragmentos, texto inverso y acrósticos.
- Diseñar pruebas completamente personalizadas.
- Generar ambientación y contenido con IA desde el generador o directamente desde un proyecto.
- Comparar las variantes de dificultad disponibles después de generar una prueba.
- Preparar materiales para participantes, pistas progresivas, soluciones y fichas de montaje para monitores.
- Organizar equipos, rutas, recursos y dependencias entre pruebas.
- Imprimir el proyecto o jugar una ruta mediante enlaces y códigos QR.

La descripción funcional completa se encuentra en [docs/concepto-funcional.md](docs/concepto-funcional.md).

## Desarrollo local

Requisitos: Node.js 22 o posterior y pnpm 10.

```sh
pnpm install
cp .env.example .env
pnpm dev
```

Vite muestra las direcciones local y LAN disponibles. Para aceptar conexiones desde otros dispositivos de la red:

```sh
pnpm dev --host 0.0.0.0
```

## Generación con OpenAI

La API key se utiliza exclusivamente en rutas de servidor y nunca debe exponerse en código cliente ni guardarse en el repositorio.

```env
OPENAI_API_KEY=tu_clave
OPENAI_MODEL=gpt-5.6-luna
```

`OPENAI_MODEL` es configurable. Para priorizar el coste puede probarse, por ejemplo, `gpt-5-nano`. Tras cambiar variables de entorno, reinicia el servidor de desarrollo.

La integración usa Responses API con Structured Outputs. La salida se valida antes de incorporarse a una prueba: estructura, solución inmutable y ausencia de la solución en el contenido para participantes.

## Persistencia y privacidad

Los proyectos se guardan actualmente en `localStorage`, bajo la clave `gincana.projects.v1`.

- Los datos pertenecen al navegador y perfil desde el que se crearon.
- Reiniciar o recompilar la aplicación no elimina normalmente el almacenamiento.
- Borrar los datos del sitio, usar otro navegador o cambiar de origen/puerto puede mostrar un almacenamiento distinto.
- No existe todavía sincronización entre dispositivos, cuentas de usuario ni copia de seguridad remota.

`ProjectRepository` mantiene la interfaz de persistencia separada para poder sustituir el adaptador local por una base de datos más adelante.

## Comprobaciones de calidad

```sh
pnpm check
pnpm test:unit
pnpm test:e2e
pnpm build
```

## Impresión y PDF

Cada proyecto ofrece vistas separadas para organización, soluciones, montaje por ubicaciones y participantes. El diálogo de impresión del navegador permite guardarlas como PDF.

También puede generarse un PDF automatizado desde una URL accesible:

```sh
pnpm pdf http://localhost:3000/projects/PROJECT_ID/print?view=participants exports/participants.pdf
```

Como los datos residen en el navegador, el navegador automatizado debe tener acceso al mismo almacenamiento local.

## Arquitectura

- `src/lib/puzzles`: motor, registro y plantillas deterministas.
- `src/lib/ai`: contexto, prompts, esquemas, validación e integración con OpenAI.
- `src/lib/domain`: entidades del proyecto.
- `src/lib/storage`: contrato de persistencia y adaptador local.
- `src/lib/validation`: validación de proyectos, rutas y dependencias.
- `src/lib/materials`: preparación de materiales físicos por ubicación.
- `src/lib/themes`: presentación separada de la lógica de las pruebas.
- `src/routes/api/ai`: llamadas de IA ejecutadas únicamente en servidor.

## Despliegue portable

El adaptador Node de SvelteKit genera un servidor autocontenido. El repositorio incluye también una imagen Docker multietapa:

```sh
docker compose up --build
```

La configuración Docker expone la aplicación en `http://localhost:3000`. No debe considerarse un despliegue de producción sin sustituir la persistencia local, definir autenticación, límites de uso, copias de seguridad y gestión de secretos.
