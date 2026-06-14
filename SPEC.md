# SPEC.md

## 1. Visión del producto

Construir una aplicación web que permita convertir una idea inicial de producto en una especificación estructurada bajo un enfoque **Spec First / SDD**.

La aplicación ayudará a usuarios como Product Managers, desarrolladores o fundadores a transformar una idea poco estructurada en un documento técnico inicial, organizado en secciones clave para facilitar el análisis, la planeación y la posterior construcción del producto con apoyo de agentes de IA.

El sistema debe generar una especificación clara, editable y exportable, que sirva como punto de partida para diseñar, validar y desarrollar una aplicación.

---

## 2. Usuarios y casos de uso

### Usuario principal: Creador de producto

Puede ser un Product Manager, desarrollador, fundador o cualquier persona que tenga una idea de producto y necesite convertirla en una especificación inicial.

### Casos de uso principales

El creador de producto puede:

1. Escribir o pegar una idea inicial del producto.
2. Generar automáticamente una especificación estructurada.
3. Revisar, editar o regenerar secciones específicas.
4. Exportar la especificación final en formato Markdown.
5. Cambiar el idioma de salida según sus necesidades.

---

## 3. Funcionalidades

### 3.1 Ingreso de idea

El usuario puede escribir o pegar una idea de producto en un campo de texto.

La idea puede estar redactada de forma libre, aunque el sistema debe validar si contiene suficiente información para generar una especificación útil.

### 3.2 Generación de especificación

El sistema debe generar una especificación estructurada con las siguientes secciones:

1. Visión del producto.
2. Usuarios y casos de uso.
3. Funcionalidades.
4. Flujos de usuario.
5. Arquitectura.
6. Requisitos no funcionales.

La generación debe realizarse usando Gemini 2.5 Pro desde una Route Handler del backend.

### 3.3 Edición de secciones

El usuario puede revisar y editar manualmente cualquier sección generada.

También puede solicitar la regeneración de una sección específica sin afectar el resto del documento.

### 3.4 Exportación

El usuario puede exportar la especificación final en formato Markdown.

El archivo exportado debe conservar la estructura de secciones definida por el sistema.

### 3.5 Cambio de idioma

El usuario puede seleccionar el idioma de salida de la especificación.

Idiomas soportados inicialmente:

- Español.
- Inglés.
- Quechua.

---

## 4. Flujos de usuario

### 4.1 Flujo principal

1. El usuario ingresa a la aplicación.
2. El usuario escribe o pega una idea de producto.
3. El usuario selecciona el idioma de salida.
4. El usuario presiona el botón para generar la especificación.
5. El sistema valida que la idea tenga suficiente contexto.
6. El sistema envía la solicitud a Gemini 2.5 Pro.
7. El sistema recibe la respuesta estructurada.
8. El sistema muestra la especificación dividida en las seis secciones definidas.
9. El usuario revisa el contenido generado.
10. El usuario edita o regenera secciones si lo considera necesario.
11. El usuario exporta el resultado final en Markdown.

### 4.2 Flujo alternativo: idea insuficiente

1. El usuario escribe una idea demasiado vaga o incompleta.
2. El sistema detecta que no hay suficiente información.
3. El sistema muestra un mensaje solicitando más detalle.
4. El usuario complementa la idea.
5. El sistema permite generar nuevamente la especificación.

### 4.3 Flujo alternativo: error de API

1. El usuario solicita generar la especificación.
2. Ocurre un error al llamar a la API de Gemini.
3. El sistema muestra un mensaje claro indicando que no fue posible generar la respuesta.
4. El usuario puede intentar nuevamente.

---

## 5. Arquitectura

La aplicación será una aplicación web estática construida con **Next.js** y **Tailwind CSS**.

La generación de la especificación se realizará mediante una **Route Handler** de Next.js, encargada de recibir la idea del usuario, construir el prompt, llamar a Gemini 2.5 Pro y devolver una respuesta estructurada al frontend.

### Componentes principales

#### Frontend

- Página principal para ingresar la idea del producto.
- Selector de idioma.
- Botón para generar especificación.
- Vista de resultado dividida por secciones.
- Editor para modificar el contenido generado.
- Botón para exportar a Markdown.

#### Backend / Route Handler

- Recibe la idea del usuario.
- Valida que el texto no esté vacío.
- Construye el prompt para Gemini 2.5 Pro.
- Llama a la API del modelo.
- Normaliza la respuesta en las seis secciones requeridas.
- Maneja errores, límites y respuestas incompletas.

#### Modelo de IA

- Gemini 2.5 Pro.
- Encargado de generar el contenido estructurado de la especificación.

---

## 6. Requisitos no funcionales

### 6.1 Rendimiento

La aplicación debe responder de forma fluida en la interfaz.

La generación de la especificación puede tomar algunos segundos, por lo que se debe mostrar un estado de carga mientras se procesa la solicitud.

### 6.2 Seguridad

La API Key de Gemini no debe exponerse en el frontend.

Todas las llamadas al modelo deben hacerse desde el backend mediante una Route Handler.

### 6.3 Manejo de errores

El sistema debe manejar errores como:

- Idea vacía.
- Idea demasiado vaga.
- Error de conexión con la API.
- Límite de uso de la API.
- Respuesta incompleta del modelo.

En todos los casos, el usuario debe recibir un mensaje claro y accionable.

### 6.4 Consistencia de salida

La respuesta generada debe conservar siempre las seis secciones principales:

1. Visión del producto.
2. Usuarios y casos de uso.
3. Funcionalidades.
4. Flujos de usuario.
5. Arquitectura.
6. Requisitos no funcionales.

Si el modelo no genera alguna sección, el sistema debe completarla o solicitar una nueva generación.

### 6.5 Escalabilidad

La arquitectura debe permitir agregar nuevas funcionalidades en el futuro, como:

- Guardar especificaciones.
- Historial de versiones.
- Plantillas por tipo de producto.
- Exportación a PDF.
- Integración con agentes de codificación.
- Generación automática de tareas técnicas.

### 6.6 Idioma

El sistema debe permitir generar la especificación en español, inglés o quechua.

El idioma seleccionado debe aplicarse a todo el contenido generado.