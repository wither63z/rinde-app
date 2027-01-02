// Navigator (el <Slot /> de app/_layout.tsx) solo necesita de StackClient el orden de las rutas.
// El original arrastra además la pila nativa con sus cabeceras, botones y barra de herramientas.
exports.StackRouter = require('../../node_modules/expo-router/build/layouts/stack-router').StackRouter
