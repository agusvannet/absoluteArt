function hexToRgb(hex) {
    return utiles.colorHexaRgba(hex)
}
const canvasDom = document.getElementById("canvasPrincipal");
canvasDom.width = mesaTrabajo.confCapas.largoLienzo
canvasDom.height = mesaTrabajo.confCapas.altoLienzo
const canvas = lienzos.obtener({ largo: canvasDom.width, alto: canvasDom.height, canvas: canvasDom })
const canvasLienzo = canvas

const canvasInfo = canvasDom.getBoundingClientRect();

configuracion.configuracionesBase(canvasDom);

// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA
// MANTENER SOLO PARA USAR DE GUIA PARA EL GESTOR DE PIZARRON EN EL ACTUAL LUEGO BORRAR ESTO JUNTO A SU CARPETA

document.getElementById('representacionGrupo0').querySelector('button').appendChild(mesaTrabajo.capas.lienzo.canvas).id = 'canvasgrupocapa0'
document.getElementById('representacionCapa1').querySelector('button').appendChild(mesaTrabajo.capaActiva.lienzo.canvas).id = 'canvasindividualcapa0'

function revertirTrazo() {
    canvas.limpiar()
    mesaTrabajo.revertirTrazo()
    mesaTrabajo.renderizar(canvas)
}

function recuperarTrazo() {
    canvas.limpiar()
    mesaTrabajo.recuperarTrazo()
    mesaTrabajo.renderizar(canvas)
}

let capaActual = mesaTrabajo.capas
const listaCapas = document.getElementById('listaCapas');

function cambiarOpacidadCapa() {
    capaActual.cambiarOpacidad(Number(document.getElementById('capaOpacidad').value))
    document.getElementById('letreroCapaOpacidad').innerHTML = 'opacidad : ' + capaActual.opacidad;
    canvas.limpiar()
    mesaTrabajo.renderizar(canvas)
}

function cambiarVisibilidadCapa() {
    capaActual.visible = document.getElementById('capaVisibilidad').checked
    document.getElementById('LetreroCapaVisibilidad').innerHTML = 'visible : ' + capaActual.visible;
}

function cambiarEditabilidadCapa() {
    capaActual.editable = document.getElementById('capaEditabilidad').checked
    document.getElementById('letreroCapaEditabilidad').innerHTML = 'editable : ' + capaActual.editable;
}

const confCapa = document.getElementById('configuracionCapaActual');

function abrirConfiguracionCapa() {
    confCapa.style.display = "flex";
    let capa;
    if (tipoCapaActiva === 'grupo') {
        capaActual = mesaTrabajo.capas.buscarGrupoCapas(idGrupoActivo);
    } else {
        capaActual = mesaTrabajo.capas.buscarCapa(idCapaActiva);
    }

    actualizarSelectorCapaPadre();
    actualizarSelectorModoFusion();

    if (capaActual.tipoCapa === 'grupo') {
        document.getElementById('letreroCapaEditabilidad').parentElement.style.display = 'none'
        if (capaActual.id === 0) {
            document.getElementById('letreroCapaPadre').parentElement.style.display = 'none'

        } else {
            document.getElementById('letreroCapaPadre').parentElement.style.display = 'flex'
        }
    } else {
        document.getElementById('letreroCapaEditabilidad').parentElement.style.display = 'flex'
        document.getElementById('letreroCapaPadre').parentElement.style.display = 'flex'
    }


    document.getElementById('nombreCapaConfigurada').innerHTML = capaActual.nombre

    document.getElementById('letreroCapaOpacidad').innerHTML = 'opacidad : ' + capaActual.opacidad;
    document.getElementById('capaOpacidad').value = capaActual.opacidad;

    document.getElementById('LetreroCapaVisibilidad').innerHTML = 'visible : ' + capaActual.visible;
    document.getElementById('capaVisibilidad').checked = capaActual.visible;

    document.getElementById('letreroCapaEditabilidad').innerHTML = 'editable : ' + capaActual.editable;
    document.getElementById('capaEditabilidad').checked = capaActual.editable;

}

let idGrupoActivo = 0;
let idCapaActiva = 0;
let tipoCapaActiva = 'grupo';

function seleccionarCapa(id, tipo) {
    if (tipo === 'individual') {
        tipoCapaActiva = 'individual';
        capaActual = mesaTrabajo.capas.buscarCapa(id);
        mesaTrabajo.capaActiva = capaActual;

        idCapaActiva = id;
        const eliminar = document.querySelector('.activo')
        if (eliminar) {
            eliminar.classList.remove('activo')
        }
        document.getElementById('representacionCapa' + id).classList.add('activo')
        abrirConfiguracionCapa()
        abrirCapasPadre(capaActual)
    } else if (tipo === 'grupo') {
        tipoCapaActiva = 'grupo';
        capaActual = mesaTrabajo.capas.buscarGrupoCapas(id);
        mesaTrabajo.grupoCapasActiva = capaActual;
        idGrupoActivo = id;

        const eliminar = document.querySelector('.activo')
        if (eliminar) {
            eliminar.classList.remove('activo')
        }
        document.getElementById('representacionGrupo' + id).classList.add('activo')
        abrirConfiguracionCapa()
        if (capaActual.id !== 0) {
            abrirCapasPadre(capaActual)
        }
    }
}

function abrirCapasPadre(capa) {
    if (capa.capaPadre) {
        document.getElementById('desplegableCapa' + capa.capaPadre.id).checked = true;
        if (capa.capaPadre.capaPadre) {
            abrirCapasPadre(capa.capaPadre)
        }
    }
}

function agregarCapaDom(tipo) {
    const ubic = document.getElementById('contenido' + idGrupoActivo);

    if (tipo === 'grupo') {
        mesaTrabajo.agregarGrupoCapas(idGrupoActivo);
        const capa = mesaTrabajo.grupoCapasActiva
        idGrupoActivo = capa.id

        agregarCapaGrupo(ubic, capa);
        seleccionarCapa(idGrupoActivo, 'grupo')

    } else if (tipo === 'individual') {

        mesaTrabajo.agregarCapa(idGrupoActivo);
        const capa = mesaTrabajo.capaActiva
        capaActiva = capa.id

        agregarCapaIndividual(ubic, capa)

        seleccionarCapa(capa.id, 'individual')
    }
}

function agregarCapaGrupo(ubicacion, capa) {
    ubicacion.insertAdjacentHTML('afterbegin', `
        <div class="representacionCapa representacionCapaGrupo" id="representacionGrupo${capa.id}" ">
                    <input type="checkbox" name="" class="input" id="desplegableCapa${capa.id}">

                    <div class="portada">
                        <label for="desplegableCapa${capa.id}" class="plegado">
                            <p>></p>
                        </label>
                        <button type="button" class="infoPlegado" onclick="seleccionarCapa(${capa.id} , 'grupo')">
                            <p class="nombreCapa"> ${capa.nombre}</p>
                        </button>
                    </div>
                    <div class="contenido" id="contenido${capa.id}">
                    </div>
                </div>

        `);

    const ubicCanvas = document.getElementById('representacionGrupo' + capa.id).querySelector('button')
    ubicCanvas.appendChild(capa.lienzo.canvas).id = 'canvasgrupocapa' + capa.id

}

function agregarCapaIndividual(ubicacion, capa) {
    ubicacion.insertAdjacentHTML('afterbegin', `
        <div class="representacionCapa representacionCapaGrupo capaIndividual" id="representacionCapa${capa.id}">
                    <input type="checkbox" name="" class="input" id="visibilidadCapa${capa.id} onchange= "cambiarVisibilidadCapa('individual' , ${capa.id})"">

                    <div class="portada">
                        <label for="visibilidadCapa${capa.id}" class="plegado">
                            <p>0</p>
                        </label>
                        <button type="button" class="infoPlegado" onclick="seleccionarCapa(${capa.id} , 'individual')">
                            <p class="nombreCapa"> ${capa.nombre}</p>
                        </button>
                    </div>
                </div>

        `);

    const ubicCanvas = document.getElementById('representacionCapa' + capa.id).querySelector('button')
    ubicCanvas.appendChild(capa.lienzo.canvas).id = 'canvasindividualcapa' + capa.id

}

function agregarContenidoGrupo(grupo) {
    const ubic = document.getElementById('contenido' + grupo.id)
    const borrar = ubic.querySelectorAll('.representacionCapa');
    for (const cap of borrar) {
        cap.remove()
    }

    for (const capa of grupo.contenido) {
        if (capa.tipoCapa === 'grupo') {
            agregarCapaGrupo(ubic, capa)
            if (capa.contenido !== 0) {
                agregarContenidoGrupo(capa)
            }
        } else {
            agregarCapaIndividual(ubic, capa)
        }
    }

}

function eliminarCapaActual() {
    let capaDios = false;
    if (capaActual.tipoCapa === 'grupo') {
        if (capaActual.id === 0) {
            capaDios = true
        }
    }
    if (!capaDios) {
        if (capaActual.tipoCapa === 'grupo') {
            mesaTrabajo.eliminarGrupoCapas(capaActual.id);
            document.getElementById('representacionGrupo' + capaActual.id).remove()
        } else {
            mesaTrabajo.eliminarCapa(capaActual.id);
            document.getElementById('representacionCapa' + capaActual.id).remove()
        }
        capaActual = mesaTrabajo.capas
        seleccionarCapa(capaActual.id, capaActual.tipoCapa)
        canvas.limpiar()
        mesaTrabajo.capas.renderizar(canvas);
    }

}

function moverCapaLista(capa, movimiento) {
    const indiceCapa = capa.capaPadre.obtenerIndiceCapa(capa);
    if (indiceCapa + movimiento >= 0 && indiceCapa + movimiento < capa.capaPadre.contenido.length) {
        capa.capaPadre.moverCapaIndice(capa, indiceCapa + movimiento)
        let capaMover;
        if (capaActual.tipoCapa === 'grupo') {
            capaMover = document.getElementById('representacionGrupo' + capaActual.id)
        } else {
            capaMover = document.getElementById('representacionCapa' + capaActual.id)
        }
        agregarContenidoGrupo(capa.capaPadre)

    }
    seleccionarCapa(capa.id, capa.tipoCapa)
}

function duplicarCapa() {
    if (capaActual.capaPadre) {
        mesaTrabajo.clonarCapa(capaActual.capaPadre, capaActual)
    }
    agregarContenidoGrupo(mesaTrabajo.capas)
    seleccionarCapa(capaActual.id, capaActual.tipoCapa)
}

function actualizarSelectorCapaPadre() {
    const select = document.getElementById('selectorCapaPadre')
    for (const borrar of select.querySelectorAll('option')) {
        borrar.remove();
    }

    for (const capa of mesaTrabajo.capasGrupoVivas) {
        if (capaActual !== capa) {
            let capaHijo = true;
            if (capaActual.tipoCapa === 'grupo') {
                if (capaActual.buscarGrupoCapas(capa.id) !== undefined) {
                    capaHijo = false;
                }
            }
            if (capaHijo) {
                if (capaActual.capaPadre === capa) {
                    select.insertAdjacentHTML('afterbegin', `
                    <option value="${capa.id} ">
                        ${capa.nombre}
                    </option>
                `);
                } else {
                    select.insertAdjacentHTML('afterbegin', `
                        <option value="${capa.id}"  ">
                            ${capa.nombre}
                        </option>
                    `);
                }
            }

        }
    }

    const capaDios = absoluteArt.mesaTrabajo.capas;
    if (capaActual !== capaDios) {
        if (capaActual.capaPadre === capaDios) {
            select.insertAdjacentHTML('afterbegin', `
                <option value="${capaDios.id} ">
                    ${capaDios.nombre}
                </option>
            `);
        } else {
            select.insertAdjacentHTML('afterbegin', `
                <option value="${capaDios.id}" ">
                    ${capaDios.nombre}
                </option>
                `);
        }
    }
}

function actualizarSelectorModoFusion() {
    const select = document.getElementById('selectorModoFusion')
    for (const borrar of select.querySelectorAll('option')) {
        borrar.remove();
    }

    const modosPegado = Object.keys(capaActual.lienzo.modosPegado)
    for (const modo of modosPegado) {
        if (capaActual.modoFusion !== modo) {
            select.insertAdjacentHTML('afterbegin', `
                    <option value="${modo}">
                        ${modo}
                    </option>
                `);
        } else {
            select.insertAdjacentHTML('afterbegin', `
                    <option value="${modo}" disabled selected>
                        ${modo}
                    </option>
                `);
        }
    }
}

function cambiarCapaGrupo() {
    const nuevaCapaPadre = mesaTrabajo.capas.buscarGrupoCapas(Number(document.getElementById('selectorCapaPadre').value));
    mesaTrabajo.capas.moverCapaDeGrupo(capaActual, nuevaCapaPadre)
    agregarContenidoGrupo(mesaTrabajo.capas)
    seleccionarCapa(capaActual.id, capaActual.tipoCapa)
}

function cambiarModoFusion() {
    const nuevoModoFusion = document.getElementById('selectorModoFusion').value
    capaActual.cambiarModoFusion(nuevoModoFusion)
}

function mostrarHsv(elemento) {
    document.getElementById('botonRGB').style.backgroundColor = 'white'
    elemento.style.backgroundColor = 'green'
    trazoActual.modeloColorComparador = 'hsv';
    for (const rgb of document.getElementsByClassName('rgb')) {
        rgb.style.display = 'none'
    }

    for (const hsv of document.getElementsByClassName('hsv')) {
        hsv.style.display = 'flex'
    }
}
function mostrarRgb(elemento) {
    document.getElementById('botonHSV').style.backgroundColor = 'white'
    elemento.style.backgroundColor = 'green'
    trazoActual.modeloColorComparador = 'rgb';
    for (const elem of document.getElementsByClassName('rgb')) {

        elem.style.display = 'flex'
    }

    for (const elem of document.getElementsByClassName('hsv')) {
        elem.style.display = 'none'
    }
}
class valTraz {
    constructor(tipoDue, nombVariable, dimiNom, max, min, ini, salto, clases = 'tolerancia verde') {
        this.nombVariable = nombVariable;
        this.dimiNom = dimiNom;
        this.tipoDue = tipoDue;
        this.max = max;
        this.min = min;
        this.ini = ini;
        this.salto = salto;
        this.clases = clases;
    }
}

const trazoActual = {
    suavizado: {},
    ruido: {},
    toleranciaCanal: {
        rgb: {},
        hsv: {},
    },
    reflejarCanal: {
        rgb: {},
        hsv: {},
    },
    sensibilidad: {
        presion: {},
        msPx: {},
        inclinacionX: {},
        inclinacionY: {},
        inclinacionGeneral: {},
    }
}

const valoresTrazo = [
    //           dueño , nombre , diminutivo nombre , maximo , minimo , inicial , salto , clases
    new valTraz('configuracionesLapiz', 'trazoActual.grosor', 'grosor', 300, 1, 10, 1),
    new valTraz('configuracionesLapiz', 'trazoActual.opacidadPrincipal', 'opprin', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.opacidadSecundaria', 'opsecu', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.separacion', 'sep', 5, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.flujo', 'flujo', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.anchoInicial', 'ancIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.altoInicial', 'altoIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.rotacionInicial', 'rotIni', 360, 0, 0, 1),
    new valTraz('configuracionesLapiz', 'trazoActual.seguirRotacionTrayecto', 'segRot', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.rotacionSegunInclinacion', 'rotSegInc', 1, 0, 0, 0.01),
    'suavizados',
    //#region suavizados
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.x', 'suavHor', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.y', 'suavVer', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.presion', 'suavPres', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.msPx', 'suavVel', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.inclinacionX', 'suavIncHor', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.inclinacionY', 'suavIncVer', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.alpha', 'suavAlp', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.grosor', 'suavGros', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.rotacion', 'suavRot', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.ancho', 'suavAnch', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.altura', 'suavAlt', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.h', 'suavH', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.s', 'suavS', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.suavizado.v', 'suavV', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.puntosSuavizado', 'puntSuav', 100, 2, 2, 1),
    //#endregion  

    //#region sensibilidad presion
    'sensibilidad presion',
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.grosor', 'sensGros', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.alpha', 'sensAlph', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.rotacion', 'sensRota', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.ancho', 'sensAnch', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.alto', 'sensAlto', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.h', 'sensH', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.s', 'sensS', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.presion.v', 'sensV', 1, -1, 0, 0.01),
    //#endregion  

    //#region sensibilidad msPx
    'sensibilidad velocidad',
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.grosor', 'sensGros', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.alpha', 'sensAlph', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.rotacion', 'sensRota', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.ancho', 'sensAnch', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.alto', 'sensAlto', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.h', 'sensH', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.s', 'sensS', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.msPx.v', 'sensV', 1, -1, 0, 0.01),
    //#endregion  

    //#region sensibilidad inclinacionX
    'sensibilidad inclinacion X',
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.grosor', 'sensGros', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.alpha', 'sensAlph', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.rotacion', 'sensRota', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.ancho', 'sensAnch', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.alto', 'sensAlto', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.h', 'sensH', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.s', 'sensS', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionX.v', 'sensV', 1, -1, 0, 0.01),
    //#endregion  

    //#region sensibilidad inclinacionY
    'sensibilidad inclinacion Y',
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.grosor', 'sensGros', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.alpha', 'sensAlph', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.rotacion', 'sensRota', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.ancho', 'sensAnch', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.alto', 'sensAlto', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.h', 'sensH', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.s', 'sensS', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionY.v', 'sensV', 1, -1, 0, 0.01),
    //#endregion  

    //#region sensibilidad inclinacionGeneral
    'sensibilidad inclinacion general',
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.grosor', 'sensGros', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.alpha', 'sensAlph', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.rotacion', 'sensRota', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.ancho', 'sensAnch', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.alto', 'sensAlto', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.h', 'sensH', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.s', 'sensS', 1, -1, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sensibilidad.inclinacionGeneral.v', 'sensV', 1, -1, 0, 0.01),
    //#endregion  

    //#region inicio fin
    'Inicio Fin',
    new valTraz('configuracionesLapiz', 'trazoActual.cantPuntosInicio', 'durIni', 200, 0, 0, 1),
    new valTraz('configuracionesLapiz', 'trazoActual.cantPuntosFin', 'durFin', 200, 0, 0, 1),
    new valTraz('configuracionesLapiz', 'trazoActual.grosorInicio', 'grosIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.grosorFin', 'grosFin', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.alphaInicio', 'alpIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.alphaFin', 'alpFin', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.rotacionInicio', 'rotInic', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.rotacionFin', 'rotFin', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.anchoInicio', 'anchIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.anchoFin', 'anchFin', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.altoInicio', 'altIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.altoFin', 'altFin', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.hInicio', 'hInici', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.hFin', 'hFini', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sInicio', 'sIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.sFin', 'sFin', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.vInicio', 'vIni', 1, 0, 1, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.vFin', 'vFin', 1, 0, 1, 0.01),
    //#endregion  

    //#region ruido
    'ruido',
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.y', 'ruiVer', 10, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.x', 'ruiHor', 10, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.alpha', 'ruiAlp', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.grosor', 'ruiGro', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.rotacion', 'ruiRot', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.ancho', 'ruiAnc', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.alto', 'ruiAlt', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.h', 'ruiH', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.s', 'ruiS', 1, 0, 0, 0.01),
    new valTraz('configuracionesLapiz', 'trazoActual.ruido.v', 'ruiV', 1, 0, 0, 0.01),
    //#endregion 
    //  de aca pa abajo son cosas del balde 
    //#region inicio
    new valTraz('confBald', 'trazoActual.toleranciaCanal.rgb.r', 'TolR', 1, 0, 0, 0.01, 'tolerancia rojo rgb'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.rgb.r', 'RefR', 1, 0, 0, 0.01, 'tolerancia compensacion rojo rgb'),
    new valTraz('confBald', 'trazoActual.toleranciaCanal.rgb.g', 'TolG', 1, 0, 0, 0.01, 'tolerancia verde rgb'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.rgb.g', 'RefG', 1, 0, 0, 0.01, 'tolerancia compensacion verde rgb'),
    new valTraz('confBald', 'trazoActual.toleranciaCanal.rgb.b', 'TolB', 1, 0, 0, 0.01, 'tolerancia azul rgb'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.rgb.b', 'RefB', 1, 0, 0, 0.01, 'tolerancia compensacion azul rgb'),

    new valTraz('confBald', 'trazoActual.toleranciaCanal.hsv.h', 'TolH', 360, 0, 0, 0.01, 'tolerancia degradado h hsv" style="display: none;'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.hsv.h', 'RefH', 1, 0, 0, 0.01, 'tolerancia compensacion degradado h hsv" style="display: none;'),
    new valTraz('confBald', 'trazoActual.toleranciaCanal.hsv.v', 'TolV', 1, 0, 0, 0.01, 'tolerancia degradado v hsv" style="display: none;'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.hsv.v', 'RefV', 1, 0, 0, 0.01, 'tolerancia compensacion degradado v hsv" style="display: none;'),
    new valTraz('confBald', 'trazoActual.toleranciaCanal.hsv.s', 'TolS', 1, 0, 0, 0.01, 'tolerancia degradado s hsv" style="display: none;'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.hsv.s', 'RefS', 1, 0, 0, 0.01, 'tolerancia compensacion degradado s hsv" style="display: none;'),

    new valTraz('confBald', 'trazoActual.toleranciaCanal.alpha ', 'TolA', 1, 0, 0, 0.01, 'tolerancia gris'),
    new valTraz('confBald', 'trazoActual.reflejarCanal.alpha ', 'RefA', 1, 0, 0, 0.01, 'tolerancia gris compensacion '),
    //#endregion
]


function listarValoresTrazo() {
    for (const valor of valoresTrazo) {
        if (valor.constructor.name === 'valTraz') {

            const ubi = document.getElementById(valor.tipoDue)
            if (valor.nombVariable !== 'trazoActual.rotacionInicial') {
                ubi.insertAdjacentHTML('beforeend', `
                    <div class="${valor.clases}"  >
                        <p>${valor.dimiNom}</p>
                        <input type="range" name=""
                            oninput="document.getElementById('number${valor.nombVariable}').value = this.value, ${valor.nombVariable} = Number(this.value)"
                            value="${valor.ini}" id="rango${valor.nombVariable}" min="${valor.min}" max="${valor.max}" step="${valor.salto}">
                        <input type="number" name=""
                            oninput="document.getElementById('rango${valor.nombVariable}').value = this.value, ${valor.nombVariable} = Number(this.value)"
                            value="${valor.ini}" id="number${valor.nombVariable}" min="${valor.min}" max="${valor.max}" step="${valor.salto}">
                    </div>
                `);
            } else {
                ubi.insertAdjacentHTML('beforeend', `
                    <div class="${valor.clases}"  >
                        <p>${valor.dimiNom}</p>
                        <input type="range" name=""
                            oninput="document.getElementById('number${valor.nombVariable}').value = this.value, ${valor.nombVariable} = Number(this.value) / 360"
                            value="${valor.ini}" id="rango${valor.nombVariable}" min="${valor.min}" max="${valor.max}" step="${valor.salto}">
                        <input type="number" name=""
                            oninput="document.getElementById('rango${valor.nombVariable}').value = this.value, ${valor.nombVariable} = Number(this.value) / 360"
                            value="${valor.ini}" id="number${valor.nombVariable}" min="${valor.min}" max="${valor.max}" step="${valor.salto}">
                    </div>
                `);
            }


        } else {
            const ubi = document.getElementById('configuracionesLapiz')
            ubi.insertAdjacentHTML('beforeend', `
            <div class="tolerancia tolerancia gris "  >
                <p>${valor}</p>
            </div>
        `);
        }
    }
}
listarValoresTrazo();
function listarHerramientas() {
    for (const herramienta of pintor.listaHerramientas) {
        if (herramienta.categoria.nombre === 'sello')
            document.getElementById("sellos").insertAdjacentHTML('beforeend', `<option option value = "${herramienta.nombre}" > ${herramienta.nombre}</option > `);
        else
            document.getElementById("herramientas").insertAdjacentHTML('beforeend', `<option option value = "${herramienta.nombre}" > ${herramienta.nombre}</option > `);
    }
    const modosDIbujo = Object.keys(canvas.modosPegado)
    for (const nombre of modosDIbujo) {
        document.getElementById("modoDibujoHerramienta").insertAdjacentHTML('beforeend', `<option option value = "${nombre}" > ${nombre}</option > `);
    }
}
listarHerramientas();


let opacidadPrincipal = 1;
let opacidadSecundaria = 1;
let alphaCompararBalde = 1;

function obtenerColores() {
    const rgba = [{
        r: hexToRgb(document.getElementById('colorPrincipal').value).r,
        g: hexToRgb(document.getElementById('colorPrincipal').value).g,
        b: hexToRgb(document.getElementById('colorPrincipal').value).b,
        a: opacidadPrincipal !== undefined ? opacidadPrincipal : 1
    }, {
        r: hexToRgb(document.getElementById('colorSecundario').value).r,
        g: hexToRgb(document.getElementById('colorSecundario').value).g,
        b: hexToRgb(document.getElementById('colorSecundario').value).b,
        a: opacidadSecundaria !== undefined ? opacidadSecundaria : 1
    }];
    return rgba;
}
function obtenerColorComparar(cordInicial) {
    if (trazoActual.compararColorDistinto) {
        return {
            r: hexToRgb(document.getElementById('colorCompararBalde').value).r,
            g: hexToRgb(document.getElementById('colorCompararBalde').value).g,
            b: hexToRgb(document.getElementById('colorCompararBalde').value).b,
            a: alphaCompararBalde
        }
    } else {
        const colorClickeado = capaActual.lienzo.obtenerPixel(cordInicial);
        return {
            r: colorClickeado.r,
            g: colorClickeado.g,
            b: colorClickeado.b,
            a: colorClickeado.a / 255,
        }
    }
}
function obtenerTrazoActual(cordInicial) {
    trazoActual.rgba = obtenerColores()
    trazoActual.puntoInicial = cordInicial
    trazoActual.semilla = Date.now()
    trazoActual.colorCompararBalde = obtenerColorComparar(cordInicial)
    const trazoGuardar = new trazo(
        trazoActual
    )
    return trazoGuardar;
}
function llenarElCanvasHSVcompleto() {
    const capa = mesaTrabajo.capas.contenido[0].lienzo;
    const canvas = capa.canvas;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const ANCHO = canvas.width;
    const ALTO = canvas.height;
    const MITAD_ALTO = (ALTO / 2) | 0;

    const imgData = ctx.createImageData(ANCHO, ALTO);
    const data = imgData.data;

    // Conversión HSV completo (H: 0-1, S: 0-1, V: 0-1) a RGB [0-255]
    function hsvToRgb(h, s, v) {
        const c = v * s;
        const hp = (h * 6) % 6;
        const x = c * (1 - Math.abs((hp % 2) - 1));
        const m = v - c;

        let r = 0, g = 0, b = 0;
        if (hp < 1) { r = c; g = x; }
        else if (hp < 2) { r = x; g = c; }
        else if (hp < 3) { g = c; b = x; }
        else if (hp < 4) { g = x; b = c; }
        else if (hp < 5) { r = x; b = c; }
        else { r = c; b = x; }

        return [
            ((r + m) * 255) | 0,
            ((g + m) * 255) | 0,
            ((b + m) * 255) | 0
        ];
    }

    // Precalculamos los valores de H para cada columna (2 ciclos)
    const hues = new Float32Array(ANCHO);
    for (let x = 0; x < ANCHO; x++) {
        hues[x] = ((x / ANCHO) * 2) % 1;
    }

    // Llenamos el buffer
    for (let y = 0; y < ALTO; y++) {
        const offsetFila = y * ANCHO * 4;

        let s, v;
        if (y < MITAD_ALTO) {
            // Mitad superior: S varía de 0.0 (arriba) a 1.0 (medio), V fijo en 1.0
            s = y / MITAD_ALTO;
            v = 1.0;
        } else {
            // Mitad inferior: S fija en 1.0, V varía de 1.0 (medio) a 0.0 (fondo)
            s = 1.0;
            v = 1.0 - ((y - MITAD_ALTO) / (ALTO - MITAD_ALTO));
        }

        for (let x = 0; x < ANCHO; x++) {
            const [r, g, b] = hsvToRgb(hues[x], s, v);
            const idx = offsetFila + (x * 4);

            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imgData, 0, 0);

    if (capa.buffer) {
        capa.buffer.set(new Uint32Array(imgData.data.buffer));
    }

    if (typeof mesaTrabajo.render === 'function') mesaTrabajo.render();
    else if (typeof mesaTrabajo.dibujar === 'function') mesaTrabajo.dibujar();
    mesaTrabajo.capas.preRenderizar()
    mesaTrabajo.capas.renderizar(canvasLienzo)


}
document.getElementById('cerrarConfCapa').click()

let clickeando = false;
const cuerpo = document.querySelector('body')
let tiempoUltimoMovimiento = 111;
let ultMov = { x: 0, y: 0 }
let clickInicial = false;
let cordenadaInicial = undefined;

canvasDom.addEventListener('pointerdown', (e) => {
    if (clickeando) return
    clickeando = true;
    clickInicial = true;
    cordenadaInicial = utiles.adaptarCordCanvas(e.clientX, e.clientY, canvasDom)
    cordenadaInicial.presion = (e.pointerType === 'pen') ? e.pressure : 1
    cordenadaInicial.inclinacionX = (e.pointerType === 'pen') ? e.tiltX : 0// inclinacion X
    cordenadaInicial.inclinacionY = (e.pointerType === 'pen') ? e.tiltY : 0// inclinacion Y
});

cuerpo.addEventListener('pointermove', (e) => {
    let movimientoActual = (performance.now() - tiempoUltimoMovimiento) / Math.hypot(e.clientX - ultMov.x, e.clientY - ultMov.y)
    if (movimientoActual === Infinity || Number.isNaN(movimientoActual)) movimientoActual = cordenada.maxMsPx;
    movimientoActual = Math.max(Math.min(movimientoActual, cordenada.maxMsPx), cordenada.minMsPx)
    if (clickeando) {

        if (clickInicial) {
            clickInicial = false;
            let velocidadInicial = movimientoActual;
            if (Math.abs(velocidadInicial - cordenada.maxMsPx) > Math.abs(velocidadInicial - cordenada.minMsPx)) {
                velocidadInicial = (velocidadInicial + cordenada.minMsPx) / 2
            } else {
                velocidadInicial = (velocidadInicial + cordenada.maxMsPx) / 2
            }
            mesaTrabajo.inicioClick({
                cordenada: new cordenada(
                    cordenadaInicial.x,
                    cordenadaInicial.y,
                    cordenadaInicial.presion,
                    velocidadInicial, // msPX
                    cordenadaInicial.inclinacionX, // inclinacion X
                    cordenadaInicial.inclinacionY // inclinacion Y
                    // alpha
                    // grosor
                    // rotacion 
                    // ancho
                ),
                lienzoReal: canvas,
                parametrosTrazo: obtenerTrazoActual(cordenadaInicial)
            })
        }

        const cordenadaActual = utiles.adaptarCordCanvas(e.clientX, e.clientY, canvasDom)
        mesaTrabajo.arrastreClick({
            cordenada: new cordenada(
                cordenadaActual.x,
                cordenadaActual.y,
                (e.pointerType === 'pen') ? e.pressure : 1, // presion
                movimientoActual, // msPX
                (e.pointerType === 'pen') ? e.tiltX : 0,// inclinacion X
                (e.pointerType === 'pen') ? e.tiltY : 0,// inclinacion Y
            ),
            lienzoReal: canvas
        })
    }
    ultMov = { x: e.clientX, y: e.clientY }
    tiempoUltimoMovimiento = performance.now()
});

cuerpo.addEventListener('pointerup', (e) => {
    if (clickeando) {
        let movimientoActual = (performance.now() - tiempoUltimoMovimiento) / Math.hypot(e.clientX - ultMov.x, e.clientY - ultMov.y)
        if (movimientoActual === Infinity || Number.isNaN(movimientoActual)) movimientoActual = cordenada.maxMsPx

        if (clickInicial) {
            clickInicial = false;
            let velocidadInicial = movimientoActual;
            if (Math.abs(velocidadInicial - cordenada.maxMsPx) > Math.abs(velocidadInicial - cordenada.minMsPx)) {
                velocidadInicial = (velocidadInicial + cordenada.minMsPx) / 2
            } else {
                velocidadInicial = (velocidadInicial + cordenada.maxMsPx) / 2
            }
            mesaTrabajo.inicioClick({
                cordenada: new cordenada(
                    cordenadaInicial.x,
                    cordenadaInicial.y,
                    cordenadaInicial.presion,
                    velocidadInicial,
                    cordenadaInicial.inclinacionX, // inclinacion X
                    cordenadaInicial.inclinacionY // inclinacion Y
                    // alpha
                    // grosor
                    // rotacion 
                    // ancho
                ),
                lienzoReal: canvas,
                parametrosTrazo: obtenerTrazoActual(cordenadaInicial)
            })
            mesaTrabajo.finClick({
                lienzoReal: canvas
            })
        } else {
            const cordenadaActual = utiles.adaptarCordCanvas(e.clientX, e.clientY, canvasDom)
            mesaTrabajo.finClick({
                cordenada: new cordenada(
                    cordenadaActual.x,
                    cordenadaActual.y,
                    (e.pointerType === 'pen') ? e.pressure : 1, // presion
                    Math.max(Math.min(movimientoActual, cordenada.maxMsPx), cordenada.minMsPx), //msPX
                    (e.pointerType === 'pen') ? e.tiltX : 0,// inclinacion X
                    (e.pointerType === 'pen') ? e.tiltY : 0,// inclinacion Y
                    // alpha
                    // grosor
                    // rotacion 
                    // ancho
                ),
                lienzoReal: canvas
            })
        }
    }

    clickeando = false;

});