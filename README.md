# RafaNadal_futbol

This project contains the source and packaged Windows runtime of an interactive football target-shooting installation. It belongs to a set of interactive installations at the Museo del deporte de Rafa Nadal. Four independent play areas react to ball impacts tracked by RadarTouch (TUIO), run 60-second rounds, show animated goal/miss/score feedback and route audio through a 5.1 speaker setup; the application is implemented in HTML, CSS and JavaScript and runs under NW.js.

> **This project is shared ONLY for educational purposes. Its use, direct or derived, for professional or economic purposes is not permitted.**

For security reasons, some parts of the project may have been edited or removed.

## Requirements / How to run

- Windows, using the included NW.js 0.12.3 Win64 runtime (`dev/bin/`); it can also be downloaded again from the NW.js project.
- HTML, CSS and JavaScript (jQuery 2.1.1, Node-style `require` inside NW.js). Node.js/npm are only needed to reinstall dependencies.
- Dependencies declared in `dev/app/package.json`: `my-local-ip` and `tuio-nw`. Install them from `dev/app` with `npm install` if `dev/app/node_modules` is not present.
- Real interaction requires a RadarTouch/TUIO sender delivering cursors on UDP port 3333 to the machine's local IP; mouse clicks can simulate touches for testing. A keyboard is needed for calibration and a 5.1 sound card is optional.
- Run `dev\dev_run.bat` to launch the unpacked app (`bin\nw.exe app\.`) or `dev\run.bat` to launch the packaged `app.nw`.
- To rebuild the package, flatten the dependencies in `dev/app` if desired, then run `dev\build.bat` and `dev\export.bat`. The bundled 7-Zip executable is in `dev/buildTools/7z/`.
- Layout calibration is described in `dev/instrucciones.txt`: Space toggles calibration mode, keys 1-4 select an area, arrow keys move/resize it and a/d/w/s store the RadarTouch edges. Settings are saved to `dev/data/config.json` (a sample calibrated layout is in `dev/release/data/config.json`).

**Disclaimer:** This software is provided without any warranty of any kind. No liability is accepted for any errors or damages resulting from its use.

> **AI training**: the use of the content of this repository (code, assets, documentation) to train or fine-tune machine learning models or AI systems is expressly **not permitted**. All of the repository is licensed under CC-BY-NC-4.0 (see the `LICENSE` file).

---

# RafaNadal_futbol

Este proyecto contiene el código fuente y el entorno de ejecución empaquetado para Windows de una instalación interactiva de tiro a portería. Pertenece a un conjunto de instalaciones interactivas en el Museo del deporte de Rafa Nadal. Cuatro áreas de juego independientes reaccionan a los impactos del balón detectados por RadarTouch (TUIO), desarrollan rondas de 60 segundos, muestran animaciones de gol, fallo y marcador y distribuyen el audio mediante un sistema 5.1; la aplicación está implementada en HTML, CSS y JavaScript y se ejecuta con NW.js.

> **Este proyecto se comparte SOLO con valor educativo. No está permitido su uso (directo o derivado) para fines profesionales o económicos.**

Por motivos de seguridad, es posible que algunas partes se encuentren editadas o eliminadas.

## Requisitos / Cómo ejecutar

- Windows, con el entorno NW.js 0.12.3 Win64 incluido (`dev/bin/`); también puede descargarse de nuevo desde el proyecto NW.js.
- HTML, CSS y JavaScript (jQuery 2.1.1, `require` de Node dentro de NW.js). Node.js/npm solo son necesarios para reinstalar dependencias.
- Dependencias declaradas en `dev/app/package.json`: `my-local-ip` y `tuio-nw`. Instálalas desde `dev/app` con `npm install` si `dev/app/node_modules` no está presente.
- El funcionamiento real requiere un emisor RadarTouch/TUIO que envíe cursores al puerto UDP 3333 de la IP local del equipo; los clics del ratón pueden simular impactos para pruebas. Se necesita un teclado para la calibración y una tarjeta de sonido 5.1 es opcional.
- Ejecuta `dev\dev_run.bat` para iniciar la aplicación sin empaquetar (`bin\nw.exe app\.`) o `dev\run.bat` para iniciar el `app.nw` empaquetado.
- Para reconstruir el paquete, aplana las dependencias en `dev/app` si se desea y ejecuta `dev\build.bat` y `dev\export.bat`. El ejecutable de 7-Zip incluido está en `dev/buildTools/7z/`.
- La calibración se describe en `dev/instrucciones.txt`: Espacio activa/desactiva el modo calibración, las teclas 1-4 seleccionan un área, las flechas la mueven o redimensionan y a/d/w/s guardan los bordes detectados por RadarTouch. La configuración se guarda en `dev/data/config.json` (hay una calibración de ejemplo en `dev/release/data/config.json`).

**Aviso:** No se presta ningún tipo de garantía ni responsabilidad por su uso, ante posibles errores o daños que puedan producir.

> **Entrenamiento de IA**: no se permite expresamente el uso del contenido de este repositorio (código, recursos, documentación) para entrenar o ajustar (*fine-tune*) modelos de aprendizaje automático o sistemas de IA. Todo el repositorio se publica con licencia CC-BY-NC-4.0 (ver el archivo `LICENSE`).
