const pi = 3.141592;
class preset {
    constructor({ trazo, categoria, subCategoria, clonado = false, nombre = ('preset ' + preset.contadorPresets), }) {
        this.trazo = trazo;
        this.id = preset.contadorPresets;
        this.nombre = nombre;
        this.categoria = categoria;
        this.subCategoria = subCategoria;
        if (!clonado) {
            preset.contadorPresets++;
            if (subCategoria === 'personalizados')
                preset.contadorPersonalizados++;
        }
        this.acomodarCordenadas()

    }
    static trayectosPresets = {
        pinceles: [[]],
        figuras: [[]],
    }
    static puntoInicialPreset = {
        pinceles: { x: 0, y: 0 },
        figuras: { x: 0, y: 0 }
    }
    static contadorPresets = 0;
    static contadorPersonalizados = 0

    static rgbaGeneralPresets = [{ r: 255, g: 162, b: 0, a: 1 }, { r: 0, g: 255, b: 255, a: 1 }]
    //static rgbaGeneralPresets = [{ r: 0, g: 255, b: 255, a: 1 }, { r: 255, g: 0, b: 0, a: 1 }]
    static rgbaFondoBorrar = { r: 0, g: 0, b: 0, a: 1 }
    static maximoGrosorRenderizar = 50

    static recalcularTrayectos({
        cantPuntos = 10,
        largo = 1,
        alto = 1,
        paddingHorizontal = 0,
        paddingVertical = 0
    }) {
        const tiposTrayectos = Object.keys(preset.trayectosPresets)
        for (const actual of tiposTrayectos) {
            preset.trayectosPresets[actual][0] = []
        }
        preset.puntoInicialPreset.pinceles.x = paddingHorizontal;
        preset.puntoInicialPreset.pinceles.y = alto / 2;

        largo -= paddingHorizontal * 2
        const tamanioSeccion = (pi * 2) / cantPuntos
        const altitud = alto / 2 - paddingVertical
        for (let i = 0; i <= cantPuntos; i++) {
            preset.trayectosPresets.pinceles[0].push(
                new cordenada(
                    largo * (tamanioSeccion * i / (pi * 2)),
                    Math.sin(tamanioSeccion * i).toFixed(5) * altitud
                ))
        }
        preset.puntoInicialPreset.figuras.x = paddingHorizontal;
        preset.puntoInicialPreset.figuras.y = paddingVertical;

        preset.trayectosPresets.figuras[0].push(
            new cordenada(
                0,
                0
            ),
            new cordenada(
                largo,
                alto - paddingVertical * 2
            ))
    }

    renderizarPreset({ canvas, recalcularTrayectos, tamanioCanvas = { height: canvas.offsetHeight * 2, width: canvas.offsetWidth * 2 }, cantPuntos, altitud, paddingHorizontal, paddingVertical, acomodarTamanioCanvas = true }) {
        if ((canvas.height !== tamanioCanvas.height || canvas.width !== tamanioCanvas.width) && acomodarTamanioCanvas) {
            canvas.height = tamanioCanvas.height
            canvas.width = tamanioCanvas.width
        }

        if (recalcularTrayectos) {
            preset.recalcularTrayectos({
                largo: canvas.width,
                alto: canvas.height,
                cantPuntos,
                altitud,
                paddingHorizontal,
                paddingVertical,
            })
        }

        const lienzoPreset = new lienzoHtml({
            largo: canvas.width,
            alto: canvas.height,
            canvas,
        })

        if (this.trazo.modoDibujo === 'borrar') {
            lienzoPreset.pintarRectangulo({
                x: 0,
                y: 0,
                largo: lienzoPreset.largo,
                alto: lienzoPreset.alto,
                r: preset.rgbaFondoBorrar.r,
                g: preset.rgbaFondoBorrar.g,
                b: preset.rgbaFondoBorrar.b,
                a: preset.rgbaFondoBorrar.a,
            })
        }

        let grosorOriginal = this.trazo.grosor
        if (this.trazo.grosor > preset.maximoGrosorRenderizar)
            this.trazo.grosor = preset.maximoGrosorRenderizar

        pintor.dibujar({
            lienzoDibujar: lienzoPreset,
            trazo: this.trazo,
            prepararSello: true,
        })

        this.trazo.grosor = grosorOriginal
    }

    clonar(clonarTrayecto) {
        return new preset({
            trazo: this.trazo.clonar(clonarTrayecto),
            nombre: this.nombre,
            categoria: this.categoria,
            subCategoria: this.subCategoria,
            clonado: true
        })
    }

    acomodarCordenadas() {
        if (pintor.obtenerHerramienta(this.trazo.herramienta).perteneceCategoria(pintor.obtenerCategoria("pinceles"))) {
            this.trazo.trayectos = preset.trayectosPresets.pinceles
            this.trazo.puntoInicial = preset.puntoInicialPreset.pinceles
        } else if (pintor.obtenerHerramienta(this.trazo.herramienta).perteneceCategoria(pintor.obtenerCategoria("figuras"))) {
            this.trazo.trayectos = preset.trayectosPresets.figuras
            this.trazo.puntoInicial = preset.puntoInicialPreset.figuras
        }
    }

    restablecer() {
        this.nombre = respaldosPreset[this.id].nombre
        this.categoria = respaldosPreset[this.id].categoria
        this.subCategoria = respaldosPreset[this.id].subCategoria
        this.trazo = respaldosPreset[this.id].trazo.clonar(false)
        this.acomodarCordenadas()
    }

}

const categoriaPresets = {
    todos: [],
    pinceles: [],
    borradores: [],
    figuras: [],

}
const respaldosPreset = [] // mismos elementos pero inmutables , para poder restablecer estados

function agregarPreset({ trazoPreset, nombre, categoria = trazoPreset.herramienta, subCategoria = 'generico' }) {
    if (!categoriaPresets[categoria])
        categoriaPresets[categoria] = {}

    if (!categoriaPresets[categoria][subCategoria])
        categoriaPresets[categoria][subCategoria] = []
    if (!categoriaPresets[categoria].todos)
        categoriaPresets[categoria].todos = []

    const nuevoPreset = new preset({
        trazo: trazoPreset.clonar(false),
        nombre: nombre,
        categoria,
        subCategoria
    })

    nuevoPreset.trazo.rgba = preset.rgbaGeneralPresets

    const respaldo = nuevoPreset.clonar(false)
    respaldo.trazo.trayectos = nuevoPreset.trazo.trayectos
    respaldo.trazo.puntoInicial = nuevoPreset.trazo.puntoInicial
    respaldo.trazo.rgba = nuevoPreset.trazo.rgba

    categoriaPresets[categoria][subCategoria].push(nuevoPreset)
    categoriaPresets[categoria].todos.push(nuevoPreset)
    categoriaPresets.todos.push(nuevoPreset)
    respaldosPreset.push(respaldo)

    return nuevoPreset
}

function presetsIniciales() {
    const figurasDibujar = pintor.obtenerCategoria('figurasSello').herramientas
    const modosDibujos = ['normal', 'borrar']
    const grosor = 20
    const separacioes = [0.1, 1,]

    const sellos = pintor.obtenerCategoria('sello').herramientas

    agregarPreset({
        categoria: 'pinceles',
        subCategoria: 'personalizados',
        trazoPreset: new trazo({
            herramienta: 'pincelSellos',
            grosor
        })
    })
    agregarPreset({
        categoria: 'borradores',
        subCategoria: 'personalizados',
        trazoPreset: new trazo({
            herramienta: 'pincelSellos',
            grosor,
            modoDibujo: 'borrar',
        })
    })
    agregarPreset({
        categoria: 'figuras',
        subCategoria: 'personalizados',
        trazoPreset: new trazo({
            herramienta: figurasDibujar[figurasDibujar.length - 1].nombre,
            grosor
        })
    })
    for (const separacion of separacioes) {
        for (const sello of sellos) {
            for (const figura of figurasDibujar) {
                agregarPreset({
                    categoria: 'figuras',
                    subCategoria: figura.nombre,
                    trazoPreset: new trazo({
                        herramienta: figura.nombre,
                        sello: sello.nombre,
                        grosor,
                        separacion,
                    })
                })

                agregarPreset({
                    categoria: 'figuras',
                    subCategoria: figura.nombre,
                    trazoPreset: new trazo({
                        herramienta: figura.nombre,
                        sello: sello.nombre,
                        grosor,
                        separacion,
                        redondearFigura: true,
                        suavizadoCiclico: true,
                        puntosSuavizado: 10,
                        suavizado: {
                            x: 1,
                            y: 1,
                        }
                    })
                })
            }
            for (const modoDibujo of modosDibujos) {
                agregarPreset({
                    categoria: modoDibujo === 'normal' ? 'pinceles' : 'borradores',
                    subCategoria: sello.nombre,
                    trazoPreset: new trazo({
                        herramienta: 'pincelSellos',
                        sello: sello.nombre,
                        modoDibujo,
                        grosor,
                        separacion
                    })
                })
                agregarPreset({
                    categoria: modoDibujo === 'normal' ? 'pinceles' : 'borradores',
                    subCategoria: sello.nombre,
                    trazoPreset: new trazo({
                        herramienta: 'pincelSellos',
                        sello: sello.nombre,
                        modoDibujo,
                        grosor,
                        separacion,
                        seguirRotacionTrayecto: 1,
                    })
                })
                agregarPreset({
                    categoria: modoDibujo === 'normal' ? 'pinceles' : 'borradores',
                    subCategoria: sello.nombre,
                    trazoPreset: new trazo({
                        herramienta: 'pincelSellos',
                        sello: sello.nombre,
                        modoDibujo,
                        grosor,
                        separacion,
                        inicioFin: {
                            duracion: {
                                inicio: 22,
                                fin: 22,
                            },
                            grosor: {
                                inicio: 0,
                                fin: 0,
                            },
                        },
                    })
                })
                agregarPreset({
                    categoria: modoDibujo === 'normal' ? 'pinceles' : 'borradores',
                    subCategoria: sello.nombre,
                    trazoPreset: new trazo({
                        herramienta: 'pincelSellos',
                        sello: sello.nombre,
                        modoDibujo,
                        grosor,
                        separacion,
                        inicioFin: {
                            duracion: {
                                inicio: 24,
                                fin: 24,
                            },
                            rotacion: {
                                inicio: 1,
                                fin: 1,
                            },
                        },
                    })
                })
            }
            agregarPreset({
                categoria: 'pinceles',
                subCategoria: sello.nombre,
                trazoPreset: new trazo({
                    herramienta: 'pincelSellos',
                    sello: sello.nombre,
                    grosor,
                    separacion,
                    inicioFin: {
                        duracion: {
                            inicio: 6,
                            fin: 6,
                        },

                        h: {
                            inicio: 0.12,
                            fin: 0.12,
                        },
                    },
                })
            })
            agregarPreset({
                categoria: 'pinceles',
                subCategoria: sello.nombre,
                trazoPreset: new trazo({
                    herramienta: 'pincelSellos',
                    sello: sello.nombre,
                    grosor,
                    separacion,
                    inicioFin: {
                        duracion: {
                            inicio: 12,
                            fin: 12,
                        },
                        s: {
                            inicio: 0,
                            fin: 0,
                        },
                    },
                })
            })
            agregarPreset({
                categoria: 'pinceles',
                subCategoria: sello.nombre,
                trazoPreset: new trazo({
                    herramienta: 'pincelSellos',
                    sello: sello.nombre,
                    grosor,
                    separacion,
                    inicioFin: {
                        duracion: {
                            inicio: 12,
                            fin: 12,
                        },
                        v: {
                            inicio: 0,
                            fin: 0,
                        },
                    },
                })
            })
            agregarPreset({
                categoria: 'pinceles',
                subCategoria: sello.nombre,
                trazoPreset: new trazo({
                    herramienta: 'pincelSellos',
                    sello: sello.nombre,
                    grosor,
                    separacion,
                    inicioFin: {
                        duracion: {
                            inicio: 25,
                        },
                        h: {
                            inicio: 1,
                        },
                    },
                })
            })
        }
    }
}

presetsIniciales()
