

function acomodarProgresoRange(range) {
    range.style.setProperty('--progreso', `${((range.value - range.min) / (range.max - range.min)) * 100}%`);
}

function seterValue(range, valor) {
    range.value = valor
    acomodarProgresoRange(range)
}

function agregarCarpetaBotonesCategoriaPreset(subCategoria, categoria) {
    let ubicacion = document.getElementById('listaPresets').getElementsByClassName('lista')[0]
    if (!ubicacion.querySelector('.categoriaPreset.' + categoria)) {
        const carpetaNueva = document.createElement('div')
        carpetaNueva.classList.add('categoriaPreset')
        carpetaNueva.classList.add(categoria)
        ubicacion.append(carpetaNueva)
    }
    ubicacion = ubicacion.querySelector('.categoriaPreset.' + categoria)

    if (!ubicacion.querySelector('.subCategoriaPreset.' + subCategoria)) {
        const carpetaNueva = document.createElement('div')
        carpetaNueva.classList.add('subCategoriaPreset')
        carpetaNueva.classList.add(categoria)
        carpetaNueva.classList.add(subCategoria)
        ubicacion.append(carpetaNueva)
    }
}

function agregarCarpetasBotoncategoriaPreset(categoria) {
    let ubicacionBoton = document.getElementById('listaSubCategoriasPreset').querySelector('.lista')
    if (!ubicacionBoton.querySelector('.categoriaPresetBotones.' + categoria)) {
        if (!menu.tiposHerramientas.includes(categoria))
            menu.tiposHerramientas.push(categoria)
        const carpetaNueva = document.createElement('div')
        carpetaNueva.classList.add('categoriaPresetBotones')
        carpetaNueva.classList.add(categoria)
        ubicacionBoton.append(carpetaNueva)
        agregarBotonSubCategoriasPreset('todos', categoria)
    }
}

function agregarBotonSubCategoriasPreset(subCategoria, categoria) {
    let ubicacion = document.getElementById('listaSubCategoriasPreset').querySelector('.lista')
    if (ubicacion.querySelector('#botonSubCategoriaHerramienta' + subCategoria + categoria))
        return

    if (subCategoria !== 'todos')
        agregarCarpetaBotonesCategoriaPreset(subCategoria, categoria)
    agregarCarpetasBotoncategoriaPreset(categoria)

    ubicacion = ubicacion.querySelector('.categoriaPresetBotones.' + categoria)

    ubicacion.insertAdjacentHTML('beforeend', `
        <button button type="button" data-identificador="${subCategoria}" class="categoriaHerramienta" id="botonSubCategoriaHerramienta${subCategoria + categoria}" 
            onclick="
                cambiarSubCategoriaHerramientaActiva('${subCategoria}')
                listas.listaPresets.onscroll()
                ">
                <div class="contenedorImagen"></div>
            <p>${subCategoria}</p>
        </button>
    `);
}

function agregarPresetHtml(preset) {
    agregarBotonSubCategoriasPreset(preset.subCategoria, preset.categoria)
    const ubicacion = document.getElementById('listaPresets').querySelector('.subCategoriaPreset.' + preset.subCategoria + '.' + preset.categoria)
    let clases = 'preset '
    if (!pintor.obtenerHerramienta(preset.trazo.herramienta).perteneceCategoria(pintor.obtenerCategoria("pinceles")))
        clases += ' grande'
    ubicacion.insertAdjacentHTML('beforeend', `
        <div class="${clases}" id="preset-${preset.id}" data-identificador ="${preset.id}">
            <button type="button" class="presentacion" onclick =" cambiarPresetActivo(${preset.id}) ; ">
            <div class="contenedorImagen">

            </div>
            <div class="nombrePreset">${preset.nombre}</div>
            </button>
            <div class="acciones">
                <button type="button" class="boton accionPreset" onclick="
                    agregarPresetHtml(
                        agregarPreset({
                            trazoPreset : categoriaPresets.todos[Number(${preset.id})].trazo,
                            nombre : 'Personalizado '+ preset.contadorPersonalizados,
                            categoria :  categoriaPresets.todos[Number(${preset.id})].categoria,
                            subCategoria : 'personalizados'
                        })
                    );
                    listas.listaPresets.onscroll();
                ">
                    <img src="/interfaz/imagenes/botonNaranja.svg" alt="">
                </button>
            </div>
        </div>
    `);

}

function renderizarPreVisualizacionPreset(presRend, canvas, tamanioCanvas = { width: canvas.width, height: canvas.height }) {
    if (!canvas) {
        const preset = document.getElementById('preset-' + presRend.id);
        canvas = preset.querySelector('canvas')
    }
    if (!canvas)
        return
    presRend.renderizarPreset({
        canvas,
        tamanioCanvas,
        recalcularTrayectos: true,
        cantPuntos: 25,
        paddingHorizontal: 15,
        paddingVertical: 15,
    })

}

for (const preset of categoriaPresets.todos) {
    agregarPresetHtml(preset)
}

const renderizar = (preset) => {
    preset.renderizarPreset({
        canvas: document.getElementById('presentacionPresetActual').querySelector('canvas'),
        recalcularTrayectos: true,
        cantPuntos: 25,
        paddingHorizontal: 15,
        paddingVertical: 45,
    })
}

//#region cosas de configurar el trazo
const carpetasValoresTrazo = {}
//#region clases
class carpetaValor {
    constructor(valorProcedencia, carpeta, nombre, valorActual) {
        this.valorProcedencia = valorProcedencia;
        this.carpeta = carpeta;
        this.nombre = nombre;
        this.valorActual = valorActual;
    }
}

class carpetaValorSeleccionable extends carpetaValor {
    constructor(valorProcedencia, carpeta, nombre, valorActual, listaSeleccionables, lienzoVirtual, funcionRenderizar = () => { console.log('sin renderizador') }, imgPresentacion) {
        super(valorProcedencia, carpeta, nombre, valorActual)
        this.imgPresentacion = imgPresentacion
        this.lienzoVirtual = lienzoVirtual
        this.listaSeleccionables = listaSeleccionables
        this.funcionRenderizar = funcionRenderizar
    }

    actualizarValoresHtml() {
        const valorActual = (this.valorProcedencia.nombre) ? menu.trazoActivo[this.valorProcedencia.accesoVariable] : this.valorProcedencia
        this.valorActual.innerHTML = valorActual;
        this.listaSeleccionables.dataset.idtrazo = menu.idPresetActivo
        if (this.lienzoVirtual && this.imgPresentacion) {
            if (
                (this.lienzoVirtual.width !== this.imgPresentacion.offsetWidth * 2 ||
                    this.lienzoVirtual.alto !== this.imgPresentacion.offsetHeight * 2) &&
                (this.imgPresentacion.offsetWidth !== 0 ||
                    this.imgPresentacion.offsetHeight !== 0)) {
                this.lienzoVirtual.redimenzionar(this.imgPresentacion.offsetWidth * 2, this.imgPresentacion.offsetHeight * 2)

            }

            this.funcionRenderizar(this.lienzoVirtual, valorActual)
            this.imgPresentacion.src = this.lienzoVirtual.canvas.toDataURL()
        }
    }
}

class carpetaValorSwitch {
    constructor(valorProcedencia, carpeta, divSwitch) {
        this.valorProcedencia = valorProcedencia;
        this.carpeta = carpeta;
        this.divSwitch = divSwitch;
    }

    switchear() {
        let returnar = false;
        if (this.divSwitch.classList.contains('activo')) {
            this.divSwitch.classList.remove('activo')
            this.divSwitch.classList.add('inactivo')
        } else {
            this.divSwitch.classList.add('activo')
            this.divSwitch.classList.remove('inactivo')
            returnar = true
        }
        return returnar
    }

    actualizarValoresHtml() {
        this.divSwitch.dataset.idtrazo = menu.idPresetActivo
        const valorActual = menu.trazoActivo[this.valorProcedencia.accesoVariable]
        if (!valorActual) {
            this.divSwitch.classList.remove('activo')
            this.divSwitch.classList.add('inactivo')
        } else {
            this.divSwitch.classList.add('activo')
            this.divSwitch.classList.remove('inactivo')
        }
    }

}

class carpetaValorAccion {
    constructor(valorProcedencia, carpeta, accion) {
        this.valorProcedencia = valorProcedencia;
        this.carpeta = carpeta;
        this.accion = accion;
    }

    accion(id) {
        this.accion(id)
    }

    actualizarValoresHtml() {
        this.carpeta.dataset.idtrazo = menu.idPresetActivo
    }
}

class carpetaValorTrazoNumerico extends carpetaValor {
    constructor(valorProcedencia, carpeta, botonMenos, botonMas, range, nombre, valorActual) {
        super(valorProcedencia, carpeta, nombre, valorActual)
        this.botonMenos = botonMenos;
        this.botonMas = botonMas;
        this.range = range;
    }
    sumarPaso() {
        const valor = Number(this.range.value)
        seterValue(this.range, Math.min(Number(this.range.max), valor + Number(this.range.step)))
        this.valorActual.innerHTML = this.range.value

        return Number(this.range.value)
    }

    restarPaso() {
        const valor = Number(this.range.value)
        seterValue(this.range, Math.max(Number(this.range.min), valor - Number(this.range.step)))
        this.valorActual.innerHTML = this.range.value
        return Number(this.range.value)
    }

    actualizarValor() {
        this.valorActual.innerHTML = Number(this.range.value)
    }

    actualizarNumerosHtml() {
        seterValue(this.range, categoriaPresets.todos[menu.idPresetActivo].trazo.obtenerValorString(this.valorProcedencia.accesoVariable))
        this.actualizarValor()
    }

    actualizarValoresHtml() {
        this.actualizarNumerosHtml()
        this.range.dataset.idtrazo = menu.idPresetActivo
        this.botonMas.dataset.idtrazo = menu.idPresetActivo
        this.botonMenos.dataset.idtrazo = menu.idPresetActivo
        this.range.dataset.idtrazo = menu.idPresetActivo
        this.botonMas.dataset.idtrazo = menu.idPresetActivo
        this.botonMenos.dataset.idtrazo = menu.idPresetActivo
    }
}

class carpetaConjunto {
    constructor(valorProcedencia, carpeta, rangeJefe, contenedorInputs, valorActualJefe, carpetasHijas = []) {
        this.valorProcedencia = valorProcedencia;
        this.carpeta = carpeta;
        this.rangeJefe = rangeJefe;
        this.valorActualJefe = valorActualJefe;
        this.carpetasHijas = carpetasHijas;
        this.contenedorInputs = contenedorInputs;
    }

    darPaso(multiplicadorPaso = 1) {
        const valor = Number(this.rangeJefe.value)
        this.rangeJefe.value =
            Math.max(
                Number(this.rangeJefe.min),
                Math.min(
                    valor + this.rangeJefe.step * Number(multiplicadorPaso),
                    Number(this.rangeJefe.max),
                )
            )
        this.valorActualJefe.innerHTML = this.rangeJefe.value
        this.actualizarNumerosHtml();
        return Number(this.rangeJefe.value)
    }
    setearValoresIndividuales() {
        for (const actual of this.carpetasHijas) {
            seterValue(actual.range, this.rangeJefe.value)
        }
    }
    actualizarValoresHtml() {
        let valorPromedio = 0, cantRanges = 0;
        for (const actual of this.carpetasHijas) {
            if (actual.valorProcedencia.tipoValor === 'numero') {
                cantRanges++;
                valorPromedio += menu.trazoActivo.obtenerValorString(actual.valorProcedencia.accesoVariable)
            }
            actual.actualizarValoresHtml()
        }
        valorPromedio = (valorPromedio / this.carpetasHijas.length).toFixed(2)
        seterValue(this.rangeJefe, valorPromedio)
        this.valorActualJefe.innerHTML = valorPromedio
        this.contenedorInputs.dataset.idTrazo = menu.idPresetActivo
        this.contenedorInputs.dataset.idtrazo = menu.idPresetActivo
    }
    actualizarNumerosHtml() {
        for (const actual of this.carpetasHijas) {
            if (actual.valorProcedencia.tipoValor === 'numero')
                actual.actualizarNumerosHtml();
        }
    }
}

//#endregion

//#region modificacion Html
function agregarValorAccion(ubicacion, valor, antesDespues = 'afterbegin') {
    ubicacion.insertAdjacentHTML(antesDespues, `
    <button class="valorPreset accion"  id="${valor.nombreCompleto}" data-idtrazo="${menu.idPresetActivo}" onclick="
            carpetasValoresTrazo['${valor.nombreCompleto}'].accion(Number(this.dataset.idtrazo));
            renderizar(categoriaPresets.todos[Number(this.dataset.idtrazo)]); 
            listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.dataset.idtrazo)))
        ">
        <p class="nombreAccion">${valor.nombre}</p>
    </button>
    `);

    const carpetaActual = document.getElementById(valor.nombreCompleto)

    carpetasValoresTrazo[valor.nombreCompleto] =
        new carpetaValorAccion(
            valor,
            carpetaActual,
            (id) => { valor.accion(id) },
        )
}

function agregarValorSeleccionable(ubicacion, valor, antesDespues = 'afterbegin') {
    ubicacion.insertAdjacentHTML(antesDespues, `
        <div class="valorPreset ${valor.categoria} " id="${valor.nombreCompleto}" data-idtrazo="${menu.idPresetActivo}">
            <div class="configuracionValor">
                <div class="texto"> 
                    <p class="nombreValor">${valor.nombre}</p>
                </div>
                <div class="desplegableValor plegado fugaz " id="${valor.nombreCompleto}Desplegable">
                    <div class=" contenido">
                        <div class="listaSeleccionables" onscroll=" listas.${valor.nombreCompleto}.onscroll()" data-idtrazo="${menu.idPresetActivo}">
                        </div>
                    </div>
                    <button class="boton" type="button" onclick="
                    desplegables.${valor.nombreCompleto + 'Desplegable'}.cambiarEstado()
                    ">
                        <p class="valorParametro">asd</p>
                    </button>
                </div>
            </div>
        </div>
    `);
    if (valor.preVisualizable) {
        document.getElementById(valor.nombreCompleto).insertAdjacentHTML('beforeend', `
            <div class="representacionCanvas">
                <img   id="${valor.nombreCompleto}Imagen"></img>
            </div>
        `);
    }
    const listaSeleccionables = ubicacion.querySelector('#' + valor.nombreCompleto + 'Desplegable').querySelector('.listaSeleccionables')
    for (const actual of valor.listaSelecciones) {
        listaSeleccionables.insertAdjacentHTML('beforeend', `
            <button type="button" data-idtrazo="${menu.idPresetActivo}" class="valorSeleccionable" data-identificador="${actual}" id="${valor.nombreCompleto + actual}" onclick="
                menu.trazoActivo.${valor.accesoVariable} = '${actual}' ;
                renderizar(categoriaPresets.todos[Number(this.parentNode.dataset.idtrazo)]); 
                carpetasValoresTrazo['${valor.nombreCompleto}'].actualizarValoresHtml('${actual}');
                listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.parentNode.dataset.idtrazo)))
                listas.listaValores.onscroll();
              ">
                <p>${actual}</p>
            </button>
        `);
        if (valor.preVisualizable) {
            const lugarCanvas = document.getElementById(valor.nombreCompleto + actual)
            lugarCanvas.insertAdjacentHTML('beforeend', `
            <div class="representacionCanvas">
                <div class="contenedorImagen">
                </div>
            </div>
        `);
        }
    }

    const carpetaActual = document.getElementById(valor.nombreCompleto)
    let lienzoPresentacion = undefined;
    let imagenPresentacion = undefined;
    const parametrosLista = {
        lista: document.getElementById(valor.nombreCompleto).querySelector('.listaSeleccionables'),
        categorias: ['valorSeleccionable'],
        nombre: valor.nombreCompleto,
        controles: true,
    }
    let funcioDesplegado = () => { }
    if (valor.preVisualizable) {
        imagenPresentacion = document.querySelector('#' + valor.nombreCompleto + 'Imagen')
        lienzoPresentacion = document.createElement('canvas')
        lienzoPresentacion = lienzos.obtener({ canvas: lienzoPresentacion, largo: lienzoPresentacion.width, alto: lienzoPresentacion.height })
        parametrosLista.funcionRenderizar = (identificador, canvasVirtual) => {
            valor.funcionRenderizar(
                lienzos.obtener({ canvas: canvasVirtual, largo: canvasVirtual.width, alto: canvasVirtual.height }),
                identificador
            )
        }
        listas[valor.nombreCompleto] =
            new listaRenderizableBarata(parametrosLista)

        funcioDesplegado = () => { listas[valor.nombreCompleto].onscroll() }

    } else {
        listas[valor.nombreCompleto] = new listaSimple(parametrosLista)
    }
    desplegables[valor.nombreCompleto + 'Desplegable'] =
        new desplegable({
            nombre: valor.nombreCompleto + 'Desplegable',
            carpeta: carpetaActual.querySelector('.desplegableValor'),
            fugaz: true,
            accionEspecialDeslegado: funcioDesplegado,
        })
    carpetasValoresTrazo[valor.nombreCompleto] =
        new carpetaValorSeleccionable(
            valor,
            carpetaActual,
            carpetaActual.getElementsByClassName('nombreValor')[0],
            carpetaActual.getElementsByClassName('valorParametro')[0],
            carpetaActual.getElementsByClassName('listaSeleccionables')[0],
            lienzoPresentacion,
            (canvas, elemento) => { valor.funcionRenderizar(canvas, elemento) },
            imagenPresentacion
        )
}

function agregarValorSwitch(ubicacion, valor, antesDespues = 'afterbegin') {
    ubicacion.insertAdjacentHTML(antesDespues, `
     <div class="valorPreset valorSwitch  ${valor.categoria}" id="${valor.nombreCompleto}" data-idtrazo = "${menu.idPresetActivo}">
            <div class="nombreValor">
                ${valor.nombre}
            </div>
            <button type="button" class="switch activo"  data-idtrazo = "${menu.idPresetActivo}"  onclick="
                menu.trazoActivo.${valor.accesoVariable} = carpetasValoresTrazo['${valor.nombreCompleto}'].switchear(this.dataset.idtrazo); 
                renderizar(categoriaPresets.todos[Number(this.dataset.idtrazo)]);
                listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.dataset.idtrazo)))
            ">
                <div class="bordesitoFondoSwitch">
                    <div class="fondoSwitch">
                        <div class="bolaSwitch"></div>
                    </div>
                </div>
            </button>
        </div>
        `);
    const carpetaActual = document.getElementById(valor.nombreCompleto)
    carpetasValoresTrazo[valor.nombreCompleto] =
        new carpetaValorSwitch(
            valor,
            carpetaActual,
            carpetaActual.querySelector('.switch'),
        )

    return carpetasValoresTrazo[valor.nombreCompleto]
}

function agregarValorNumerico(ubicacion, valor, antesDespues = 'afterbegin') {
    const rango = trazo.obtenerRangoValor(valor.accesoVariable)
    ubicacion.insertAdjacentHTML(antesDespues, `
        <div class="valorPreset ${valor.categoria}" id="${valor.nombreCompleto}" data-idtrazo = "${menu.idPresetActivo}">
                <div class="configuracionValor">
                     <div class="texto">
                         <p  class="nombreValor"> ${valor.nombre} </p>
                         <p class="valorParametro"></p>
                     </div>
                        <div class="inputs">
                            <button type="button" class="botonResta" data-idtrazo = "${menu.idPresetActivo}"
                                onclick="
                                    menu.trazoActivo.${valor.accesoVariable} = carpetasValoresTrazo['${valor.nombreCompleto}'].restarPaso(Number(this.dataset.idtrazo))
                                    renderizar(categoriaPresets.todos[this.dataset.idtrazo])
                                    listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.dataset.idtrazo)))
                                ">
                                    -
                            </button>
                         <div class="rangeCaja inputRange">
                         <input type="range" class="range" data-idtrazo = "${menu.idPresetActivo}"
                         oninput = "
                            acomodarProgresoRange(this)
                            menu.trazoActivo.${valor.accesoVariable} = Number(this.value) ;
                            renderizar(categoriaPresets.todos[Number(this.dataset.idtrazo)]) ;
                            carpetasValoresTrazo['${valor.nombreCompleto}'].actualizarValor(); 
                          " 
                          onchange="
                            listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.dataset.idtrazo)))
                          ${valor.onchangeExepcional}
                          ">
                     </div>
                 <button type="button" class="botonSuma" data-idtrazo = "${menu.idPresetActivo}"
                    onclick="
                       menu.trazoActivo.${valor.accesoVariable} = carpetasValoresTrazo['${valor.nombreCompleto}'].sumarPaso(Number(this.dataset.idtrazo)) 
                       renderizar(categoriaPresets.todos[this.dataset.idtrazo])
                       listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.dataset.idtrazo)))
                 ">
                     +
                 </button>
                 </div>
            </div>
        </div>
    `);
    const carpetaActual = document.getElementById(valor.nombreCompleto)
    carpetasValoresTrazo[valor.nombreCompleto] =
        new carpetaValorTrazoNumerico(
            valor,
            carpetaActual,
            carpetaActual.getElementsByClassName('botonResta')[0],
            carpetaActual.getElementsByClassName('botonSuma')[0],
            carpetaActual.getElementsByClassName('range')[0],
            carpetaActual.getElementsByClassName('nombreValor')[0],
            carpetaActual.getElementsByClassName('valorParametro')[0],
        )

    carpetasValoresTrazo[valor.nombreCompleto].range.min = rango.minimo
    carpetasValoresTrazo[valor.nombreCompleto].range.max = rango.maximo
    carpetasValoresTrazo[valor.nombreCompleto].range.step = rango.salto

    return carpetasValoresTrazo[valor.nombreCompleto]
}

function agregarValorConjunto(ubicacion, valor, antesDespues = 'afterbegin') {
    let asignacionesValores = ''
    for (const actual of valor.listaValores) {
        asignacionesValores += 'menu.trazoActivo.' + actual.accesoVariable + ' = Number(this.value) ;'
    }

    let asignacionesValoresBotonResta = ''
    for (const actual of valor.listaValores)
        asignacionesValoresBotonResta += 'menu.trazoActivo.' + actual.accesoVariable + ' = nuevoValorResta' + valor.nombreCompleto + ';'
    let asignacionesValoresBotonSuma = ''
    for (const actual of valor.listaValores)
        asignacionesValoresBotonSuma += 'menu.trazoActivo.' + actual.accesoVariable + ' = nuevoValorSuma' + valor.nombreCompleto + ';'

    ubicacion.insertAdjacentHTML(antesDespues, `
        <div class="conjuntoValoresPreset cerrado ${valor.categoria}"  id="${valor.nombreCompleto}">
            <div class="valorPreset">
                <div class="configuracionValor">
                    <div class="texto">
                        <p class="nombreValor"> ${valor.nombre} </p>
                        <p class="valorParametro">0</p>
                    </div>
                    <div class="inputs" data-idtrazo = "${menu.idPresetActivo}">
                        <button type="button" class="botonResta"  onclick ="
                        let nuevoValorResta${valor.nombreCompleto} = Number(carpetasValoresTrazo['${valor.nombreCompleto}'].darPaso(-1));
                        ${asignacionesValoresBotonResta}
                        carpetasValoresTrazo['${valor.nombreCompleto}'].actualizarNumerosHtml(); 
                        renderizar(categoriaPresets.todos[Number(this.parentNode.dataset.idtrazo)]) ;
                        ">
                        -
                        </button>
                        <div class="rangeCaja inputRange">
                            <input type="range" class="range rangeJefe"
                            onchange="listas.listaPresets.renderizarElemento(document.getElementById('preset-' + Number(this.parentNode.parentNode.dataset.idtrazo)))"
                            oninput ="${asignacionesValores}
                            this.parentNode.parentNode.parentNode.querySelector('.valorParametro').innerHTML = this.value;
                            carpetasValoresTrazo['${valor.nombreCompleto}'].actualizarNumerosHtml(); 
                            renderizar(categoriaPresets.todos[Number(this.parentNode.parentNode.dataset.idtrazo)]) ;
                            acomodarProgresoRange(this)
                            "
                            >
                        </div>
                        <button type="button" class="botonSuma" onclick="
                        let nuevoValorSuma${valor.nombreCompleto}=Number(carpetasValoresTrazo['${valor.nombreCompleto}'].darPaso());
                        ${asignacionesValoresBotonSuma}
                        carpetasValoresTrazo['${valor.nombreCompleto}'].actualizarNumerosHtml(); 
                        renderizar(categoriaPresets.todos[Number(this.parentNode.dataset.idtrazo)]) ;
                        ">
                        +
                        </button>
                    </div>
                </div>
            </div>
            <div class="lista">
                <div class="separacionValor"></div>

            </div>
            <button class="plegarDesplegarConjunto" type="button" onclick="
                let listaAlgo = this.parentNode;
                if(listaAlgo.classList.contains('abierto')){
                    listaAlgo.classList.add('cerrado')
                    listaAlgo.classList.remove('abierto')
                }else{
                    listaAlgo.classList.remove('cerrado')
                    listaAlgo.classList.add('abierto')
                }
                listas.listaValores.onscroll();
            ">
                <img src="/interfaz/imagenes/flechaLargaVertical.svg" alt="">
            </button>
        </div>
    `);
    const carpetaActual = document.getElementById(valor.nombreCompleto)
    const rangeJefe = carpetaActual.querySelector('.rangeJefe')
    const valorActualJefe = carpetaActual.querySelector('.valorParametro')
    const listaValores = carpetaActual.querySelector('.lista')
    const contenedorInputs = carpetaActual.querySelector('.inputs')
    carpetasValoresTrazo[valor.nombreCompleto] =
        new carpetaConjunto(
            valor,
            carpetaActual,
            rangeJefe,
            contenedorInputs,
            valorActualJefe
        )

    const rango = trazo.obtenerRangoValor(valor.listaValores[0].accesoVariable)


    rangeJefe.min = rango.minimo
    rangeJefe.max = rango.maximo
    rangeJefe.step = rango.salto

    for (const actual of valor.listaValores) {
        switch (actual.tipoValor) {
            case 'numero':
                carpetasValoresTrazo[valor.nombreCompleto].carpetasHijas.push(agregarValorNumerico(listaValores, actual, 'beforeend'))
                break;
            case 'seleccion':
                carpetasValoresTrazo[valor.nombreCompleto].carpetasHijas.push(agregarValorSeleccionable(listaValores, actual, 'beforeend'))
                break;
            case 'switch':
                carpetasValoresTrazo[valor.nombreCompleto].carpetasHijas.push(agregarValorSwitch(listaValores, actual, 'beforeend'))
                break;
            case 'accion':
                carpetasValoresTrazo[valor.nombreCompleto].carpetasHijas.push(agregarValorAccion(listaValores, actual, 'beforeend'))
                break;
            case 'conjunto':
                carpetasValoresTrazo[valor.nombreCompleto].carpetasHijas.push(agregarValorConjunto(listaValores, actual, 'beforeend'))
                break;
            default:
                console.log('a')
                break;
        }
    }
}

function agregarValoresTrazo() {
    for (const valor of menu.valoresTrazo) {
        let ubicacion = document.getElementById('listaValoresPreset')
        if (ubicacion.querySelector('.seccionCategoria.' + valor.categoria)) {
            ubicacion = ubicacion.querySelector('.seccionCategoria.' + valor.categoria)
        } else {
            ubicacion.insertAdjacentHTML('afterbegin', `
            <div class="seccionCategoria ${valor.categoria}" >
            </div>
            `);

            document.getElementById('categoriasValoresPreset').querySelector('.lista').insertAdjacentHTML('afterbegin', `
                <button button type = "button" class="categoriaValor ${valor.categoria}"  data-identificador="${valor.categoria}"  
                onclick = "
                mostrarCategoriaValorCorrecta('${valor.categoria}');
                listas.listaValores.acomodarEstadoBotones();
                " >
                    <div class="contenedorImagen"></div>
                    <p>${valor.categoria}</p>
                </button>
            `);
            ubicacion = ubicacion.querySelector('.seccionCategoria.' + valor.categoria)
        }

        if (!menu.tiposCategoriasValor.includes(valor.categoria)) {
            menu.tiposCategoriasValor.push(valor.categoria)
        }

        switch (valor.tipoValor) {
            case 'numero':
                agregarValorNumerico(ubicacion, valor);
                break;
            case 'seleccion':
                agregarValorSeleccionable(ubicacion, valor);
                break;
            case 'switch':
                agregarValorSwitch(ubicacion, valor);
                break;
            case 'accion':
                agregarValorAccion(ubicacion, valor);
                break;
            case 'conjunto':
                agregarValorConjunto(ubicacion, valor);
                break;
            default:
                ubicacion.insertAdjacentHTML('afterbegin', `
                    <div class="separacionValor" >
                    </div>`
                );
                break;
        }
    }
}

function actualizarValoresHtml() {
    for (const valor of menu.valoresTrazo) {
        if (valor.esSeparacion) continue
        carpetasValoresTrazo[valor.nombreCompleto].actualizarValoresHtml();
    }
    acomodarNombrePreset()
    renderizar(categoriaPresets.todos[menu.idPresetActivo])
}

function acomodarDisplaysNone() {
    for (const actual of menu.tiposCategoriasValor) {
        document.querySelector('.seccionCategoria.' + actual).style.display = 'none'
    }
    document.querySelector('.seccionCategoria.' + menu.categoriaValorSeleccionada).style.display = 'flex'
}

function acomodarNombrePreset() {
    const nombrePreset = categoriaPresets.todos[menu.idPresetActivo].nombre
    document.getElementById('nombrePreset').innerHTML = nombrePreset
    const presetActivo = document.getElementById('preset-' + menu.idPresetActivo)

    const modificadorPresetInput = document.getElementById('nombrePresetActivo')
    if (modificadorPresetInput) {
        modificadorPresetInput.placeholder = nombrePreset
        modificadorPresetInput.value = ''
    }
    if (presetActivo) {
        presetActivo.querySelector('.nombrePreset').innerHTML = nombrePreset
    }
}
function mostrarCategoriaValorCorrecta(categoria) {
    const categoriaOriginal = menu.categoriaValorSeleccionada
    const seccionCategoria = document.querySelector('.seccionCategoria.' + categoriaOriginal)
    seccionCategoria.style.display = 'none'
    seccionCategoria.parentNode.querySelector('.seccionCategoria.' + categoria).style.display = 'flex'

    const listaBotones = document.getElementById('categoriasValoresPreset').querySelector('.lista')

    const botonViejo = listaBotones.querySelector('.categoriaValor.' + menu.categoriaValorSeleccionada)
    const botonNuevo = listaBotones.querySelector('.categoriaValor.' + categoria)

    botonViejo.classList.remove('activa')
    botonNuevo.classList.add('activa')

    menu.categoriaValorSeleccionada = categoria
}
//#endregion
//#endregion

function mostrarSubCategoriaPreset(subCategoria) {
    if (subCategoria === 'todos' || menu.subCategoriaHerramientaActiva === 'todos') {
        const displayGeneral = subCategoria === 'todos' ? 'flex' : 'none'
        const listaSubCategorias = Object.keys(categoriaPresets[menu.categoriaHerramientaActiva])
        for (const actual of listaSubCategorias) {
            if (actual === 'todos')
                continue
            document.querySelector('.subCategoriaPreset.' + menu.categoriaHerramientaActiva + '.' + actual).style.display = displayGeneral
        }
        if (subCategoria !== 'todos')
            document.querySelector('.subCategoriaPreset.' + menu.categoriaHerramientaActiva + '.' + subCategoria).style.display = 'flex'

    } else {
        document.querySelector('.subCategoriaPreset.' + menu.categoriaHerramientaActiva + '.' + menu.subCategoriaHerramientaActiva).style.display = 'none'
        document.querySelector('.subCategoriaPreset.' + menu.categoriaHerramientaActiva + '.' + subCategoria).style.display = 'flex'
    }
}

class listaValorBoton {
    constructor(nombre, boton, valores = []) {
        this.nombre = nombre
        this.boton = boton
        this.valores = valores
    }
}
let listaBotones = undefined
function mostrarValoresCorrectos() {
    //#region esconder valores especificos
    const debeEsconder = (valor) => {
        if (valor.herramientasDuenias.includes('todos') && !valor.herramientasIncompatibles.includes(menu.categoriaHerramientaActiva))
            return false

        return !(valor.herramientasDuenias.includes(menu.categoriaHerramientaActiva) && !valor.herramientasIncompatibles.includes(menu.categoriaHerramientaActiva))
    }
    for (const valor of menu.valoresTrazo) {
        const display = debeEsconder(valor) ? 'none' : 'flex'
        carpetasValoresTrazo[valor.nombreCompleto].carpeta.style.display = display

        if (valor.tipoValor === "conjunto") {
            for (const subValor of valor.listaValores) {
                const subDisplay = debeEsconder(subValor) ? 'none' : 'flex'
                carpetasValoresTrazo[subValor.nombreCompleto].carpeta.style.display = subDisplay
            }
        }
    }
    //#endregion
    //#region esconder botones
    if (!listaBotones) {
        listaBotones = []

        listaBotonesHtml = document.getElementById('categoriasValoresPreset').querySelector('.lista').getElementsByClassName('categoriaValor')
        const listaListas = listas.listaValores.lista //seccionCategoria basico
        for (const actual of listaBotonesHtml) {
            listaBotones.push(
                new listaValorBoton(
                    actual.dataset.identificador,
                    actual,
                    listaListas.querySelector('.seccionCategoria.' + actual.dataset.identificador).children
                )
            )
        }
    }
    let primerBotonVisible = undefined
    let botonSeleccionadoTapado = false
    for (const actual of listaBotones) {

        let cantidadElementos = actual.valores.length
        for (const elemento of actual.valores) {
            if (elemento.style.display === 'none') {
                cantidadElementos--;
            }
        }
        if (cantidadElementos < 1) {
            if (actual.nombre === menu.categoriaValorSeleccionada)
                botonSeleccionadoTapado = true;
            actual.boton.style.display = 'none'
        } else {
            actual.boton.style.display = 'flex'
        }

        if (menu.categoriaValorSeleccionada === actual.nombre)
            botonSeleccionado = actual.boton

        if (actual.boton.display !== 'none' && !primerBotonVisible)
            primerBotonVisible = actual.boton
    }
    if (botonSeleccionadoTapado)
        primerBotonVisible.click()
    //#endregion
    listas.listaValores.onscroll()
}

function cambiarHerramientaActiva(categoriaHerramientaActiva, abrirPlegables = true) {
    //#region aomodar css
    const listaBotones = document.getElementById('seleccionHerramientas').querySelector('.contenido')
    const herramientaAnterior = listaBotones.querySelector('.categoriaSuperHerramienta.' + menu.categoriaHerramientaActiva)
    const herramientaNueva = listaBotones.querySelector('.categoriaSuperHerramienta.' + categoriaHerramientaActiva)

    herramientaAnterior.classList.remove('activa')
    herramientaNueva.classList.add('activa')

    //#endregion
    if (!menu.tiposHerramientas.includes(categoriaHerramientaActiva)) return

    //#region acomodar html y gestionMenu
    if (abrirPlegables) {
        const desplegable = document.getElementById('categoriasHerramienta')
        if (desplegable.classList.contains('plegado'))
            desplegable.querySelector('button.boton').onclick()
    }
    document.querySelector('.categoriaPreset.' + menu.categoriaHerramientaActiva).style.display = "none"
    document.querySelector('.categoriaPreset.' + categoriaHerramientaActiva).style.display = "flex"
    document.querySelector('.categoriaPresetBotones.' + menu.categoriaHerramientaActiva).style.display = "none"
    document.querySelector('.categoriaPresetBotones.' + categoriaHerramientaActiva).style.display = "flex"
    document.getElementById('nombreCantidadCategoriaActual').innerHTML = categoriaHerramientaActiva.slice(0, 1).toUpperCase() + categoriaHerramientaActiva.slice(1) + ' (' + categoriaPresets[categoriaHerramientaActiva].todos.length + ')'
    menu.categoriaHerramientaActiva = categoriaHerramientaActiva
    cambiarSubCategoriaHerramientaActiva('todos', abrirPlegables)
    mostrarValoresCorrectos();
    //#endregion
}

function cambiarSubCategoriaHerramientaActiva(subCategoria, abrirPlegables = true) {
    if (abrirPlegables)
        desplegables.configuracionPreset.desplegar()
    mostrarSubCategoriaPreset(subCategoria)
    menu.subCategoriaHerramientaActiva = subCategoria
    document.getElementById('nombreCantidadSubCategoriaActual').innerHTML = subCategoria.slice(0, 1).toUpperCase() + subCategoria.slice(1) + ' (' + categoriaPresets[menu.categoriaHerramientaActiva][subCategoria].length + ')'
    cambiarPresetActivo(categoriaPresets[menu.categoriaHerramientaActiva][subCategoria][0].id, abrirPlegables)
    listas.listaPresets.onscroll()
    listas.listaSubCategPreset.onscroll()
}

function acomodarAccesoRapidoGrosor() {
    const carpetaGrosor = document.getElementById('accesoRapidoGrosor')
    const presetActivo = categoriaPresets.todos[menu.idPresetActivo]
    carpetaGrosor.querySelector('.valorParametro').innerHTML = presetActivo.trazo.grosor
    const range = carpetaGrosor.querySelector('input')
    range.value = presetActivo.trazo.grosor
    range.min = carpetasValoresTrazo['grosor'].range.min
    range.max = carpetasValoresTrazo['grosor'].range.max
    acomodarProgresoRange(range)
}

function cambiarPresetActivo(id, abrirPlegables = true) {
    if (abrirPlegables)
        desplegables.configuracionPreset.desplegar()
    menu.cambiarPresetActivo(id);
    actualizarValoresHtml()
    acomodarAccesoRapidoGrosor()
}

