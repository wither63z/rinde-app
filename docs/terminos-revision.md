# Términos de Rinde · Revisión antes de publicar

La pantalla muestra un borrador. La casilla se refiere exclusivamente a los términos. La versión aceptada queda en `rinde:terminos` dentro del almacenamiento de ese navegador o vista web. Se comparte entre cuentas del mismo perfil de navegador y se puede borrar o modificar. No acredita quién aceptó ni cuándo.

## Pendientes de publicación

- Identificar al responsable, sus datos de contacto y el canal para ejercer derechos.
- Documentar los datos y la finalidad de cada operación, su base jurídica, destinatarios, transferencias, conservación y eliminación, incluidos los registros del servidor y los servicios externos. Confirmar el tratamiento de las fotos y la modalidad efectiva de Gemini.
- Cuando una finalidad requiera consentimiento, definir una decisión separada, informada y revocable. Revisar la [guía de la SPDP sobre consentimiento](https://www.spdp.gob.ec/docs/proteccion-de-datos-personales/general/consentimiento/).
- Evaluar el público previsto y el acceso probable de menores antes de ofrecer Gemini. Las [condiciones de Google](https://aistudio.google.com/docs/terms#age-requirements) excluyen aplicaciones dirigidas a menores de 18 años o a las que probablemente accedan. La aceptación contractual o una declaración de edad no resuelven esa restricción. Si aplica, no publicar la integración en esas condiciones.
- Validar el texto final y la experiencia nativa con un dispositivo antes de publicar. La app nativa inicializa Clerk para conocer la sesión antes de presentar la vista web. El formulario de ingreso y la creación del perfil esperan a la aceptación.

## Cambio de versión

Actualizar `VERSION_TERMINOS` en `src/features/legal/useAceptacion.ts` junto con las condiciones y el estado de usuarios recurrentes en `tests/e2e/estado-inicial.json`. Comprobar la primera visita y una versión anterior con `npm run test:e2e -- terminos bienvenida`. Esas suites comienzan sin aceptación y usan la exportación local de pruebas.
