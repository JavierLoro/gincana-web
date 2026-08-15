# Concepto funcional

## Propósito

Taller de pruebas ayuda a convertir una idea de gincana en una actividad que pueda prepararse, imprimirse y dirigir. Su unidad principal no es un acertijo aislado, sino un **proyecto** que relaciona espacios, pruebas, equipos, recorridos y materiales.

## Flujo de uso

1. Se crea un proyecto y se define su contexto: nombre, tema, descripción, edad orientativa y duración.
2. Se registran los lugares disponibles y solo se marcan las características que realmente tiene cada uno.
3. Se añaden pruebas manualmente o mediante IA.
4. Cada prueba produce contenido para participantes, pistas, solución y explicación de funcionamiento y montaje para monitores.
5. Se asignan lugares de inicio y continuación, se declaran recursos y se relacionan dependencias.
6. Se crean equipos y rutas con un orden de pruebas.
7. El proyecto se valida, se imprime o se abre en modo de juego mediante un enlace o código QR.

## Pruebas

Las plantillas conocidas conservan una lógica determinista: la solución, el cifrado y los materiales esenciales no dependen del modelo de lenguaje. Actualmente existen plantillas para César, A1Z26, Morse, coordenadas, sustitución de símbolos, fragmentos, texto inverso y acrósticos.

La plantilla **Personalizada** permite escribir directamente:

- título y contenido para participantes;
- explicación del funcionamiento;
- montaje y validación;
- hasta tres pistas;
- notas para monitores;
- una pista de apoyo opcional.

Solo el texto para participantes y la explicación de funcionamiento son obligatorios. Los campos opcionales vacíos se omiten y no se sustituyen por sus placeholders.

## Papel de la IA

La IA es un asistente de contenido, no la fuente de verdad de la lógica del proyecto.

- Desde el generador puede preparar una propuesta editable para una prueba personalizada.
- Desde un proyecto puede generarse y guardarse directamente una prueba eligiendo primero su plantilla.
- En plantillas conocidas, el motor fija la mecánica y la IA aporta título, ambientación, instrucciones y explicaciones para monitores.
- En una prueba personalizada se puede aportar una descripción libre o dejarla vacía para que la IA proponga una dinámica.
- La solución se mantiene inmutable y no puede aparecer en el contenido destinado a participantes.
- La respuesta del proveedor debe cumplir un esquema estructurado y superar las validaciones antes de usarse.

Toda propuesta generada puede revisarse y editarse posteriormente.

## Dificultad

La dificultad se presenta después de generar la prueba. Cuando una plantilla tiene variantes reales, se producen las versiones disponibles y el usuario elige cuál guardar. Si la mecánica no cambia de forma relevante, se muestra una única versión estándar.

## Materiales

Una prueba puede producir:

- pista o material principal;
- tarjeta para participantes;
- ayudas progresivas;
- decodificadores o elementos auxiliares;
- solución;
- pista de apoyo colocada por separado;
- ficha del monitor con funcionamiento, montaje y validación.

La información complementaria es opcional y sirve para registrar explicaciones, ubicaciones de apoyo, materiales especiales o instrucciones de montaje.

## Persistencia actual

El prototipo guarda proyectos en `localStorage`. Esto permite trabajar sin cuenta ni servidor de datos, pero limita el acceso al mismo navegador y origen. La arquitectura mantiene un contrato `ProjectRepository` para poder incorporar persistencia compartida en una fase posterior.

## Límites del prototipo

- No hay cuentas, permisos ni colaboración multiusuario.
- No hay sincronización ni copia de seguridad remota.
- Cambiar de navegador, dispositivo u origen no traslada los proyectos.
- La calidad del contenido generado debe revisarse antes de utilizarlo en una actividad real.
- Las rutas, materiales y ubicaciones deben validarse físicamente por una persona responsable.
- La configuración actual está orientada a desarrollo y pruebas, no a producción.
