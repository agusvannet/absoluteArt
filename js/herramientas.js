class herramientaDibujo extends herramienta {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    usar({ lienzo, lienzoIntermediario, trazo }) {
    }
    trazoComplejo() {
        return false
    }

    trazoValido(trazo) {
        return true;
    }
}
class figura extends herramientaDibujo {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    cordenadasRepetibles = false;
    trayectosNecesarios = 1;
    cordenadasNecesarios = [2]; // esto del trazo 0 ,  en caso de figuras porlomenos, en caso de una herramienta selectora libre seria del trazo 2
    trazoTerminado(trazo) {
        return trazo.trayectos.length >= this.trayectosNecesarios
    }
    trazoValido(trazo) {
        if (trazo.trayectos.length !== this.trayectosNecesarios) return false
        for (let i = 0; i < trazo.trayectos.length; i++) {
            if (trazo.trayectos[i].length !== this.cordenadasNecesarios[i]) return false
        }
        if (!this.condicionesEspeciales(trazo)) return false
        return true
    }

    condicionesEspeciales(trazo) {
        const tam = trazo.cajaDelimitadora();
        if (tam.alto * tam.largo <= 0) return false

        return true
    }

    trazoEnProceso(trazo) {

        if (trazo.trayectos.length < this.trayectosNecesarios) {
            for (let i = 0; i < trazo.trayectos.length; i++) {
                if (trazo.trayectos[i].length !== this.cordenadasNecesarios[i]) {
                    return false
                }
            }
            return true;
        }

        return false;
    }
}
class lineaSimple extends figura {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    usar({ lienzo, trazo, lienzoIntermediario }) { // ({ x1, y1, x2, y2, grosor, r, g, b, a })
        if (!this.trazoValido(trazo)) return
        lienzoIntermediario.lienzoComun.pintarLinea({
            x1: trazo.trayectos[0][0].x + trazo.puntoInicial.x,
            y1: trazo.trayectos[0][0].y + trazo.puntoInicial.y,
            x2: trazo.trayectos[0][1].x + trazo.puntoInicial.x,
            y2: trazo.trayectos[0][1].y + trazo.puntoInicial.y,
            grosor: trazo.grosor,
            r: trazo.rgba[0].r,
            g: trazo.rgba[0].g,
            b: trazo.rgba[0].b,
            a: trazo.rgba[0].a
        })
        lienzo.pegarLienzo({ lienzo: lienzoIntermediario.lienzoComun, x: 0, y: 0, modoPegado: trazo.modoDibujo })
    }
    condicionesEspeciales(trazo) {
        const tam = trazo.cajaDelimitadora();
        if (tam.alto + tam.largo <= 0) return false

        return true
    }
}
class rectanguloSimple extends figura {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }

    usar({ lienzo, trazo, lienzoIntermediario }) { // ({ x1, y1, x2, y2, grosor, r, g, b, a })
        if (!this.trazoValido(trazo)) return
        const lienzoUsar = lienzoIntermediario.lienzoComun;
        const caja = trazo.cajaDelimitadora();
        lienzoUsar.pintarRectangulo({
            x: trazo.puntoInicial.x + caja.x,
            y: trazo.puntoInicial.y + caja.y,
            largo: caja.largo,
            alto: caja.alto,
            r: trazo.rgba[0].r,
            g: trazo.rgba[0].g,
            b: trazo.rgba[0].b,
            a: trazo.rgba[0].a,
        })
        if (caja.largo > trazo.grosor * 2 && caja.alto > trazo.grosor * 2) {
            lienzoUsar.limpiarRectangulo({
                x: trazo.puntoInicial.x + trazo.grosor + caja.x,
                y: trazo.puntoInicial.y + trazo.grosor + caja.y,
                largo: caja.largo - trazo.grosor * 2,
                alto: caja.alto - trazo.grosor * 2,
            })

            if (trazo.rgba[1].a !== 0) {
                lienzoUsar.pintarRectangulo({
                    x: trazo.puntoInicial.x + trazo.grosor + caja.x,
                    y: trazo.puntoInicial.y + trazo.grosor + caja.y,
                    largo: caja.largo - trazo.grosor * 2,
                    alto: caja.alto - trazo.grosor * 2,
                    r: trazo.rgba[1].r,
                    g: trazo.rgba[1].g,
                    b: trazo.rgba[1].b,
                    a: trazo.rgba[1].a,
                })
            }
        }
        lienzo.pegarLienzo({ lienzo: lienzoUsar, x: 0, y: 0, modoPegado: trazo.modoDibujo })
    }
}
class elipseSimple extends figura {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }

    usar({ lienzo, trazo, lienzoIntermediario }) { // ({ x1, y1, x2, y2, grosor, r, g, b, a })
        if (!this.trazoValido(trazo)) return
        const lienzoUsar = lienzoIntermediario.lienzoComun;
        const caja = trazo.cajaDelimitadora();
        lienzoUsar.pintarElipse({
            x: trazo.puntoInicial.x + caja.x,
            y: trazo.puntoInicial.y + caja.y,
            largo: caja.largo,
            alto: caja.alto,
            r: trazo.rgba[0].r,
            g: trazo.rgba[0].g,
            b: trazo.rgba[0].b,
            a: trazo.rgba[0].a,
            rotacion: 0,
            inicio: 0,
            fin: Math.PI * 2
        })
        if (caja.largo > trazo.grosor * 2 && caja.alto > trazo.grosor * 2) {
            lienzoUsar.limpiarElipse({
                x: trazo.puntoInicial.x + trazo.grosor + caja.x,
                y: trazo.puntoInicial.y + trazo.grosor + caja.y,
                largo: caja.largo - trazo.grosor * 2,
                alto: caja.alto - trazo.grosor * 2,
                rotacion: 0,
                inicio: 0,
                fin: Math.PI * 2
            })

            if (trazo.rgba[1].a !== 0) {
                lienzoUsar.pintarElipse({
                    x: trazo.puntoInicial.x + trazo.grosor + caja.x,
                    y: trazo.puntoInicial.y + trazo.grosor + caja.y,
                    largo: caja.largo - trazo.grosor * 2,
                    alto: caja.alto - trazo.grosor * 2,
                    r: trazo.rgba[1].r,
                    g: trazo.rgba[1].g,
                    b: trazo.rgba[1].b,
                    a: trazo.rgba[1].a,
                    rotacion: 0,
                    inicio: 0,
                    fin: Math.PI * 2
                })
            }
        }
        lienzo.pegarLienzo({ lienzo: lienzoUsar, x: 0, y: 0, modoPegado: trazo.modoDibujo })
    }
}
class circuloSimple extends figura {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    usar({ lienzo, trazo, lienzoIntermediario }) {
        if (!this.trazoValido(trazo)) return
        const lienzoUsar = lienzoIntermediario.lienzoComun;
        const radio = Math.sqrt(Math.pow(trazo.trayectos[0][trazo.trayectos[0].length - 1].x, 2) + Math.pow(trazo.trayectos[0][trazo.trayectos[0].length - 1].y, 2))
        lienzoUsar.pintarCirculo({
            x: trazo.puntoInicial.x,
            y: trazo.puntoInicial.y,
            radio,
            r: trazo.rgba[0].r,
            g: trazo.rgba[0].g,
            b: trazo.rgba[0].b,
            a: trazo.rgba[0].a,
            rotacion: 0,
            inicio: 0,
            fin: Math.PI * 2
        })

        if (radio >= trazo.grosor) {
            lienzoUsar.limpiarCirculo({
                x: trazo.puntoInicial.x,
                y: trazo.puntoInicial.y,
                radio: radio - trazo.grosor,
                rotacion: 0,
                inicio: 0,
                fin: Math.PI * 2
            })
            if (trazo.rgba[1].a !== 0) {
                lienzoUsar.pintarCirculo({
                    x: trazo.puntoInicial.x,
                    y: trazo.puntoInicial.y,
                    radio: radio - trazo.grosor,
                    r: trazo.rgba[1].r,
                    g: trazo.rgba[1].g,
                    b: trazo.rgba[1].b,
                    a: trazo.rgba[1].a,
                    rotacion: 0,
                    inicio: 0,
                    fin: Math.PI * 2
                })
            }
        }
        lienzo.pegarLienzo({ lienzo: lienzoUsar, x: 0, y: 0, modoPegado: trazo.modoDibujo })
    }
    trazoValido(trazo) {
        if (Math.abs(trazo.trayectos[0][trazo.trayectos[0].length - 1].x) + Math.abs(trazo.trayectos[0][trazo.trayectos[0].length - 1].y) <= 0) return false
        return true
    }
}
class pincel extends herramientaDibujo {
    constructor({ nombre, categoria, trayectoMuyLargo }) {
        super({ nombre, categoria })
        this.trayectoMuyLargo = trayectoMuyLargo;

    }
    alphaSolapable = true;
    usar({ lienzo, lienzoIntermediario, trazo }) {

    }
    trazoComplejo(trazo) {
        if (trazo.trayectos[0].length > this.trayectoMuyLargo) return true

        return false;
    }

    trazoEnProceso(trazo) {
        return false
    }
}
class sello extends herramientaDibujo {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
}
class selloCuadrado extends sello {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    usar({ x, y, grosor, rgb, a, lienzo }) {
        lienzo.pintarRectangulo({ // pintarRectangulo({ x, y, largo, alto, r, g, b, a })
            x: x - Math.floor(grosor / 2),
            y: y - Math.floor(grosor / 2),
            largo: grosor,
            alto: grosor,
            r: rgb[0].r,
            g: rgb[0].g,
            b: rgb[0].b,
            a
        })
    }
}
class selloTest extends sello {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    usar({ x, y, grosor, rgb, a, lienzo }) { //pintarLinea({ x1, y1, x2, y2, grosor)
        lienzo.pintarRectangulo({ // pintarRectangulo({ x, y, largo, alto, r, g, b, a })
            x: x - Math.floor(grosor / 2),
            y: y - Math.floor(grosor / 2),
            largo: grosor / 4,
            alto: grosor / 4,
            r: rgb[0].r,
            g: rgb[0].g,
            b: rgb[0].b,
            a
        })

        lienzo.pintarRectangulo({ // pintarRectangulo({ x, y, largo, alto, r, g, b, a })
            x: x - (Math.floor(grosor / 2) - grosor / 3),
            y: y - (Math.floor(grosor / 2) - grosor / 3),
            largo: grosor / 4,
            alto: grosor / 4,
            r: rgb[0].r,
            g: rgb[0].g,
            b: rgb[0].b,
            a
        })
    }

}
class cuadradoDobleColor extends sello {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    usar({ x, y, grosor, rgb, a, lienzo }) {
        lienzo.pintarRectangulo({ // pintarRectangulo({ x, y, largo, alto, r, g, b, a })
            x: x - Math.floor(grosor / 2),
            y: y - Math.floor(grosor / 2),
            largo: grosor / 2,
            alto: grosor,
            r: rgb[0].r,
            g: rgb[0].g,
            b: rgb[0].b,
            a
        })
        lienzo.pintarRectangulo({ // pintarRectangulo({ x, y, largo, alto, r, g, b, a })
            x: x,
            y: y - Math.floor(grosor / 2),
            largo: grosor / 2,
            alto: grosor,
            r: rgb[1].r,
            g: rgb[1].g,
            b: rgb[1].b,
            a
        })
    }
}
class selloCircular extends sello {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }

    usar({ x, y, grosor, rgb, a, lienzo }) {
        lienzo.pintarCirculo({
            x,
            y,
            radio: grosor / 2,
            r: rgb[0].r,
            g: rgb[0].g,
            b: rgb[0].b,
            a,
            rotacion: 0,
            inicio: 0,
            fin: Math.PI * 2
        })
    }

}
class selloCaligrafia extends sello {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }

    usar({ x, y, grosor, rgb, a, lienzo }) {
        lienzo.pintarLinea({
            x1: x - Math.floor(grosor / 2),
            y1: y - Math.floor(grosor / 2),
            x2: x + Math.floor(grosor / 2),
            y2: y + Math.floor(grosor / 2),
            grosor: 2,
            r: rgb[0].r,
            g: rgb[0].g,
            b: rgb[0].b,
            a
        })
    }
}
class poligonoSimple extends figura {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }

    cordenadasRepetibles = false;
    trayectosNecesarios = 1;
    cordenadasNecesarios = [2]; // esto del trazo 0 ,  en caso de figuras porlomenos, en caso de una herramienta selectora libre seria del trazo 2

    usar({ lienzo, trazo, lienzoIntermediario }) { // ({ x1, y1, x2, y2, grosor, r, g, b, a })
        if (!this.trazoValido(trazo)) return
        lienzos.acomodar({ lienzo: lienzoIntermediario.lienzoComunSecundario, alto: lienzo.alto, largo: lienzo.largo })
        pintor.dibujar({ lienzoDibujar: lienzoIntermediario.lienzoComunSecundario, trazo: this.transformarTrazoEnPincel(trazo) })

        lienzo.pegarLienzo({ lienzo: lienzoIntermediario.lienzoComunSecundario, x: 0, y: 0, alpha: trazo.rgba[0].a, modoPegado: trazo.modoDibujo })

    }
    transformarTrazoEnPincel(trazo) {
        const clonTrazo = trazo.clonar()
        for (let i = 1; i < clonTrazo.trayectos.length; i++) {
            if (clonTrazo.trayectos[i].length > 1) clonTrazo.trayectos[i].splice(0, 1)
        }
        if (!this.trazoEnProceso(trazo)) clonTrazo.trayectos[clonTrazo.trayectos.length - 1][0] = clonTrazo.trayectos[0][0]

        clonTrazo.trayectos = [clonTrazo.obtenerTrayectoPlano()]
        clonTrazo.herramienta = 'pincelSellos'
        clonTrazo.modoDibujo = 'normal'
        clonTrazo.rebotarSuavizado = true;

        clonTrazo.cantValSensPresion = 0;
        clonTrazo.cantValSensVelocidad = 0;
        clonTrazo.cantValSensInclinacionX = 0;
        clonTrazo.cantValSensInclinacionY = 0;
        clonTrazo.cantValSensInclinacionGeneral = 0;

        if (!trazo.redondearFigura) {
            clonTrazo.suavizado.x = 0;
            clonTrazo.suavizado.y = 0;
            clonTrazo.suavizado.presion = 0;
            clonTrazo.suavizado.msPx = 0;
            clonTrazo.suavizado.inclinacionX = 0;
            clonTrazo.suavizado.inclinacionY = 0;
            clonTrazo.suavizado.alpha = 0;
            clonTrazo.suavizado.grosor = 0;
            clonTrazo.suavizado.rotacion = 0;
            clonTrazo.suavizado.ancho = 0;
            clonTrazo.suavizado.alto = 0;
            clonTrazo.suavizado.h = 0;
            clonTrazo.suavizado.s = 0;
            clonTrazo.suavizado.v = 0;
        }
        for (const rgba of clonTrazo.rgba) {
            rgba.a = 1;
        }
        return clonTrazo
    }

    trazoValido(trazo) {
        if (trazo.trayectos.length > 0)
            if (trazo.trayectos[0].length === 1)
                return false
            else
                if (trazo.trayectos[0][0].x === trazo.trayectos[0][1].x && trazo.trayectos[0][0].y === trazo.trayectos[0][1].y) return false
        return true
    }

    trazoEnProceso(trazo) {
        if (trazo.trayectos.length < 1) return false

        const cordenadas = trazo.obtenerTrayectoPlano()
        const margen = trazo.grosor; // agregar como parametro el margen , para poder usarlo en herramientas nuevas cuando haya lego
        const inicio = cordenadas[0]
        const fin = cordenadas[cordenadas.length - 1]


        if (inicio.x - margen <= fin.x && fin.x <= inicio.x + margen &&
            inicio.y - margen <= fin.y && fin.y <= inicio.y + margen)
            return false

        if (trazo.trayectos.length > 2)
            if (cordenadas[cordenadas.length - 1].x === cordenadas[cordenadas.length - 3].x &&
                cordenadas[cordenadas.length - 1].y === cordenadas[cordenadas.length - 3].y) return false
        return true
    }

}
class pincelSellos extends pincel {
    constructor({ nombre, categoria, trayectoMuyLargo }) {
        super({ nombre, categoria, trayectoMuyLargo })
    }

    obtenerPuntosMoviles(trazo) {
        const puntosTrayecto = trazo.cantPuntosInicio + trazo.cantPuntosFin
        return Math.round(
            Math.max(
                puntosTrayecto,
                trazo.puntosSuavizado
            ) * 1.5)
    }

    dibujo({ lienzo, lienzoSelloIntermediario, trazo, sellos, inicioTrayectos = 0, finTrayectos = trazo.trayectos.length - 1, inicioTrayecto, finTrayecto, renderizadoGoteo }) {
        const hsvVariable = trazo.hsvVariable()
        for (let i = inicioTrayectos; i <= finTrayectos; i++) {
            for (const sello of sellos) {

                const inicioCalcular =
                    inicioTrayecto !== undefined
                        ? Math.max(inicioTrayecto - trazo.puntosSuavizado, 0)
                        : 0
                const finCalcular =
                    finTrayecto !== undefined
                        ? Math.min(finTrayecto + (finTrayecto - inicioTrayecto + 1) + trazo.puntosSuavizado, trazo.trayectos[i].length)
                        : trazo.trayectos[i].length

                const inicioTrayectoActual = inicioTrayecto !== undefined ? inicioTrayecto : 0
                const finTrayectoActual = finTrayecto !== undefined ? finTrayecto : trazo.trayectos[i].length - 1

                const puntosDibujar = trazo.calcularPuntosInicioFin({
                    puntos: trazo.trayectos[i],
                    inicioCalcular: inicioCalcular,
                    finCalcular: finCalcular,
                })
                trazo.agregarValoresIniciales({ cordenadas: puntosDibujar, modificar: true })
                const inicioSuavizado = Math.min(0, inicioTrayectoActual - trazo.puntosSuavizado) + trazo.puntosSuavizado

                let finSuavizado = inicioSuavizado + (finTrayectoActual - inicioTrayectoActual)
                if (renderizadoGoteo)
                    finSuavizado++;

                let trayectoSuavizado = trazo.obtenerTrayectoSuavizado({
                    rebotar: trazo.rebotarSuavizado,
                    puntos: puntosDibujar,
                    puntosSuavizado: trazo.puntosSuavizado,

                    inicioCalcular: inicioSuavizado,
                    finCalcular: finSuavizado,
                })

                trazo.procesadoSensibilidades({ cordenadas: trayectoSuavizado, modificar: true })

                let puntoFinalTrayectoria = undefined;
                if (renderizadoGoteo && finTrayectoActual < trazo.trayectos[i].length - 1)
                    puntoFinalTrayectoria = trayectoSuavizado.pop()

                if (trazo.separar) {
                    const infoSeparacion = trazo.ajustarSeparacionTrayecto({ sobrante: trazo.sobrante, trayecto: trayectoSuavizado })
                    trayectoSuavizado = infoSeparacion.trayectoSeccionado
                    if (typeof (trazo.sobrante) === "number") trazo.sobrante = infoSeparacion.sobrante

                }
                if (trazo.flujo === 0) return
                let cordenadas = trayectoSuavizado
                let rotacionTrayecto = 0

                trazo.calcularAleatorizacon({ cordenadas, modificar: true, });
                for (let n = 0; n < cordenadas.length; n++) {
                    if (cordenadas[n + 1] || puntoFinalTrayectoria) {
                        const cord1 = cordenadas[n]
                        const cord2 = cordenadas[n + 1] ? cordenadas[n + 1] : puntoFinalTrayectoria
                        rotacionTrayecto = Math.atan2(cord2.y - cord1.y, cord2.x - cord1.x);
                    }

                    const rotacionFinal = trazo.seguirRotacionTrayecto ? rotacionTrayecto * trazo.seguirRotacionTrayecto : 0
                    const grosor = trazo.grosor * cordenadas[n].grosor
                    const ancho = grosor * cordenadas[n].ancho
                    const alto = grosor * cordenadas[n].alto
                    const xFinal = (cordenadas[n].x - ancho / 2) + trazo.puntoInicial.x
                    const yFinal = (cordenadas[n].y - alto / 2) + trazo.puntoInicial.y

                    if (hsvVariable) {
                        const rgbFinal = utiles.colorHsvRgb({
                            h: cordenadas[n].h * 360,
                            s: cordenadas[n].s,
                            v: cordenadas[n].v
                        })
                        lienzoSelloIntermediario.pegarLienzo({
                            x: 0,
                            y: 0,
                            lienzo: sello,
                            modoPegado: 'copiar',
                        })

                        lienzoSelloIntermediario.pintarRectangulo({
                            x: 0,
                            y: 0,
                            largo: sello.largo,
                            alto: sello.alto,
                            a: 1,
                            r: rgbFinal.r,
                            g: rgbFinal.g,
                            b: rgbFinal.b,
                            modoPegado: 'recortar'
                        })
                    }
                    lienzo.pegarLienzo({
                        x: xFinal,
                        y: yFinal,
                        largo: ancho,
                        alto: alto,
                        alpha: cordenadas[n].alpha * trazo.flujo,
                        lienzo: hsvVariable ? lienzoSelloIntermediario : sello,
                        xPivote: ancho / 2,
                        yPivote: alto / 2,
                        rotacion: (cordenadas[n].rotacion * (Math.PI * 2)) + rotacionFinal
                    })
                }
            }
        }
    }

    usar({ lienzo, lienzoIntermediario, trazo, sellos, inicioTrayectos, finTrayectos, inicioTrayecto, finTrayecto, renderizadoGoteo }) {
        if (trazo.rgba[0].a === 0) return
        const returnar = this.dibujo({
            lienzo: lienzoIntermediario.lienzoComun,
            lienzoSelloIntermediario: lienzoIntermediario.lienzoSelloIntermediario,
            trazo,
            sellos,
            inicioTrayectos,
            finTrayectos,
            inicioTrayecto,
            finTrayecto,
            renderizadoGoteo,
        })
        lienzo.pegarLienzo({ lienzo: lienzoIntermediario.lienzoComun, x: 0, y: 0, alpha: trazo.rgba[0].a, modoPegado: trazo.modoDibujo, renderizadoGoteo })
        return returnar
    }
}
class pincelBarato extends pincel {
    obtenerPuntosMoviles(trazo) {
        return Math.round(trazo.puntosSuavizado * 1.5)
    }

    usar({ lienzo, lienzoIntermediario, trazo, inicioTrayectos = 0, finTrayectos = trazo.trayectos.length - 1, inicioTrayecto, finTrayecto }) {
        if (trazo.rgba[0].a === 0) return
        for (let n = inicioTrayectos; n <= finTrayectos; n++) {
            let trayecto = trazo.trayectos[n]
            let inicioCalcular = inicioTrayecto !== undefined ? inicioTrayecto : 0
            let finCalcular = finTrayecto !== undefined ? finTrayecto : trazo.trayectos[n].length - 1

            trayecto = trazo.obtenerTrayectoSuavizado({
                rebotar: trazo.rebotarSuavizado,
                puntos: trazo.trayectos[n],
                puntosSuavizado: trazo.puntosSuavizado,

                inicioCalcular,
                finCalcular,
            })

            if (trazo.ruido.x > 0 || trazo.ruido.y > 0) {
                trazo.calcularAleatorizacon({ cordenadas: trayecto, modificar: true, });
            }
            lienzoIntermediario.lienzoComun.pintarTrayectoLineas({
                puntoInicialX: trazo.puntoInicial.x,
                puntoInicialY: trazo.puntoInicial.y,
                trayecto: trayecto,
                grosor: trazo.grosor,
                r: trazo.rgba[0].r,
                g: trazo.rgba[0].g,
                b: trazo.rgba[0].b,
                a: 1,
            })
            lienzoIntermediario.lienzoComun.pintarTrayectoCirculo({
                puntoInicialX: trazo.puntoInicial.x,
                puntoInicialY: trazo.puntoInicial.y,
                trayecto: trayecto,
                radio: trazo.grosor / 2,
                r: trazo.rgba[0].r,
                g: trazo.rgba[0].g,
                b: trazo.rgba[0].b,
                a: 1,
                rotacion: 0,
                inicio: 0,
                fin: Math.PI * 2,
            })
        }
        lienzo.pegarLienzo({ lienzo: lienzoIntermediario.lienzoComun, x: 0, y: 0, alpha: trazo.rgba[0].a, modoPegado: trazo.modoDibujo })
    }
}
class figuraSellos extends lineaSimple {
    constructor({ nombre, categoria, verticesFigura }) {
        super({ nombre, categoria })
        this.verticesFigura = verticesFigura
    }
    usar({ lienzo, trazo, lienzoIntermediario }) {
        if (!trazo.trayectos) return
        if (!this.trazoValido(trazo) || trazo.trayectos[0][trazo.trayectos[0].length - 1].x === 0 && trazo.trayectos[0][trazo.trayectos[0].length - 1].y === 0) return

        const clonTrazo = trazo.clonar();
        clonTrazo.herramienta = trazo.motorPincel
        clonTrazo.modoDibujo = 'normal'
        clonTrazo.rebotarSuavizado = trazo.suavizadoCiclico;
        clonTrazo.separar = false;

        clonTrazo.cantValSensPresion = 0;
        clonTrazo.cantValSensVelocidad = 0;
        clonTrazo.cantValSensInclinacionX = 0;
        clonTrazo.cantValSensInclinacionY = 0;
        clonTrazo.cantValSensInclinacionGeneral = 0;

        if (!trazo.redondearFigura) {
            clonTrazo.suavizado.x = 0;
            clonTrazo.suavizado.y = 0;
            clonTrazo.suavizado.presion = 0;
            clonTrazo.suavizado.msPx = 0;
            clonTrazo.suavizado.inclinacionX = 0;
            clonTrazo.suavizado.inclinacionY = 0;
            clonTrazo.suavizado.alpha = 0;
            clonTrazo.suavizado.grosor = 0;
            clonTrazo.suavizado.rotacion = 0;
            clonTrazo.suavizado.ancho = 0;
            clonTrazo.suavizado.alto = 0;
            clonTrazo.suavizado.h = 0;
            clonTrazo.suavizado.s = 0;
            clonTrazo.suavizado.v = 0;
        }

        const puntosVertices = this.transformarVerticesPuntos(clonTrazo)
        clonTrazo.trayectos = puntosVertices;
        pintor.dibujar({ lienzoDibujar: lienzoIntermediario.lienzoComunSecundario, trazo: clonTrazo })
        lienzo.pegarLienzo({ lienzo: lienzoIntermediario.lienzoComunSecundario, x: 0, y: 0, alpha: trazo.rgba[0].a, modoPegado: trazo.modoDibujo })
    }
    transformarVerticesPuntos(trazo) {
        const caja = trazo.cajaDelimitadora()
        const secciones = []

        const restarX = (caja.x < 0 && trazo.respetarSignoX) ? true : false
        const restarY = (caja.y < 0 && trazo.respetarSignoY) ? true : false

        let sobrante = 0
        for (const vertices of this.verticesFigura) {
            const puntos = []
            for (const vertice of vertices) {
                const verticeX = (restarX) ? 1 - vertice.x : vertice.x
                const verticeY = (restarY) ? 1 - vertice.y : vertice.y

                puntos.push(
                    new cordenada(
                        verticeX * caja.largo + caja.x,
                        verticeY * caja.alto + caja.y,
                    )
                )
            }
            const seccionado = trazo.ajustarSeparacionTrayecto({ sobrante, trayecto: puntos })
            sobrante = seccionado.sobrante
            secciones.push(seccionado.trayectoSeccionado)
        }
        return secciones;
    }
}
class baldeSimple extends herramienta {
    constructor({ nombre, categoria }) {
        super({ nombre, categoria })
    }
    preRenderizable = false;
    usar({ lienzo, lienzoIntermediario, trazo, comparadorPixel }) {
        const puntoBalde = {
            x: trazo.puntoInicial.x + trazo.trayectos[0][trazo.trayectos[0].length - 1].x,
            y: trazo.puntoInicial.y + trazo.trayectos[0][trazo.trayectos[0].length - 1].y
        };
        const colorComparar = {
            r: trazo.colorCompararBalde.r,
            g: trazo.colorCompararBalde.g,
            b: trazo.colorCompararBalde.b,
            a: trazo.colorCompararBalde.a * 255
        }

        const manchaClickeada = comparadorPixel.toleranciaTotal !== 1 ? lienzo.obtenerManchaInundacion({
            cordenada: puntoBalde,
            comparadorPixel,
            colorComparar
        }) : lienzo.obtenerBufferSeccionado();

        const rgba = trazo.rgba[0];
        const obtenerEquivalentes = comparadorPixel.obtenerEquivalenciaCanales({
            r: rgba.r,
            g: rgba.g,
            b: rgba.b,
            alpha: rgba.a * 255,
        })
        const coloresMancha = Object.keys(manchaClickeada.mancha)
        for (const color of coloresMancha) {
            let alpha = rgba.a
            let r = rgba.r;
            let g = rgba.g;
            let b = rgba.b;

            if (trazo.reflejarCanales) {
                const rgbaActual = utiles.colorHexaRgba(color)
                const equivalentesCanales = obtenerEquivalentes({
                    r: rgbaActual.r,
                    g: rgbaActual.g,
                    b: rgbaActual.b,
                    alpha: rgbaActual.a,
                })
                r = Math.round(equivalentesCanales.r)
                g = Math.round(equivalentesCanales.g)
                b = Math.round(equivalentesCanales.b)
                alpha = equivalentesCanales.alpha / 255
            }
            for (const tramo of manchaClickeada.mancha[color]) {
                lienzoIntermediario.lienzoComun.pintarRectangulo({
                    x: tramo.x0,
                    y: tramo.y,
                    largo: tramo.x1 - tramo.x0 + 1,
                    alto: 1,
                    r,
                    g,
                    b,
                    a: alpha,
                });
            }
        }
        if (trazo.setearBalde) {
            for (const color of coloresMancha) {
                for (const tramo of manchaClickeada.mancha[color]) {
                    lienzo.limpiarRectangulo({
                        x: tramo.x0,
                        y: tramo.y,
                        largo: tramo.x1 - tramo.x0 + 1,
                        alto: 1,
                    });
                }
            }
        }
        lienzo.pegarLienzo({
            lienzo: lienzoIntermediario.lienzoComun,
            x: 0,
            y: 0,
            modoPegado: trazo.modoDibujo
        });
    }
    trazoEnProceso() {
        return false;
    }
    trazoValido(trazo) {
        if (trazo.puntoInicial) return true
    }
    trazoComplejo() {
        return true;
    }
}


pintor.cargarCategorias([
    { nombreCategoria: 'herramienta' },
    { nombreCategoria: 'edicionLienzo', categoriaPadre: 'herramienta' },
    { nombreCategoria: 'mutacionColor', categoriaPadre: 'edicionLienzo' },
    { nombreCategoria: 'dibujo', categoriaPadre: 'herramienta' },
    { nombreCategoria: 'figuras', categoriaPadre: 'dibujo' },
    { nombreCategoria: 'figurasSello', categoriaPadre: 'figuras' },
    { nombreCategoria: 'pinceles', categoriaPadre: 'dibujo' },
    { nombreCategoria: 'sello', categoriaPadre: 'dibujo' },
]);

const herramientas = [
    //#region sellos
    { clase: 'selloCircular', parametros: { nombre: 'selloCircular', categoria: pintor.obtenerCategoria('sello') } },
    { clase: 'selloCuadrado', parametros: { nombre: 'selloCuadrado', categoria: pintor.obtenerCategoria('sello') } },
    { clase: 'selloCaligrafia', parametros: { nombre: 'selloCaligrafia', categoria: pintor.obtenerCategoria('sello') } },
    { clase: 'selloTest', parametros: { nombre: 'selloTest', categoria: pintor.obtenerCategoria('sello') } },
    { clase: 'cuadradoDobleColor', parametros: { nombre: 'cuadradoDobleColor', categoria: pintor.obtenerCategoria('sello') } },
    //#endregion
    //#region pinceles 
    { clase: 'pincelBarato', parametros: { nombre: 'pincelBarato', categoria: pintor.obtenerCategoria('pinceles'), trayectoMuyLargo: 4000 } },
    { clase: 'pincelSellos', parametros: { nombre: 'pincelSellos', categoria: pintor.obtenerCategoria('pinceles'), trayectoMuyLargo: 4000 } },
    //#endregion
    //#region figuras simples
    { clase: 'lineaSimple', parametros: { nombre: 'lineaSimple', categoria: pintor.obtenerCategoria('figuras') } },
    { clase: 'rectanguloSimple', parametros: { nombre: 'rectanguloSimple', categoria: pintor.obtenerCategoria('figuras') } },
    { clase: 'elipseSimple', parametros: { nombre: 'elipseSimple', categoria: pintor.obtenerCategoria('figuras') } },
    { clase: 'circuloSimple', parametros: { nombre: 'circuloSimple', categoria: pintor.obtenerCategoria('figuras') } },
    //#endregion
    //#region editores de imagen
    { clase: 'baldeSimple', parametros: { nombre: 'baldeSimple', categoria: pintor.obtenerCategoria('mutacionColor') } },
    //#endregion
    //#region figurasSellos
    { clase: 'poligonoSimple', parametros: { nombre: 'poligonoSimple', categoria: pintor.obtenerCategoria('figuras') } },

    {
        clase: 'figuraSellos', parametros: {
            nombre: 'cruz', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0, y: 0 },
                { x: 1, y: 1 }],
                [{ x: 1, y: 0 },
                { x: 0, y: 1 }]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'triangulo', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0, y: 1 },
                { x: 1, y: 1 },
                { x: 0.5, y: 0 },
                { x: 0, y: 1 },]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'trianguloRectangulo', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0, y: 1 },
                { x: 1, y: 1 },
                { x: 0, y: 0 },
                { x: 0, y: 1 },]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'rectangulo', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 1 },
                { x: 1, y: 0 },
                { x: 0, y: 0 },]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'rombo', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0.5, y: 0 },
                { x: 1, y: 0.5 },
                { x: 0.5, y: 1 },
                { x: 0, y: 0.5 },
                { x: 0.5, y: 0 },]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'pentagono', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0.8, y: 1 },
                { x: 0.2, y: 1 },
                { x: 0, y: 0.4 },
                { x: 0.5, y: 0 },
                { x: 1, y: 0.4 },
                { x: 0.8, y: 1 },]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'hexagono', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[
                    { x: 0.5, y: 0 },
                    { x: 1, y: 0.25 },
                    { x: 1, y: 0.75 },
                    { x: 0.5, y: 1 },
                    { x: 0, y: 0.75 },
                    { x: 0, y: 0.25 },
                    { x: 0.5, y: 0 },

                ]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'octagono', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[
                    { x: 0.25, y: 0 },
                    { x: 0.75, y: 0 },
                    { x: 1, y: 0.25 },
                    { x: 1, y: 0.75 },
                    { x: 0.75, y: 1 },
                    { x: 0.25, y: 1 },
                    { x: 0, y: 0.75 },
                    { x: 0, y: 0.25 },
                    { x: 0.25, y: 0 },

                ]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'pentagrama', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0.500, y: 0.000 },
                { x: 0.618, y: 0.363 },
                { x: 0.976, y: 0.363 },
                { x: 0.685, y: 0.575 },
                { x: 0.794, y: 0.938 },
                { x: 0.500, y: 0.724 },
                { x: 0.206, y: 0.938 },
                { x: 0.315, y: 0.575 },
                { x: 0.024, y: 0.363 },
                { x: 0.382, y: 0.363 },
                { x: 0.500, y: 0.000 },
                ]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'linea', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0, y: 0 },
                { x: 1, y: 1 }]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'crepper', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[{ x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 1, y: 1 },
                { x: 0, y: 1 },
                { x: 0, y: 0 }],
                [{ x: 0.2, y: 0.2 },
                { x: 0.4, y: 0.2 },
                { x: 0.4, y: 0.4 },
                { x: 0.2, y: 0.4 },
                { x: 0.2, y: 0.2 }],
                [{ x: 0.6, y: 0.2 },
                { x: 0.8, y: 0.2 },
                { x: 0.8, y: 0.4 },
                { x: 0.6, y: 0.4 },
                { x: 0.6, y: 0.2 }],
                [{ x: 0.4, y: 0.4 },
                { x: 0.6, y: 0.4 },
                { x: 0.6, y: 0.5 },
                { x: 0.7, y: 0.5 },
                { x: 0.7, y: 0.8 },
                { x: 0.6, y: 0.8 },
                { x: 0.6, y: 0.7 },
                { x: 0.4, y: 0.7 },
                { x: 0.4, y: 0.8 },
                { x: 0.3, y: 0.8 },
                { x: 0.3, y: 0.5 },
                { x: 0.4, y: 0.5 },
                { x: 0.4, y: 0.4 }]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'destello', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[
                    { x: 0.5, y: 0 },

                    { x: 0.5, y: 0 },

                    { x: 0.625, y: 0.375 },

                    { x: 1, y: 0.5 },

                    { x: 0.625, y: 0.625 },

                    { x: 0.5, y: 1 },

                    { x: 0.375, y: 0.625 },

                    { x: 0, y: 0.5 },

                    { x: 0.375, y: 0.375 },

                    { x: 0.5, y: 0 },

                ]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'hexagrama', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[
                    { x: 0.5, y: 0 },
                    { x: 0.68, y: 0.25 },
                    { x: 1, y: 0.25 },
                    { x: 0.84, y: .5 },
                    { x: 1, y: 0.75 },
                    { x: 0.68, y: 0.75 },
                    { x: 0.5, y: 1 },
                    { x: 0.32, y: 0.75 },
                    { x: 0, y: 0.75 },
                    { x: 0.16, y: 0.5 },
                    { x: 0, y: 0.25 },
                    { x: 0.32, y: 0.25 },
                    { x: 0.5, y: 0 },

                ]]
        }
    }, {
        clase: 'figuraSellos', parametros: {
            nombre: 'relampago', categoria: pintor.obtenerCategoria('figurasSello'), verticesFigura:
                [[
                    { x: 1, y: 1 },
                    { x: 0.47, y: 0.69 },
                    { x: 0.56, y: 0.64 },
                    { x: 0.24, y: 0.45 },
                    { x: 0.35, y: 0.39 },
                    { x: 0, y: 0.19 },
                    { x: 0.391, y: 0 },
                    { x: 0.59, y: 0.28 },
                    { x: 0.52, y: 0.32 },
                    { x: 0.76, y: 0.55 },
                    { x: 0.68, y: 0.59 },
                    { x: 1, y: 1 },

                ]]
        }
    }, 
    
    //#endregion

]

pintor.cargarHerramientas(herramientas)