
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
    constructor({ categoria, nombre, nombreCompleto, tipoValor, herramientasDuenias = [] }) {
        this.nombre = nombre;
        this.nombreCompleto = nombreCompleto;
        this.categoria = categoria;
        this.tipoValor = tipoValor;
        this.herramientasDuenias = herramientasDuenias;

    }

    static categorias = []
}

class valorTrazoConjunto extends valorTrazo {
    constructor({ categoria, nombre, nombreCompleto, listaValores = [], tipoValor = 'conjunto', herramientasDuenias }) {
        super({ categoria, nombre, nombreCompleto, tipoValor, herramientasDuenias })
        this.listaValores = listaValores;

    }
}

class valorTrazoIndividual extends valorTrazo {
    constructor({
        idTrazo, categoria, nombre,
        nombreCompleto, tipoValorTrazo, accesoVariable,
        esPorcentual = false, tipoValor = 'numero',
        listaSelecciones, preVisualizable = false,
        esSeparacion = false, herramientasDuenias,

        accion = () => { console.log('accion no agregada') },

        funcionRenderizar = () => { console.trace('funcion renderizar no agregada') }
    }) {
        super({ categoria, nombre, nombreCompleto, tipoValor, herramientasDuenias })

        this.nombre = nombre;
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
}

menu.categoriaHerramientaActiva = menu.tiposHerramientas[0]
menu.trazoActivo = categoriaPresets.todos[menu.idPresetActivo].trazo
const valoresIndividuales = [
    new valorIndividual('basico', 'grosor'),
    new valorIndividual('basico', 'separacion'),
    new valorIndividual('basico', 'flujo'),
    new valorIndividual('basico', 'Seguir Rotacion Trayecto', 'seguirRotacionTrayecto'),
    new valorIndividual('basico', 'anchoInicial'),
    new valorIndividual('basico', 'altoInicial'),
    new valorIndividual('basico', 'rotacionInicial'),
    new valorIndividual('suavizado', 'Puntos Suavizado', 'puntosSuavizado'),
]

function agregarSeparador(categoria) {
    /*
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria,
            esSeparacion: true,
            nombre: 's',
            nombreCompleto: 's',
            tipoValor: 's',
        })
    )*/
    console.log('separadores quitados , ya vere como soluciono eso  , descomentar cuando sepa  q hacerle')
}

function agregarValoresTrazo() {
    for (const actual of valoresIndividuales) {
        agregarSeparador(actual.categoria)
        menu.valoresTrazo.unshift(
            new valorTrazoIndividual({
                herramientasDuenias: ['pinceles', 'borradores', 'figuras'],
                categoria: actual.categoria,
                idTrazo: menu.idPresetActivo,
                nombre: actual.nombre,
                accesoVariable: actual.accesoVariable,
                nombreCompleto: actual.nombreCompleto,
            })
        )
    }
    menu.valoresTrazo.splice(1, 1)
    agregarSeparador('suavizado')
    const tiposSuavizado = Object.keys(menu.categorizacionValores)
    for (const actual of tiposSuavizado) {
        menu.valoresTrazo.unshift(
            new valorTrazoConjunto({
                categoria: 'suavizado',
                idTrazo: menu.idPresetActivo,
                nombre: 'suavizado ' + actual,
                nombreCompleto: 'suavizado' + actual,
                tipoValor: 'conjunto',
                listaValores: (() => {
                    const devolver = []
                    for (const elemento of menu.categorizacionValores[actual]) {
                        devolver.push(
                            new valorTrazoIndividual({
                                categoria: 'suavizado',
                                idTrazo: menu.idPresetActivo,
                                nombre: (menu.equivalenciaNombres[elemento] ? menu.equivalenciaNombres[elemento] : elemento),
                                accesoVariable: 'suavizado.' + elemento,
                                nombreCompleto: 'suavizado' + elemento,
                            })
                        )
                    }
                    return devolver
                })()
            })
        )
        agregarSeparador('suavizado')
    }
    menu.valoresTrazo.shift()
    for (const entrada of trazo.valoresSensibilidades) {
        menu.valoresTrazo.unshift(
            new valorTrazoConjunto({
                categoria: 'sensibilidad',
                idTrazo: menu.idPresetActivo,
                nombre: 'Sensibilidad a la ' + (menu.equivalenciaNombres[entrada] ? menu.equivalenciaNombres[entrada] : entrada),
                nombreCompleto: 'Sensibilidad' + entrada,
                tipoValor: 'conjunto',
                listaValores: (() => {
                    const devolver = []
                    for (const salida of trazo.valoresInicioFin) {
                        if (salida === 'duracion')
                            continue
                        devolver.push(
                            new valorTrazoIndividual({
                                categoria: 'sensibilidad',
                                idTrazo: menu.idPresetActivo,
                                nombre: (menu.equivalenciaNombres[salida] ? menu.equivalenciaNombres[salida] : salida),
                                accesoVariable: 'sensibilidad.' + entrada + '.' + salida,
                                nombreCompleto: 'sensibilidad' + entrada + salida,
                            })
                        )
                    }
                    return devolver
                })()
            })
        )
        agregarSeparador('sensibilidad')
    }
    menu.valoresTrazo.shift()
    for (const valor of trazo.valoresInicioFin) {
        menu.valoresTrazo.unshift(
            new valorTrazoConjunto({
                categoria: 'inicioFin',
                idTrazo: menu.idPresetActivo,
                nombre: (menu.equivalenciaNombres[valor] ? menu.equivalenciaNombres[valor] : valor) + ' Del Inicio Fin',
                nombreCompleto: 'valoriniciofin' + valor,
                tipoValor: 'conjunto',
                listaValores: (() => {
                    const returnar = [
                        new valorTrazoIndividual({
                            categoria: 'inicioFin',
                            idTrazo: menu.idPresetActivo,
                            nombre: 'Inicio',
                            accesoVariable: 'inicioFin.' + valor + '.inicio',
                            nombreCompleto: 'inicioFin' + valor + 'inicio',
                        }),
                        new valorTrazoIndividual({
                            categoria: 'inicioFin',
                            idTrazo: menu.idPresetActivo,
                            nombre: 'Fin',
                            accesoVariable: 'inicioFin.' + valor + '.fin',
                            nombreCompleto: 'inicioFin' + valor + 'fin',
                        }),
                    ]

                    if (valor === 'h' || valor === 'rotacion') {
                        returnar.push(
                            new valorTrazoIndividual({
                                categoria: 'inicioFin',
                                idTrazo: menu.idPresetActivo,
                                nombre: 'Multiplicar Valor',
                                accesoVariable: 'inicioFin.' + valor + '.multiplicarValor',
                                nombreCompleto: 'inicioFin' + valor + 'multiplicarValor',
                                tipoValor: 'switch',
                            })
                        )
                        returnar.push(
                            new valorTrazoIndividual({
                                categoria: 'inicioFin',
                                idTrazo: menu.idPresetActivo,
                                nombre: 'Camino Corto',
                                accesoVariable: 'inicioFin.' + valor + '.caminoCorto',
                                nombreCompleto: 'inicioFin' + valor + 'caminoCorto',
                                tipoValor: 'switch',
                            })
                        )
                    }

                    return returnar
                })()

            })
        )
        agregarSeparador('inicioFin')
    }
    menu.valoresTrazo.shift()
    const tiposRuido = Object.keys(menu.categorizacionValores)
    tiposRuido.splice(tiposRuido.indexOf('Entradas'), 1)
    for (const actual of tiposRuido) {
        menu.valoresTrazo.unshift(
            new valorTrazoConjunto({
                categoria: 'ruido',
                idTrazo: menu.idPresetActivo,
                nombre: 'ruido ' + actual,
                nombreCompleto: 'ruido' + actual,
                tipoValor: 'conjunto',
                listaValores: (() => {
                    const devolver = []
                    for (const elemento of menu.categorizacionValores[actual]) {
                        devolver.push(
                            new valorTrazoIndividual({
                                categoria: 'ruido',
                                idTrazo: menu.idPresetActivo,
                                nombre: (menu.equivalenciaNombres[elemento] ? menu.equivalenciaNombres[elemento] : elemento),
                                accesoVariable: 'ruido.' + elemento,
                                nombreCompleto: 'ruido' + elemento,
                            })
                        )
                    }
                    return devolver
                })()
            })
        )
        agregarSeparador('ruido')
    }
    menu.valoresTrazo.shift()
    const listaSellos = []
    for (const actual of pintor.obtenerCategoria('sello').herramientas) {
        listaSellos.unshift(actual.nombre)
    }
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Modo Dibujo',
            accesoVariable: 'modoDibujo',
            nombreCompleto: 'modoDibujo',
            tipoValor: 'seleccion',
            listaSelecciones: (() => {
                const devolver = []
                const modos = Object.keys(lienzoHtml.modosPegado)
                for (const actual of modos) {
                    devolver.push(actual)
                }
                devolver.splice(devolver.indexOf('copiar'), 1)
                return devolver
            })(),
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Sello dibujar',
            accesoVariable: 'sello',
            nombreCompleto: 'sello',
            tipoValor: 'seleccion',
            listaSelecciones: (() => {
                const devolver = []
                const listaOriginal = pintor.obtenerCategoria('sello').herramientas
                for (const actual of listaOriginal) {
                    devolver.push(actual.nombre)
                }
                return devolver
            })(),
            preVisualizable: true,
            funcionRenderizar: (lienzo, elemento) => {
                lienzo.limpiar()
                const padding = Math.round(window.innerHeight / 1080 * 5);
                pintor.obtenerHerramienta(elemento).usar({
                    x: lienzo.largo / 2,
                    y: lienzo.alto / 2,
                    grosor: lienzo.alto - padding,
                    rgb: preset.rgbaGeneralPresets,
                    a: 1,
                    lienzo,

                })
            }
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Figura dibujar',
            accesoVariable: 'herramienta',
            nombreCompleto: 'figuraDibujar',
            tipoValor: 'seleccion',
            listaSelecciones: (() => {
                const devolver = []
                const listaOriginal = pintor.obtenerCategoria('figurasSello').herramientas
                for (const actual of listaOriginal) {
                    devolver.push(actual.nombre)
                }
                return devolver
            })(),
            preVisualizable: true,

            funcionRenderizar: (lienzo, elemento) => {
                lienzo.limpiar()
                const grosor = Math.round(window.innerHeight / 1080 * 6);
                const trazoDibujar = new trazo({
                    herramienta: elemento,
                    motorPincel: 'pincelBarato',
                    separacion: .0,
                    grosor,
                    rgba: preset.rgbaGeneralPresets,
                    puntoInicial: new cordenada(grosor, grosor),
                    trayectos: [[new cordenada(0, 0), new cordenada(lienzo.largo - grosor * 2, lienzo.alto - grosor * 2)]]
                })
                pintor.dibujar({ lienzoDibujar: lienzo, trazo: trazoDibujar, prepararSello: true })
            }
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Pincel de Figura',
            accesoVariable: 'motorPincel',
            nombreCompleto: 'motorPincel',
            tipoValor: 'seleccion',
            listaSelecciones: (() => {
                const devolver = []
                const listaOriginal = pintor.obtenerCategoria("pinceles").herramientas
                for (const actual of listaOriginal) {
                    devolver.push(actual.nombre)
                }
                return devolver
            })(),
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Redondear Figura',
            accesoVariable: 'redondearFigura',
            nombreCompleto: 'redondearFigura',
            tipoValor: 'switch',
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'suavizado Ciclico',
            accesoVariable: 'suavizadoCiclico',
            nombreCompleto: 'suavizadoCiclico',
            tipoValor: 'switch',
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Respetar Verticalidad',
            accesoVariable: 'respetarSignoY',
            nombreCompleto: 'respetarSignoY',
            tipoValor: 'switch',
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Respetar Horizontalidad',
            accesoVariable: 'respetarSignoX',
            nombreCompleto: 'respetarSignoX',
            tipoValor: 'switch',
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.unshift(
        new valorTrazoIndividual({
            categoria: 'config',
            idTrazo: menu.idPresetActivo,
            nombre: 'Restablecer Preset',
            nombreCompleto: 'RestablecerPreset',
            tipoValor: 'accion',
            accion: (id) => {
                categoriaPresets.todos[id].restablecer();
                trazoActivo = categoriaPresets.todos[id].trazo;
                actualizarValoresHtml();
            }
        })
    )
    agregarSeparador('config')
    menu.valoresTrazo.pop()
}
agregarValoresTrazo()