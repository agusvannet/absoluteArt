class categoriaValorTrazo {
    constructor(nombre, duenios = []) {
        this.nombre = nombre;
        this.contenido = [];
        this.duenios = duenios;
    }

    agregarValor(valor) {
        this.contenido.push(valor)
    }
}
class valorIndividual {
    constructor(categoria, nombre, accesoVariable = nombre, nombreCompleto = accesoVariable,) {
        this.categoria = categoria;
        this.nombre = nombre;
        this.accesoVariable = accesoVariable;
        this.nombreCompleto = nombreCompleto;
    }
}
class valorTrazo {
    constructor({ categoria, nombre, nombreCompleto, tipoValor, herramientasDuenias = [], herramientasIncompatibles = [] }) {
        this.nombre = nombre;
        this.nombreCompleto = nombreCompleto;
        this.categoria = categoria;
        this.tipoValor = tipoValor;
        this.herramientasDuenias = herramientasDuenias;
        this.herramientasIncompatibles = herramientasIncompatibles;
    }
    static categorias = []
}
class valorTrazoConjunto extends valorTrazo {
    constructor({ categoria, nombre, nombreCompleto, listaValores = [], tipoValor = 'conjunto', herramientasDuenias, herramientasIncompatibles }) {
        super({ categoria, nombre, nombreCompleto, tipoValor, herramientasDuenias, herramientasIncompatibles })
        this.listaValores = listaValores;
    }
}
class valorTrazoIndividual extends valorTrazo {
    constructor({
        idTrazo,
        categoria,
        nombre,
        nombreCompleto,
        tipoValorTrazo,
        accesoVariable,
        esPorcentual = false,
        tipoValor = 'numero',
        listaSelecciones,
        preVisualizable = false,
        esSeparacion = false,
        herramientasDuenias,
        herramientasIncompatibles,
        oninputExepcional = '',
        onchangeExepcional = '',
        accion = () => { console.log('accion no agregada') },
        funcionRenderizar = () => { console.trace('funcion renderizar no agregada') },
    }) {
        super({ categoria, nombre, nombreCompleto, tipoValor, herramientasIncompatibles, herramientasDuenias })

        this.nombre = nombre;
        this.oninputExepcional = oninputExepcional;
        this.onchangeExepcional = onchangeExepcional;
        this.idTrazo = idTrazo;
        this.accesoVariable = accesoVariable;
        this.esPorcentual = esPorcentual;
        this.tipoValorTrazo = tipoValorTrazo; // el tipo de valor estilo lo de ibis , en que seccion de la configuracion esta
        this.tipoValor = tipoValor; // numerico o seleccionable 
        this.nombreCompleto = nombreCompleto;
        this.categoria = categoria;
        this.listaSelecciones = listaSelecciones;
        this.preVisualizable = preVisualizable;
        this.esSeparacion = esSeparacion;
        this.accion = accion;
        this.funcionRenderizar = funcionRenderizar;
    }
    static categorias = []
}

const menu = {
    tiposHerramientas: ['pinceles'],
    tiposCategoriasValor: [],
    categoriaHerramientaActiva: 'figuras',
    subCategoriaHerramientaActiva: 'todos',
    idPresetActivo: 0,
    categoriaValorSeleccionada: 'basico',

    nombreColorSeleccionado: 'colorPrimarioSeleccionado',
    indiceColorSeleccionado: 0,

    clickeando: false,
    nombreElementoClickeado: undefined,
    tipoElementoClickeado: undefined,

    funcionPointerdown: undefined,
    funcionPointermove: undefined,
    funcionPointerup: undefined,
    funcionPointerleave: undefined,
    cancelarTrackeoEnPointerup: true,
    cancelarTrackeoEnPointerleave: false,

    equivalenciaNombres: {
        h: 'Tonalidad',
        s: 'Saturacion',
        v: 'Brillo',
        x: 'Horizontal',
        y: 'Vertical',
        msPx: 'Velocidad',
        duracion: 'Duracion',
        grosor: 'Grosor',
        alto: 'Alto',
        ancho: 'Ancho',
        rotacion: 'Rotacion',
        alpha: 'Opacidad',
    },
    categorizacionValores: {
        cordenadas: ['x', 'y'],
        color: ['h', 's', 'v'],
        geometrico: ['grosor', 'alto', 'ancho', 'rotacion', 'alpha',],
        Entradas: ['presion', 'msPx', 'inclinacionX', 'inclinacionY'],
    },
    trazoActivo: undefined,
    categoriasValores: {},
    valoresTrazo: [],
    cambiarPresetActivo(idNuevo) {
        this.idPresetActivo = idNuevo
        this.trazoActivo = categoriaPresets.todos[idNuevo].trazo
    },
    cambiarTipoHerramienta(nuevaHerramienta) {
        tipoHerramienta = nuevaHerramienta;
    },
    agregarGrupoValoresTrazo(valorTrazo) {
        if (!this.categoriasValores[valorTrazo.categoria]) {
            this.categoriasValores[valorTrazo.categoria] = new categoriaValorTrazo(valorTrazo.categoria)
        }
        this.categoriasValores[valorTrazo.categoria].agregarValor(valorTrazo)
    },
    cancelacionTrackeos() {
        menu.funcionPointerdown = undefined;
        menu.funcionPointermove = undefined;
        menu.funcionPointerup = undefined;
        menu.funcionPointerleave = undefined;

        menu.nombreElementoClickeado = undefined;
        menu.tipoElementoClickeado = undefined;
        menu.clickeando = false;
        menu.cancelarTrackeoEnPointerup = true;
        menu.cancelarTrackeoEnPointerleave = false;
    }
}
menu.categoriaHerramientaActiva = menu.tiposHerramientas[0]
menu.trazoActivo = categoriaPresets.todos[menu.idPresetActivo].trazo

function accionSiempreActivaOnclick(e) {
    desplegable.plegarFugazes(e)
}

const body = document.querySelector('body')


body.addEventListener('pointerdown', (e) => {
    menu.clickeando = true;
    if (menu.funcionPointerdown) {
        menu.funcionPointerdown(e)
    }
    accionSiempreActivaOnclick(e)
})


body.addEventListener('pointermove', (e) => {
    if (menu.funcionPointermove)
        menu.funcionPointermove(e)
})

body.addEventListener('pointerup', (e) => {
    if (menu.funcionPointerup)
        menu.funcionPointerup(e)

    if (menu.cancelarTrackeoEnPointerup)
        menu.cancelacionTrackeos()
})

body.addEventListener('pointerleave', (e) => {
    if (menu.funcionPointerleave)
        menu.funcionPointerleave(e)

    if (menu.cancelarTrackeoEnPointerleave)
        menu.cancelacionTrackeos()
})