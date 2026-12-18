class listaSimple {
    constructor({ nombre, lista, categorias = [], tamanioLista = 'grande', controles = false, orientacion = 'vertical', controlesHTML = [] }) {
        this.lista = lista //objeto html
        this.categorias = categorias //lista de clases , en orden en que estan en la lista html
        this.tamanioLista = tamanioLista;
        this.controles = controles;
        this.nombre = nombre;
        this.orientacion = orientacion;
        this.controlesHTML = controlesHTML;
        if (controles)
            this.agregarBotones()
    }
    static movimientoChico = 0.2;
    obtenerTamanioScroll() {
        if (this.orientacion === 'vertical') {
            return this.lista.scrollHeight
        } else if (this.orientacion === 'horizontal') {
            return this.lista.scrollWidth
        }
    }
    obtenerTamanioInternoContenedor() {
        if (this.orientacion === 'vertical') {
            return this.lista.clientHeight
        } else if (this.orientacion === 'horizontal') {
            return this.lista.clientWidth
        }
    }
    obtenerScrollMaximo() {
        return this.obtenerTamanioScroll() - this.obtenerTamanioInternoContenedor()
    }
    obtenerDistanciaScroleada() {
        if (this.orientacion === 'vertical') {
            return this.lista.scrollTop
        } else if (this.orientacion === 'horizontal') {
            return this.lista.scrollLeft
        }
    }
    sumarScroll(suma) {
        if (this.orientacion === 'vertical') {
            this.lista.scrollTop += suma
        } else if (this.orientacion === 'horizontal') {
            this.lista.scrollLeft += suma
        }
    }
    setearScroll(valor) {
        if (this.orientacion === 'vertical') {
            this.lista.scrollTop = valor
        } else if (this.orientacion === 'horizontal') {
            this.lista.scrollLeft = valor
        }
    }
    obtenerTamanioLista() {
        if (this.orientacion === 'vertical') {


            return this.lista.offsetHeight
        } else if (this.orientacion === 'horizontal') {
            return this.lista.offsetWidth
        }
    }
    agregarBotones() {
        switch (this.tamanioLista) {
            case 'grande':
                this.agregarBotonesGrandes();
                break;

            case 'mediano':
                this.agregarBotonesMedianos();
                break;
            case 'chico':
                this.agregarBotonesChicos();
                break;
        }
    }
    agregarBotonesChicos() {
        const ubicacion = this.lista.parentNode;
        const agregarElemento = (antesDespues, signoScroll = 1, multiplicadorScroll = 1) => {
            ubicacion.insertAdjacentHTML(antesDespues, `
                <div class="botonesScroleo listaChica ${this.orientacion} ${this.nombre} ">
                    <button type="button" class="botonMovimientoChico"
                    onclick="
                        listas.${this.nombre}.scroleoSuave(Number(${signoScroll}));
                    ">
                        <img src="/interfaz/imagenes/flechitaChica.svg" alt="">
                    </button>
                    <button type="button" class="botonMovimientoMaximo"
                    onclick="
                        listas.${this.nombre}.scroleoCompleto(Number(${multiplicadorScroll}))
                    "> 
                        <img src="/interfaz/imagenes/flechitaChicaDoble.svg" alt="">
                    </button>
                </div>
            `);
        }

        agregarElemento('beforeend')
        agregarElemento('afterbegin', -1, 0)
    }
    agregarBotonesGrandes() {
        const contenedorBotones = document.createElement('div')
        contenedorBotones.classList.add('contenedorBotones')
        contenedorBotones.classList.add('listaGrande')
        contenedorBotones.classList.add(this.nombre)
        contenedorBotones.classList.add(this.orientacion)
        const agregarElemento = (multiplicadorScroll = -1) => {
            contenedorBotones.insertAdjacentHTML('beforeend', `
            <div class="botonesScroleo listaGrande ${this.nombre}">
                <button type="button" 
                onclick="
                    listas.${this.nombre}.scroleoCompleto(Number(${multiplicadorScroll}))
                ">
                    <img src="/interfaz/imagenes/flechitaGordita.svg" alt="">
                </button>
            </div>
        `);
        }
        agregarElemento()
        agregarElemento(1)

        this.lista.parentNode.append(contenedorBotones)
    }
    scroleoSuave(signo = 1) {
        this.sumarScroll(this.obtenerTamanioLista() * listaSimple.movimientoChico * signo)
        this.acomodarEstadoBotones()
    }
    scroleoCompleto(multiplicador = 1) {
        this.setearScroll(this.obtenerTamanioScroll() * multiplicador)
        this.acomodarEstadoBotones()
    }
    obtenerElementosActuales() {
        let contenedoresBuscar = [this.lista]
        for (const actual of this.categorias) {
            const nivelFinal = actual === this.categorias[this.categorias.length - 1]
            const encontrados = []

            for (const contenedor of contenedoresBuscar) {
                const elementosEncontrados = contenedor.getElementsByClassName(actual)
                for (const encontrado of elementosEncontrados) {
                    if (encontrado.style.display !== 'none' && encontrado.style.display !== '' || nivelFinal)
                        encontrados.push(encontrado)
                }
            }
            contenedoresBuscar = encontrados
        }

        return contenedoresBuscar
    }
    acomodarEstadoBotones() {
        if (!this.controles) return
        const scrolMaximo = this.obtenerScrollMaximo()
        const contenedoresBoton = this.lista.parentNode.querySelectorAll('.botonesScroleo.' + this.nombre)
        let tamanioOcupadoBotones = 0
        if (this.tamanioLista === 'chico') {
            if (this.orientacion === 'vertical') {
                tamanioOcupadoBotones = contenedoresBoton[0].offsetHeight * 2
            } else if (this.orientacion === 'horizontal') {
                tamanioOcupadoBotones = contenedoresBoton[0].offsetWidth * 2
            }
        }

        let displayBotones = 'flex'
        if (scrolMaximo - tamanioOcupadoBotones < 1) {
            displayBotones = 'none'
        }

        if (this.tamanioLista === 'chico') {
            for (const contenedor of contenedoresBoton) {
                contenedor.style.display = displayBotones
            }
        } else if (this.tamanioLista === 'grande') {
            this.lista.parentNode.querySelector('.contenedorBotones.' + this.nombre).style.display = displayBotones
        }

        const cambiarEstadoBotonesChico = (contenedor, habilitados = true) => {
            const botones = contenedor.querySelectorAll('button')
            for (const boton of botones) {
                boton.disabled = habilitados
            }
        }
        const cambiarEstadoBotonesGrande = (contenedor, display) => {
            contenedor.style.display = display
        }

        if (this.obtenerDistanciaScroleada() + 1 >= scrolMaximo) {
            if (this.tamanioLista === 'chico')
                cambiarEstadoBotonesChico(contenedoresBoton[1], true)
            if (this.tamanioLista === 'grande')
                cambiarEstadoBotonesGrande(contenedoresBoton[1], 'none')
        } else {
            if (this.tamanioLista === 'chico')
                cambiarEstadoBotonesChico(contenedoresBoton[1], false)
            if (this.tamanioLista === 'grande')
                cambiarEstadoBotonesGrande(contenedoresBoton[1], 'flex')
        }

        if (this.obtenerDistanciaScroleada() <= 0) {
            if (this.tamanioLista === 'chico')
                cambiarEstadoBotonesChico(contenedoresBoton[0], true)
            if (this.tamanioLista === 'grande')
                cambiarEstadoBotonesGrande(contenedoresBoton[0], 'none')
        } else {
            if (this.tamanioLista === 'chico')
                cambiarEstadoBotonesChico(contenedoresBoton[0], false)
            if (this.tamanioLista === 'grande')
                cambiarEstadoBotonesGrande(contenedoresBoton[0], 'flex')
        }

    }
    onscroll() {
        if (this.controles)
            this.acomodarEstadoBotones()
    }
}
class listaRenderizable extends listaSimple {
    constructor({
        lista,
        categorias = [],
        funcionRenderizar,
        tamanioLista,
        controles,
        nombre,
        orientacion,
        ultimosTamanios = {
            canvasRenderizado: { height: 1, width: 1 },
            elementoListado: 1,
            lista: 1,
        }
    }) {
        super({ lista, categorias, tamanioLista, controles, nombre, orientacion })
        this.ultimosTamanios = ultimosTamanios
        this.funcionRenderizar = funcionRenderizar //funcion que reciba el  lienzo y el id o cual sea el identificador , el ultimo debe ser el elemento listado
        this.elementosRenderizados = [] // elementos renderizados , para identificar que borrar o re dibujar o no tocar
        this.elementosVisibles = [] // elementos visibles , para 
    }
    obtenerElementosVisibles() {
        const listaElementosVisibles = this.obtenerElementosActuales()
        let canvas = listaElementosVisibles[0].querySelector('.contenedorImagen')


        if (canvas.offsetHeight === 0 || canvas.offsetWidth === 0)
            canvas = this.ultimosTamanios.canvasRenderizado
        this.ultimosTamanios.canvasRenderizado.heigoffsetHeightht = canvas.offsetHeight
        this.ultimosTamanios.canvasRenderizado.offsetWidth = canvas.offsetWidth

        let tamanioLista =
            this.orientacion === 'vertical' ?
                this.lista.offsetHeight :
                this.lista.offsetWidth

        if (tamanioLista === 0)
            tamanioLista = this.ultimosTamanios.lista
        this.ultimosTamanios.lista = tamanioLista

        let tamanioElemento =
            this.orientacion === 'vertical' ?
                listaElementosVisibles[0].offsetHeight :
                listaElementosVisibles[0].offsetWidth


        if (tamanioElemento === 0)
            tamanioElemento = this.ultimosTamanios.elementoListado
        this.ultimosTamanios.elementoListado = tamanioElemento

        const capacidadElementosVisibles = Math.round(tamanioLista / tamanioElemento)
        const elementosTapados = Math.floor(this.obtenerDistanciaScroleada() / tamanioElemento)

        if (capacidadElementosVisibles > listaElementosVisibles.length) {
            this.elementosVisibles = listaElementosVisibles
        } else {
            const elementosVisibles = []
            const limite =
                Math.min(
                    elementosTapados + capacidadElementosVisibles + 2,
                    listaElementosVisibles.length
                )
            for (let i = elementosTapados; i < limite; i++) {
                elementosVisibles.push(listaElementosVisibles[i])
            }
            this.elementosVisibles = elementosVisibles
        }

        return { height: canvas.offsetHeight, width: canvas.offsetWidth }
    }
    renderizarLista(limpiarInvisibles = true) {
        let tamanioCanvas = this.obtenerElementosVisibles()
        const elementosRenderizar = []
        const elementosRenderizados = []
        for (const actual of this.elementosVisibles) {
            const indice = this.elementosRenderizados.indexOf(actual)
            if (indice < 0) {
                elementosRenderizar.push(actual)
            } else {
                elementosRenderizados.push(this.elementosRenderizados.splice(indice, 1)[0])
            }
        }

        if (limpiarInvisibles)
            for (const elemento of this.elementosRenderizados)
                this.limpiarElemento(elemento)

        for (const elemento of elementosRenderizar) {
            this.renderizarElemento(elemento, tamanioCanvas)
            elementosRenderizados.push(elemento)
        }

        this.elementosRenderizados = elementosRenderizados;
    }
    renderizarElemento(elemento, tamanio) {
        const contenedor = elemento.querySelector('.contenedorImagen')
        const canvasPreExistente = contenedor.querySelector('canvas')
        const canvasAgregar = canvasPreExistente ? canvasPreExistente : document.createElement('canvas')
        canvasAgregar.height = tamanio.height * 2
        canvasAgregar.width = tamanio.width * 2
        contenedor.append(canvasAgregar)
        this.funcionRenderizar(elemento.dataset.identificador, canvasAgregar)
    }
    limpiarElemento(elemento) {
        const canvas = elemento.querySelector('.contenedorImagen').querySelector('canvas')
        if (canvas)
            canvas.remove()
    }
    limpiarElementos() {
        for (const actual of this.elementosRenderizados) {
            this.limpiarElemento(actual)
        }
        this.elementosRenderizados = []
        this.elementosVisibles = []
    }
    onscroll(limpiar = true) {
        if (this.controles)
            this.acomodarEstadoBotones();
        this.renderizarLista(limpiar);
    }
}

class listaRenderizableBarata extends listaRenderizable {
    constructor({
        lista,
        categorias = [],
        funcionRenderizar,
        tamanioLista,
        controles,
        nombre,
        orientacion,
        ultimosTamanios = {
            canvasRenderizado: { height: 1, width: 1 },
            elementoListado: 1,
            lista: 1,
        },
        canvasPrincipal = document.createElement('canvas'),
        ctxPrincipal = canvasPrincipal.getContext('2d')
    }) {
        super({ lista, categorias, tamanioLista, controles, nombre, orientacion, ultimosTamanios, funcionRenderizar })
        this.canvasPrincipal = canvasPrincipal
        this.ctxPrincipal = ctxPrincipal
        this.elementosRenderizados = [] // elementos renderizados , para identificar que borrar o re dibujar o no tocar
        this.elementosVisibles = [] // elementos visibles , para 
    }

    renderizarElemento(elemento, tamanio) {
        const contenedor = elemento.querySelector('.contenedorImagen')
        let imagenElemento = contenedor.querySelector('img')
        if (!imagenElemento) {
            imagenElemento = document.createElement('img')
            contenedor.append(imagenElemento)
        }
        if (!tamanio)
            tamanio = {
                width: imagenElemento.offsetWidth,
                height: imagenElemento.offsetHeight,
            }

        if (this.canvasPrincipal.width !== tamanio.width * 2 || this.canvasPrincipal.height !== tamanio.height * 2) {
            this.canvasPrincipal.width = tamanio.width * 2
            this.canvasPrincipal.height = tamanio.height * 2
        } else {
            this.ctxPrincipal.clearRect(0, 0, tamanio.width * 2, tamanio.height * 2)
        }

        this.funcionRenderizar(elemento.dataset.identificador, this.canvasPrincipal)
        imagenElemento.src = this.canvasPrincipal.toDataURL()
    }
    limpiarElemento(elemento) {
        const img = elemento.querySelector('.contenedorImagen').querySelector('img')
        if (img)
            img.removeAttribute("src");

    }
}

const listas = {
    listaPresets: new listaRenderizableBarata({
        lista: document.getElementById('listaPresets').querySelector('.lista'),
        categorias: ['categoriaPreset', 'subCategoriaPreset', 'preset'],
        nombre: 'listaPresets',
        controles: true,
        funcionRenderizar: (identificador, canvas) => {
            renderizarPreVisualizacionPreset(categoriaPresets.todos[identificador], canvas)
        }
    }),
    listaSubCategPreset: new listaRenderizableBarata({
        lista: document.getElementById('listaSubCategoriasPreset').querySelector('.lista'),
        categorias: ['categoriaPresetBotones', 'categoriaHerramienta'],
        tamanioLista: 'chico',
        nombre: 'listaSubCategPreset',
        controles: true,
        funcionRenderizar: (identificador, canvas) => {
            const presetDibujar = categoriaPresets[menu.categoriaHerramientaActiva][identificador][0]
            const padding = Math.round(window.innerHeight / 1080 * 6)
            const grosorOriginal = presetDibujar.trazo.grosor
            presetDibujar.trazo.grosor = Math.round(canvas.height / 100 * 10)
            presetDibujar.renderizarPreset({
                canvas,
                recalcularTrayectos: true,
                paddingHorizontal: padding,
                paddingVertical: padding,
                acomodarTamanioCanvas: false,
                tamanioCanvas: { height: canvas.offsetHeight * 2, width: canvas.offsetWidth * 2 }
            })
            presetDibujar.trazo.grosor = grosorOriginal
        }
    }),
    listaCategoriasValores: new listaRenderizableBarata({
        lista: document.getElementById('categoriasValoresPreset').querySelector('.lista'),
        categorias: ['categoriaValor'],
        tamanioLista: 'chico',
        orientacion: 'horizontal',
        nombre: 'listaCategoriasValores',
        controles: true,
        funcionRenderizar: (identificador, canvas) => {
            //console.trace(identificador, canvas, 'na', )
        }
    }),
    listaValores: new listaSimple({
        lista: document.getElementById('listaValoresPreset'),
        categorias: ['seccionCategoria'],
        nombre: 'listaValores',
        controles: true,
    }),
}
