class categoria {
    constructor(nombre, categoria) {
        this.nombre = nombre;
        this.categoria = categoria; // igual a carpeta padre
    }
    herramientas = [];
    subCategorias = [];
}
class herramienta {
    constructor({ nombre, categoria }) {
        this.nombre = nombre;
        this.categoria = categoria; // igual a carpeta padre
    }
    preRenderizable = true;
    usar(lienzo, trazo) {
    }

    perteneceCategoria(categoria) {
        let categoriaActual = this.categoria;

        while (categoriaActual) {
            if (categoriaActual === categoria) {
                return true;
            }

            categoriaActual = categoriaActual.categoria;
        }

        return false;
    }

}
class capaBase {
    constructor(capaPadre, idCapa, lienzo, modoFusion = 'normal') {
        this.lienzo = lienzo
        this.id = idCapa
        this.capaPadre = capaPadre;
        this.modoFusion = modoFusion;
    }
    x = 0;
    y = 0;
    visible = true;
    opacidad = 1;
    renderizar({ lienzoReceptor, modoFusion = this.modoFusion, x = this.x, y = this.y, alpha = this.opacidad }) {
        if (!this.visible || this.opacidad === 0) return
        lienzoReceptor.pegarLienzo({ lienzo: this.lienzo, x, y, alpha, modoPegado: modoFusion })
    }
    cambiarOpacidad(nuevaOpacidad) {
        this.opacidad = nuevaOpacidad
        if (this.capaPadre) this.capaPadre.preRenderizar();
    }
    cambiarModoFusion(nuevoModoFusion) {
        if (this.lienzo.modosPegado[nuevoModoFusion] !== undefined)
            this.modoFusion = nuevoModoFusion
        else
            this.modoFusion = 'normal'

    }
}
class grupoCapas extends capaBase {
    constructor({ capaPadre, idCapa, lienzo, modoFusion = 'normal', mascaras = [] }) {
        super(capaPadre, idCapa, lienzo, modoFusion, mascaras)
        this.nombre = 'grupo ' + idCapa
    }
    tipoCapa = 'grupo';
    contenido = [];
    preRenderizar({ capaSustituir, lienzoSustituto } = {}) {
        if (this.contenido.length === 0) return
        this.lienzo.limpiar()
        for (const capa of this.contenido) {
            if (capa !== capaSustituir) {
                capa.renderizar({ lienzoReceptor: this.lienzo });
            } else {
                this.lienzo.pegarLienzo({ lienzo: lienzoSustituto, x: capa.x, y: capa.y, modoPegado: capa.modoFusion })
            }
        }

        if (this.capaPadre)
            this.capaPadre.preRenderizar()
    }
    dividirCapas({ capa }) {
        let capaEncontrada = false;
        let anteriores = [];
        let posteriores = [];
        let ancestros = [];
        let padre = capa.capaPadre
        while (padre) {
            ancestros.push(padre);
            padre = padre.capaPadre
        }
        const esAncestro = (grupo) => {
            for (const ancestro of ancestros) {
                if (grupo === ancestro) return true
            }
            return false
        }
        const recorrerCapa = (capa, grupoRecorrer) => {
            for (const capaActual of grupoRecorrer) {
                if (!esAncestro(capaActual)) {
                    if (capaEncontrada) posteriores.push(capaActual);
                    if (capaActual === capa) capaEncontrada = true
                    if (!capaEncontrada) anteriores.push(capaActual);
                } else {
                    recorrerCapa(capa, capaActual.contenido)
                }
            }
        }
        recorrerCapa(capa, this.contenido)
        return { anteriores, posteriores }
    }
    buscarCapa(id) {
        if (this.contenido.length > 0) {
            for (const lugar of this.contenido) {
                if (lugar.tipoCapa === 'individual' && lugar.id === id) {
                    return lugar;
                }
                if (lugar.contenido) {
                    const encontrado = lugar.buscarCapa(id);
                    if (encontrado !== undefined) return encontrado;
                }
            }
        }
    }
    buscarGrupoCapas(id) { // arreglar lo de la ubicacion absolute de lienzoPrincipal , no deberian manejar absolutez en ningun contexto sin importar que 
        if (id === 0) {
            let capaPadre = this
            while (capaPadre.capaPadre) {
                capaPadre = capaPadre.capaPadre
            }
            return capaPadre
        }
        if (this.contenido.length > 0) {
            for (const lugar of this.contenido) {
                if (lugar.tipoCapa === 'grupo' && lugar.id === id) {
                    return lugar;
                }
                if (lugar.contenido) {
                    const encontrado = lugar.buscarGrupoCapas(id, lugar);
                    if (encontrado) return encontrado;
                }
            }
        }
    }
    agregarCapa({ capaPadre, idCapa, lienzo, frecuenciaCapturas, trayectoMuyLargo, limiteCapturasHistorial }) {
        const nuevaCapa = new capa({
            capaPadre,
            idCapa,
            lienzo,
            frecuenciaCapturas,
            trayectoMuyLargo,
            limiteCapturasHistorial
        })
        this.contenido.push(nuevaCapa);
        return nuevaCapa;
    }
    agregarGrupoCapas({ capaPadre, idCapa, lienzo }) {
        const nueveGrupo = new grupoCapas({
            capaPadre,
            idCapa,
            lienzo
        });
        this.contenido.push(nueveGrupo);

        return nueveGrupo;
    }
    eliminarCapa(id) {
        let cont = 0;
        while (cont < this.contenido.length) {
            if (this.contenido[cont].id === id && this.contenido[cont].tipoCapa === "individual") {
                this.contenido.splice(cont, 1)
                return true;
            }
            cont++;
        }
        return false;
    }
    eliminarGrupoCapas(id) {
        let cont = 0;
        while (cont < this.contenido.length) {
            if (this.contenido[cont].id === id && this.contenido[cont].tipoCapa === "grupo") {
                this.contenido.splice(cont, 1)
                return true;
            }
            cont++;
        }
        return false;
    }
    moverCapaIndice(capa, nuevoIndice) {
        let i = 0;
        let movida = false;
        while (i < this.contenido.length && !movida) {
            if (this.contenido[i] === capa) {
                this.contenido.splice(i, 1)
                this.contenido.splice(nuevoIndice, 0, capa)
                movida = true;
            }
            i++;
        }
    }
    moverCapaDeGrupo(capa, nuevoGrupo) {
        if (capa?.capaPadre !== nuevoGrupo && capa !== undefined && nuevoGrupo !== undefined) {
            if (capa.tipoCapa == 'grupo') {
                capa.capaPadre.eliminarGrupoCapas(capa.id)
            } else {
                capa.capaPadre.eliminarCapa(capa.id)
            }
            capa.capaPadre = nuevoGrupo;
            nuevoGrupo.contenido.push(capa)
        }
    }
    obtenerIndiceCapa(capa) {
        if (capa) {
            for (let i = 0; i < this.contenido.length; i++) {
                if (this.contenido[i] === capa) {
                    return i;
                }
            }
        }
    }
    clonar(capaPadre, idCopia) {
        const clonCapa = new grupoCapas({
            capaPadre,
            idCapa: idCopia,
            lienzo: lienzos.obtener({
                largo: this.lienzo.largo,
                alto: this.lienzo.alto
            }),
        }
        )

        clonCapa.lienzo.pegarLienzo({ lienzo: this.lienzo, y: 0, x: 0 })
        clonCapa.x = this.x
        clonCapa.y = this.y
        clonCapa.opacidad = this.opacidad
        clonCapa.visible = this.visible


        clonCapa.nombre = this.nombre + ' (copia)'
        return clonCapa;
    }
    clonarCapa(id, capa) {
        const clon = capa.clonar(this, id)
        this.contenido.push(clon)
        return clon
    }
}
class capa extends capaBase {
    constructor({ historialCapa, capaPadre, idCapa, lienzo, modoFusion = 'normal', frecuenciaCapturas, trayectoMuyLargo, limiteCapturasHistorial, mascaras = [] }) {
        super(capaPadre, idCapa, lienzo, modoFusion, mascaras)
        if (!historialCapa) {
            this.historial = new historial(
                frecuenciaCapturas,
                trayectoMuyLargo,
                limiteCapturasHistorial,
                lienzo
            );
        } else {
            this.historial = historialCapa;
        }
        this.nombre = 'capa ' + idCapa
    }
    tipoCapa = 'individual';
    editable = true;
    opacidad = 1;
    guardarTrazo(trazo) {
        if (!this.editable) return
        this.historial.guardarHistorial(trazo);
    }
    revertirTrazo() {
        if (!this.editable) return
        if (this.historial.revertirTrazo()) this.capaPadre.preRenderizar()
    }
    recuperarTrazo() {
        if (!this.editable) return
        if (this.historial.recuperarTrazo()) this.capaPadre.preRenderizar()
    }
    clonar(capaPadre, idCopia) {
        const lienzoClon = lienzos.obtener({
            largo: this.lienzo.largo,
            alto: this.lienzo.alto
        })
        const clonCapa = new capa({
            capaPadre: capaPadre,
            idCapa: idCopia,
            lienzo: lienzoClon,
            frecuenciaCapturas: this.historial.frecuenciaTrazos,
            trayectoMuyLargo: this.historial.trayectoMuyLargo,
            limiteCapturasHistorial: this.historial.limiteCapturasHistorial,
            historialCapa: this.historial.clonar(lienzoClon),
        })
        clonCapa.lienzo.pegarLienzo({ lienzo: this.lienzo, x: 0, y: 0 })
        clonCapa.x = this.x
        clonCapa.y = this.y
        clonCapa.opacidad = this.opacidad
        clonCapa.visible = this.visible
        clonCapa.editable = this.editable

        clonCapa.nombre = this.nombre + ' (copia)'
        return clonCapa;
    }
}
class historial {
    constructor(frecuenciaCapturas, trayectoMuyLargo, limiteCapturasHistorial, lienzo) {
        this.frecuenciaTrazos = frecuenciaCapturas;// de base son 10
        this.trayectoMuyLargo = trayectoMuyLargo; // de base son 1k
        this.limiteCapturasHistorial = limiteCapturasHistorial; // de base son 10
        this.lienzo = lienzo;
    }
    trazosRevertidos = [];
    historialTrazos = [];
    historialCapturas = []; // {captura:, indice:}

    revertirTrazo() {
        if (this.historialTrazos.length === 0) return false
        this.lienzo.limpiar()
        this.trazosRevertidos.push(this.historialTrazos[this.historialTrazos.length - 1])
        if (this.historialCapturas.length > 0) {
            if (this.historialCapturas[this.historialCapturas.length - 1].indice > this.historialTrazos.length - 1) {
                this.historialCapturas.pop();

            }
        }
        this.historialTrazos.pop()
        this.pintarHistorial(this.lienzo);
        return true

    }
    recuperarTrazo() {
        if (this.trazosRevertidos.length === 0) return false
        this.historialTrazos.push(this.trazosRevertidos[this.trazosRevertidos.length - 1])
        this.trazosRevertidos.pop();
        pintor.dibujar({
            lienzoDibujar: this.lienzo,
            trazo: this.historialTrazos[this.historialTrazos.length - 1],
            prepararSello: true
        })
        return true
    }
    guardarHistorial(trazo) {
        this.guardarTrazo(trazo);
        pintor.dibujar({
            lienzoDibujar: this.lienzo,
            trazo,
            prepararSello: true
        })
        if (this.debeGuardarCaptura(trazo)) {
            this.guardarCaptura(trazo);
        }
    }
    guardarTrazo(trazo) {
        this.trazosRevertidos = [];
        this.historialTrazos.push(trazo)
    }
    pintarHistorial() {
        if (this.historialTrazos.length > 0) {
            this.lienzo.limpiar()
            this.cargarUltimaCaptura();

            const cantTrazos = this.trazosDesdeUltimaCaptura();
            const trazos = this.historialTrazos;
            for (let i = 0; i < cantTrazos; i++) {
                const indiceTrazo = trazos.length - cantTrazos + i;
                const trazoActual = trazos[indiceTrazo];

                pintor.dibujar({
                    lienzoDibujar: this.lienzo,
                    trazo: trazoActual,
                    prepararSello: true,
                })
            }
        }
    }
    guardarCaptura() {
        const canvasTrucho = lienzos.obtener({ largo: this.lienzo.largo, alto: this.lienzo.alto })
        canvasTrucho.pegarLienzo({ lienzo: this.lienzo, x: 0, y: 0 })
        this.historialCapturas.push({ captura: canvasTrucho, indice: this.historialTrazos.length })

        if (this.historialCapturas.length > this.limiteCapturasHistorial) {
            this.historialCapturas.splice(0, 1)
        }
    }
    debeGuardarCaptura(trazo) {
        let guardarEstado = false;
        if (this.trazosDesdeUltimaCaptura() >= this.frecuenciaTrazos ||
            pintor.trazoComplejo(trazo) ||
            this.historialCapturas.length == 0 && this.historialTrazos.length >= this.frecuenciaTrazos) {
            guardarEstado = true;
        }
        return guardarEstado;
    }
    renderizarUltimaCaptura(lienzo) {
        if (this.historialCapturas.length > 0) {
            lienzo.pegarLienzo({ lienzo: this.historialCapturas[this.historialCapturas.length - 1].captura, x: 0, y: 0 })
        }
    }
    trazosDesdeUltimaCaptura() {
        let cantidadTrazos = this.historialTrazos.length;
        if (this.historialCapturas.length > 0) {
            cantidadTrazos = ((this.historialTrazos.length - 1) - (this.historialCapturas[this.historialCapturas.length - 1].indice) + 1);
        }
        return cantidadTrazos;
    }
    cargarUltimaCaptura() {
        if (this.historialCapturas.length > 0) {
            const captura = this.historialCapturas[this.historialCapturas.length - 1].captura;
            this.lienzo.pegarLienzo({ lienzo: captura, x: 0, y: 0 })
        }
    }
    clonarArrayTrazos(historial) {
        const clonHistorial = []
        for (let i = 0; i < historial.length; i++) {
            const trazoCopiado = historial[i].clonar()
            clonHistorial.push(trazoCopiado)
        }
        return clonHistorial;
    }
    clonarCapturas() {
        const clonHistorial = []
        for (let i = 0; i < this.historialCapturas.length; i++) {
            const capt = this.historialCapturas[i]
            const canvasClon = lienzos.obtener({ largo: capt.captura.largo, alto: capt.captura.alto });
            canvasClon.pegarLienzo({ lienzo: capt.captura, y: 0, x: 0 })

            clonHistorial.push({ indice: capt.indice, captura: canvasClon })
        }

        return clonHistorial
    }
    clonarArrays() {
        return {
            trazosRevertidos: this.clonarArrayTrazos(this.trazosRevertidos),
            historialTrazos: this.clonarArrayTrazos(this.historialTrazos),
            historialCapturas: this.clonarCapturas()
        }
    }
    clonar(lienzo) {
        const clon = new historial(
            this.frecuenciaCapturas,
            this.trayectoMuyLargo,
            this.limiteCapturasHistorial,
            lienzo
        )
        const copiaArrays = this.clonarArrays();

        clon.trazosRevertidos = copiaArrays.trazosRevertidos
        clon.historialTrazos = copiaArrays.historialTrazos
        clon.historialCapturas = copiaArrays.historialCapturas
        clon.lienzo = lienzo

        return clon
    }
}
class rangoValor {
    constructor(minimo, inicial, maximo, salto) {
        this.minimo = minimo;
        this.inicial = inicial;
        this.maximo = maximo;
        this.salto = salto;
    }
}
class trazo {
    constructor({
        trayectos = [],
        puntoInicial = { x: 0, y: 0 },
        rgba = [{ r: 0, g: 0, b: 0, a: 0, }],
        grosor = 10,
        flujo = 1,
        herramienta = 'lineaSimple',
        sello = 'selloCuadrado',
        separacion = 1,
        modoDibujo = 'normal',
        setearBalde = true,
        modeloColorComparador = 'rgb',
        reflejarCanales = false,
        colorCompararBalde = { r: 0, g: 0, b: 0, a: 0, },
        respetarSignoX = true,
        respetarSignoY = true,
        puntosSuavizado = 0,
        redondearFigura = false,
        suavizadoCiclico = false,
        toleranciaCanal = {},
        reflejarCanal = {},
        sensibilidad = {},
        suavizado = {},
        ruido = {},
        inicioFin = {},
        semilla = Date.now(),
        rotacionInicial = 0,
        seguirRotacionTrayecto = 0,
        anchoInicial = 1,
        altoInicial = 1,
        valoresIniciales = {},
        motorPincel = 'pincelSellos',
    }) {
        //#region datos
        //#region datos variados
        this.trayectos = trayectos;
        this.puntoInicial = puntoInicial;
        this.rgba = rgba;
        this.grosor = grosor;
        this.flujo = flujo;
        this.herramienta = herramienta; // es un string, simplemente el nombre de la herramienta
        this.sello = sello;
        this.separacion = separacion;
        this.modoDibujo = modoDibujo;

        this.setearBalde = setearBalde;
        this.modeloColorComparador = modeloColorComparador;
        this.reflejarCanales = reflejarCanales;
        this.colorCompararBalde = colorCompararBalde;
        this.respetarSignoX = respetarSignoX;
        this.respetarSignoY = respetarSignoY;
        this.motorPincel = motorPincel;
        this.suavizadoCiclico = suavizadoCiclico;

        this.puntosSuavizado = puntosSuavizado;
        this.redondearFigura = redondearFigura;
        this.semilla = semilla;
        this.rotacionInicial = rotacionInicial;
        this.seguirRotacionTrayecto = seguirRotacionTrayecto;
        this.anchoInicial = anchoInicial;
        this.altoInicial = altoInicial;
        //#endregion
        //#region tolerancia
        this.toleranciaCanal = {}
        if (!toleranciaCanal.rgb)
            toleranciaCanal.rgb = {}
        if (!toleranciaCanal.hsv)
            toleranciaCanal.hsv = {}
        this.toleranciaCanal.alpha = toleranciaCanal.alpha !== undefined ? toleranciaCanal.alpha : 0
        this.toleranciaCanal.rgb = {
            r: toleranciaCanal.rgb.r !== undefined ? toleranciaCanal.rgb.r : 0,
            g: toleranciaCanal.rgb.g !== undefined ? toleranciaCanal.rgb.g : 0,
            b: toleranciaCanal.rgb.b !== undefined ? toleranciaCanal.rgb.b : 0,
        }
        this.toleranciaCanal.hsv = {
            h: toleranciaCanal.hsv.h !== undefined ? toleranciaCanal.hsv.h : 0,
            s: toleranciaCanal.hsv.s !== undefined ? toleranciaCanal.hsv.s : 0,
            v: toleranciaCanal.hsv.v !== undefined ? toleranciaCanal.hsv.v : 0
        }

        //#endregion
        //#region reflejar
        this.reflejarCanal = {}
        if (!reflejarCanal.rgb)
            reflejarCanal.rgb = {}
        if (!reflejarCanal.hsv)
            reflejarCanal.hsv = {}
        this.reflejarCanal.alpha = reflejarCanal.alpha !== undefined ? reflejarCanal.alpha : 0
        this.reflejarCanal.rgb = {
            r: reflejarCanal.rgb.r !== undefined ? reflejarCanal.rgb.r : 0,
            g: reflejarCanal.rgb.g !== undefined ? reflejarCanal.rgb.g : 0,
            b: reflejarCanal.rgb.b !== undefined ? reflejarCanal.rgb.b : 0,
        }
        this.reflejarCanal.hsv = {
            h: reflejarCanal.hsv.h !== undefined ? reflejarCanal.hsv.h : 0,
            s: reflejarCanal.hsv.s !== undefined ? reflejarCanal.hsv.s : 0,
            v: reflejarCanal.hsv.v !== undefined ? reflejarCanal.hsv.v : 0
        }
        //#endregion 
        //#region inicioFin
        this.inicioFin = {}
        if (!inicioFin.inicio)
            inicioFin.inicio = {}
        if (!inicioFin.fin)
            inicioFin.fin = {}

        for (const valor of trazo.valoresInicioFin) {
            if (typeof (inicioFin[valor]) !== 'object')
                inicioFin[valor] = {}

            this.inicioFin[valor] = {}
            let valPred = 1
            if (valor === 'rotacion' || valor === 'duracion' || valor === 'h') {
                valPred = 0
                this.inicioFin[valor].multiplicarValor = inicioFin[valor].multiplicarValor !== undefined ? inicioFin[valor].multiplicarValor : true
                this.inicioFin[valor].caminoCorto = inicioFin[valor].caminoCorto !== undefined ? inicioFin[valor].caminoCorto : false
            }
            this.inicioFin[valor].inicio = inicioFin[valor].inicio !== undefined ? inicioFin[valor].inicio : valPred
            this.inicioFin[valor].fin = inicioFin[valor].fin !== undefined ? inicioFin[valor].fin : valPred
        }
        //#endregion 
        //#region suavizado
        this.suavizado = {}
        for (const valor of cordenada.valores)
            this.suavizado[valor] = suavizado[valor] !== undefined ? suavizado[valor] : 0;

        //#endregion 
        //#region sensibilidad
        this.sensibilidad = {}
        for (const actual of trazo.valoresSensibilidades) {
            if (typeof (sensibilidad[actual]) !== 'object')
                sensibilidad[actual] = {}

            this.sensibilidad[actual] = {}
            this.sensibilidad[actual].grosor = sensibilidad[actual].grosor !== undefined ? sensibilidad[actual].grosor : 0
            this.sensibilidad[actual].alpha = sensibilidad[actual].alpha !== undefined ? sensibilidad[actual].alpha : 0
            this.sensibilidad[actual].rotacion = sensibilidad[actual].rotacion !== undefined ? sensibilidad[actual].rotacion : 0
            this.sensibilidad[actual].ancho = sensibilidad[actual].ancho !== undefined ? sensibilidad[actual].ancho : 0
            this.sensibilidad[actual].alto = sensibilidad[actual].alto !== undefined ? sensibilidad[actual].alto : 0
            this.sensibilidad[actual].h = sensibilidad[actual].h !== undefined ? sensibilidad[actual].h : 0
            this.sensibilidad[actual].s = sensibilidad[actual].s !== undefined ? sensibilidad[actual].s : 0
            this.sensibilidad[actual].v = sensibilidad[actual].v !== undefined ? sensibilidad[actual].v : 0
        }
        //#endregion 
        //#region ruido
        this.ruido = {}
        for (const valor of trazo.valoresRuido)
            this.ruido[valor] = ruido[valor] !== undefined ? ruido[valor] : 0;
        //#endregion
        //#region valoresIniciales
        this.valoresIniciales = {}
        for (const valor of trazo.valoresInicioFin) {
            if (valor !== 'duracion') {
                let valPred = valor !== 'rotacion' && valor !== 'h' ? 1 : 0
                this.valoresIniciales[valor] = valoresIniciales[valor] !== undefined ? valoresIniciales[valor] : valPred;
            }
        }
        //#endrregion
        //#region contar sensibilidades ruidos suavizados
        const cantValActi = (buscar, tipo) => {
            let cantidad = 0
            const valores = Object.keys(buscar[tipo])
            for (const actual of valores) {
                if (buscar[tipo][actual] !== 0)
                    cantidad++;
            }
            return cantidad
        }
        this.cantValSensPresion = cantValActi(this.sensibilidad, 'presion')
        this.cantValSensVelocidad = cantValActi(this.sensibilidad, 'msPx')
        this.cantValSensInclinacionX = cantValActi(this.sensibilidad, 'inclinacionX')
        this.cantValSensInclinacionY = cantValActi(this.sensibilidad, 'inclinacionY')
        this.cantValSensInclinacionGeneral = cantValActi(this.sensibilidad, 'inclinacionGeneral')
        //#endregion
        //#endregion
    }
    separar = true
    static minimoSeparacion = 0.01;
    static valoresInicioFin = ['duracion', 'grosor', 'alpha', 'alto', 'ancho', 'rotacion', 'h', 's', 'v',]
    static valoresSensibilidades = ['presion', 'msPx', 'inclinacionX', 'inclinacionY', 'inclinacionGeneral']
    static valoresRuido = ['x', 'y', 'alpha', 'grosor', 'rotacion', 'ancho', 'alto', 'h', 's', 'v',]
    static rangosValores = {
        grosor: new rangoValor(1, 10, 300, 1),
        flujo: new rangoValor(0, 1, 1, 0.01),
        separacion: new rangoValor(0, 1, 10, 0.01),
        puntosSuavizado: new rangoValor(0, 0, 100, 1),
        rotacionInicial: new rangoValor(0, 0, 6.28, 0.01),
        seguirRotacionTrayecto: new rangoValor(0, 0, 1, 0.01),
        anchoInicial: new rangoValor(0, 1, 1, 0.01),
        altoInicial: new rangoValor(0, 1, 1, 0.01),
        toleranciaCanal: {
            alpha: new rangoValor(0, 0, 1, 0.01),
            rgb: {
                r: new rangoValor(0, 0, 1, 0.01),
                g: new rangoValor(0, 0, 1, 0.01),
                b: new rangoValor(0, 0, 1, 0.01),
            },
            hsv: {
                h: new rangoValor(0, 0, 1, 0.01),
                s: new rangoValor(0, 0, 1, 0.01),
                v: new rangoValor(0, 0, 1, 0.01),
            },
        },
        reflejarCanal: {
            alpha: new rangoValor(0, 0, 1, 0.01),
            rgb: {
                r: new rangoValor(0, 0, 1, 0.01),
                g: new rangoValor(0, 0, 1, 0.01),
                b: new rangoValor(0, 0, 1, 0.01),
            },
            hsv: {
                h: new rangoValor(0, 0, 1, 0.01),
                s: new rangoValor(0, 0, 1, 0.01),
                v: new rangoValor(0, 0, 1, 0.01),
            },
        },
        sensibilidad: (() => {
            const devolver = {}
            for (const entrada of trazo.valoresSensibilidades) {
                if (!devolver[entrada])
                    devolver[entrada] = {}
                for (const salida of trazo.valoresInicioFin)
                    devolver[entrada][salida] = new rangoValor(-1, 0, 1, 0.01)
            }
            return devolver
        })(),
        suavizado: (() => {
            const devolver = {}
            for (const actual of cordenada.valores)
                devolver[actual] = new rangoValor(0, 0, 1, 0.01);
            return devolver
        })(),
        ruido: (() => {
            const devolver = {}
            for (const actual of trazo.valoresRuido)
                devolver[actual] = new rangoValor(0, 0, 1, 0.01);

            devolver.x = new rangoValor(0, 0, 10, 0.01);
            devolver.y = new rangoValor(0, 0, 10, 0.01);
            return devolver
        })(),
        inicioFin: (() => {
            const devolver = {}

            for (const actual of trazo.valoresInicioFin) {
                devolver[actual] = {}
                const inicio = actual !== 'rotacion' && actual !== 'h' ? 1 : 0
                devolver[actual].inicio = new rangoValor(0, inicio, 1, 0.01);
                devolver[actual].fin = new rangoValor(0, inicio, 1, 0.01);
            }
            devolver.duracion = {
                inicio: new rangoValor(0, 0, 300, 1),
                fin: new rangoValor(0, 0, 300, 1),
            }
            return devolver
        })(),

    }

    static obtenerRangoValor(valor) { //  se recibe un string o un capa1.capa2.valor como acceder a un objeto pero en string
        const ruta = valor.split('.')
        let elementoActual = trazo.rangosValores[ruta[0]]
        for (let i = 1; i < ruta.length; i++) {
            elementoActual = elementoActual[ruta[i]]
        }
        return elementoActual
    }
    obtenerValorString(valor) {
        const ruta = valor.split('.')

        let elementoActual = this[ruta[0]]
        for (let i = 1; i < ruta.length; i++) {
            elementoActual = elementoActual[ruta[i]]
        }
        return elementoActual
    }
    cajaDelimitadora() { // se toma asi pq es cordenada relativa a punto inicial, la cord 0 siempre es 0 0 
        let x1 = 0;
        let y1 = 0;
        let x2 = 0;
        let y2 = 0;
        for (const cord of this.trayectos[0]) {
            if (x1 > cord.x) x1 = cord.x
            if (x2 < cord.x) x2 = cord.x
            if (y1 > cord.y) y1 = cord.y
            if (y2 < cord.y) y2 = cord.y
        }

        return {
            x: x1,
            y: y1,
            largo: x2 - x1,
            alto: y2 - y1
        }
    }
    cajaDelimitadoraAbsoluta() {
        const cordenadas = this.obtenerTrayectoPlano()
        let x1 = 0;
        let y1 = 0;
        let x2 = 0;
        let y2 = 0;
        for (const cord of cordenadas) {
            if (x1 > cord.x) x1 = cord.x
            if (x2 < cord.x) x2 = cord.x
            if (y1 > cord.y) y1 = cord.y
            if (y2 < cord.y) y2 = cord.y
        }

        return {
            x: x1,
            y: y1,
            largo: x2 - x1,
            alto: y2 - y1
        }
    }
    clonarRGBA() {
        const clonRGBA = [];
        for (const act of this.rgba) {
            clonRGBA.push({
                r: act.r,
                g: act.g,
                b: act.b,
                a: act.a
            })
        }
        return clonRGBA
    }
    clonarTrayectos() {
        const clonTrayectos = [];
        for (const trayecto of this.trayectos) {
            const clonTrayecto = [];
            if (trayecto[0]) {
                for (const cords of trayecto) {
                    clonTrayecto.push(
                        cords.clonar()
                    )
                }
            }
            clonTrayectos.push(clonTrayecto)
        }
        return clonTrayectos
    }
    clonar(clonarTrayecto = true) {
        return new trazo({
            puntoInicial: { x: this.puntoInicial.x, y: this.puntoInicial.y },
            grosor: this.grosor,
            rgba: this.clonarRGBA(),
            flujo: this.flujo,
            trayectos: clonarTrayecto ? this.clonarTrayectos() : [],
            herramienta: this.herramienta,
            sello: this.sello,
            separacion: this.separacion,
            modoDibujo: this.modoDibujo,
            toleranciaCanal: {
                alpha: this.toleranciaCanal.alpha,
                rgb: {
                    r: this.toleranciaCanal.rgb.r,
                    g: this.toleranciaCanal.rgb.g,
                    b: this.toleranciaCanal.rgb.b
                },
                hsv: {
                    h: this.toleranciaCanal.hsv.h,
                    s: this.toleranciaCanal.hsv.s,
                    v: this.toleranciaCanal.hsv.v
                }
            },

            reflejarCanal: {
                alpha: this.reflejarCanal.alpha,
                rgb: {
                    r: this.reflejarCanal.rgb.r,
                    g: this.reflejarCanal.rgb.g,
                    b: this.reflejarCanal.rgb.b
                },
                hsv: {
                    h: this.reflejarCanal.hsv.h,
                    s: this.reflejarCanal.hsv.s,
                    v: this.reflejarCanal.hsv.v
                }
            },

            setearBalde: this.setearBalde,
            modeloColorComparador: this.modeloColorComparador,
            reflejarCanales: this.reflejarCanales,

            colorCompararBalde: {
                r: this.colorCompararBalde.r,
                g: this.colorCompararBalde.g,
                b: this.colorCompararBalde.b,
                a: this.colorCompararBalde.a
            },

            respetarSignoX: this.respetarSignoX,
            respetarSignoY: this.respetarSignoY,
            motorPincel: this.motorPincel,
            suavizadoCiclico: this.suavizadoCiclico,

            suavizado: {
                x: this.suavizado.x,
                y: this.suavizado.y,
                presion: this.suavizado.presion,
                msPx: this.suavizado.msPx,
                inclinacionX: this.suavizado.inclinacionX,
                inclinacionY: this.suavizado.inclinacionY,
                alpha: this.suavizado.alpha,
                grosor: this.suavizado.grosor,
                rotacion: this.suavizado.rotacion,
                ancho: this.suavizado.ancho,
                alto: this.suavizado.alto,
                h: this.suavizado.h,
                s: this.suavizado.s,
                v: this.suavizado.v,
            },
            sensibilidad: {
                presion: {
                    grosor: this.sensibilidad.presion.grosor,
                    alpha: this.sensibilidad.presion.alpha,
                    rotacion: this.sensibilidad.presion.rotacion,
                    ancho: this.sensibilidad.presion.ancho,
                    alto: this.sensibilidad.presion.alto,
                    h: this.sensibilidad.presion.h,
                    s: this.sensibilidad.presion.s,
                    v: this.sensibilidad.presion.v,
                },
                msPx: {
                    grosor: this.sensibilidad.msPx.grosor,
                    alpha: this.sensibilidad.msPx.alpha,
                    rotacion: this.sensibilidad.msPx.rotacion,
                    ancho: this.sensibilidad.msPx.ancho,
                    alto: this.sensibilidad.msPx.alto,
                    h: this.sensibilidad.msPx.h,
                    s: this.sensibilidad.msPx.s,
                    v: this.sensibilidad.msPx.v,
                },
                inclinacionX: {
                    grosor: this.sensibilidad.inclinacionX.grosor,
                    alpha: this.sensibilidad.inclinacionX.alpha,
                    rotacion: this.sensibilidad.inclinacionX.rotacion,
                    ancho: this.sensibilidad.inclinacionX.ancho,
                    alto: this.sensibilidad.inclinacionX.alto,
                    h: this.sensibilidad.inclinacionX.h,
                    s: this.sensibilidad.inclinacionX.s,
                    v: this.sensibilidad.inclinacionX.v,
                },
                inclinacionY: {
                    grosor: this.sensibilidad.inclinacionY.grosor,
                    alpha: this.sensibilidad.inclinacionY.alpha,
                    rotacion: this.sensibilidad.inclinacionY.rotacion,
                    ancho: this.sensibilidad.inclinacionY.ancho,
                    alto: this.sensibilidad.inclinacionY.alto,
                    h: this.sensibilidad.inclinacionY.h,
                    s: this.sensibilidad.inclinacionY.s,
                    v: this.sensibilidad.inclinacionY.v,
                },
                inclinacionGeneral: {
                    grosor: this.sensibilidad.inclinacionGeneral.grosor,
                    alpha: this.sensibilidad.inclinacionGeneral.alpha,
                    rotacion: this.sensibilidad.inclinacionGeneral.rotacion,
                    ancho: this.sensibilidad.inclinacionGeneral.ancho,
                    alto: this.sensibilidad.inclinacionGeneral.alto,
                    h: this.sensibilidad.inclinacionGeneral.h,
                    s: this.sensibilidad.inclinacionGeneral.s,
                    v: this.sensibilidad.inclinacionGeneral.v,
                }
            },

            inicioFin: {
                duracion: {
                    inicio: this.inicioFin.duracion.inicio,
                    fin: this.inicioFin.duracion.fin,
                },
                rotacion: {
                    inicio: this.inicioFin.rotacion.inicio,
                    fin: this.inicioFin.rotacion.fin,
                },
                grosor: {
                    inicio: this.inicioFin.grosor.inicio,
                    fin: this.inicioFin.grosor.fin,
                },
                alpha: {
                    inicio: this.inicioFin.alpha.inicio,
                    fin: this.inicioFin.alpha.fin,
                },
                alto: {
                    inicio: this.inicioFin.alto.inicio,
                    fin: this.inicioFin.alto.fin,
                },
                ancho: {
                    inicio: this.inicioFin.ancho.inicio,
                    fin: this.inicioFin.ancho.fin,
                },
                h: {
                    inicio: this.inicioFin.h.inicio,
                    fin: this.inicioFin.h.fin,
                },
                s: {
                    inicio: this.inicioFin.s.inicio,
                    fin: this.inicioFin.s.fin,
                },
                v: {
                    inicio: this.inicioFin.v.inicio,
                    fin: this.inicioFin.v.fin,
                }
            },

            puntosSuavizado: this.puntosSuavizado,
            redondearFigura: this.redondearFigura,


            semilla: this.semilla,
            seguirRotacionTrayecto: this.seguirRotacionTrayecto,

            ruido: {
                x: this.ruido.x,
                y: this.ruido.y,
                alpha: this.ruido.alpha,
                grosor: this.ruido.grosor,
                rotacion: this.ruido.rotacion,
                ancho: this.ruido.ancho,
                alto: this.ruido.alto,
                h: this.ruido.h,
                s: this.ruido.s,
                v: this.ruido.v,
            },

            rotacionInicial: this.rotacionInicial,

            anchoInicial: this.anchoInicial,
            altoInicial: this.altoInicial,

        })
    }
    agregarTrazo(cordenada) {
        this.trayectos.push([this.obtenerCordenadaRelativa(cordenada)])
    }
    agregarCordenada(cordenada) {
        this.trayectos[this.trayectos.length - 1].push(this.obtenerCordenadaRelativa(cordenada))
    }
    remplazarUltimaCordenada(cordenada) {
        if (this.trayectos[this.trayectos.length - 1].length > 0) {
            this.trayectos[this.trayectos.length - 1].pop()
            this.trayectos[this.trayectos.length - 1].push(this.obtenerCordenadaRelativa(cordenada))
        } else {
            this.agregarCordenada(cordenada)
        }
    }
    obtenerCordenadaRelativa(punto) {
        return new cordenada(
            punto.x - this.puntoInicial.x,
            punto.y - this.puntoInicial.y,
            punto.presion,
            punto.msPx,
            punto.inclinacionX,
            punto.inclinacionY,
            punto.alpha
        )
    }
    obtenerTrayectoPlano() {
        let cordenadas = []
        for (const trayecto of this.trayectos) {
            for (const cord of trayecto) {
                cordenadas.push(
                    cord.clonar()
                )
            }
        }
        return cordenadas;
    }
    ajustarSeparacionTrayecto({ separacion, sobrante = 0, trayecto, trayectoSeccionado = [] } = {}) {
        if (trayecto.length === 0) return { trayectoSeccionado, sobrante }
        if (sobrante === 0)
            trayectoSeccionado.push(
                trayecto[0].clonar()
            );

        if (separacion === undefined) separacion = Math.max(1, (this.grosor * Math.max(this.separacion, trazo.minimoSeparacion)));

        for (let i = 0; i < trayecto.length - 1; i++) {
            const origenTramo = trayecto[i];
            const finTramo = trayecto[i + 1];

            const largo = finTramo.x - origenTramo.x;
            const alto = finTramo.y - origenTramo.y;

            let hyp = 0
            if (largo === 0 || alto === 0) {
                hyp = Math.max(Math.abs(largo), Math.abs(alto))
            } else {
                hyp = Math.hypot(largo, alto);
            }
            if (hyp === 0) continue;

            const distanciaTotal = hyp + sobrante;
            const puntos = Math.floor(distanciaTotal / separacion);
            const diferenciaPresionSeccionada = (finTramo.presion - origenTramo.presion) / puntos
            const diferenciaVelocidadSeccionada = (finTramo.msPx - origenTramo.msPx) / puntos
            const diferenciaInclinacionXSeccionada = (finTramo.inclinacionX - origenTramo.inclinacionX) / puntos
            const diferenciaInclinacionYSeccionada = (finTramo.inclinacionY - origenTramo.inclinacionY) / puntos
            const diferenciaAlphaSeccionada = (finTramo.alpha - origenTramo.alpha) / puntos
            const diferenciaGrosorSeccionada = (finTramo.grosor - origenTramo.grosor) / puntos
            const diferenciaRotacionSeccionada = (finTramo.rotacion - origenTramo.rotacion) / puntos
            const diferenciaAnchoSeccionada = (finTramo.ancho - origenTramo.ancho) / puntos
            const diferenciaAltoSeccionada = (finTramo.alto - origenTramo.alto) / puntos
            const diffH = (finTramo.h - origenTramo.h) / puntos
            const diffS = (finTramo.s - origenTramo.s) / puntos
            const diffV = (finTramo.v - origenTramo.v) / puntos
            const dirX = largo / hyp;
            const dirY = alto / hyp;

            let distancia = separacion - sobrante;

            for (let n = 0; n < puntos; n++) {
                trayectoSeccionado.push(
                    new cordenada(
                        origenTramo.x + dirX * distancia,
                        origenTramo.y + dirY * distancia,
                        origenTramo.presion + diferenciaPresionSeccionada * n,
                        origenTramo.msPx + diferenciaVelocidadSeccionada * n,
                        origenTramo.inclinacionX + diferenciaInclinacionXSeccionada * n,
                        origenTramo.inclinacionY + diferenciaInclinacionYSeccionada * n,
                        origenTramo.alpha + diferenciaAlphaSeccionada * n,
                        origenTramo.grosor + diferenciaGrosorSeccionada * n,
                        origenTramo.rotacion + diferenciaRotacionSeccionada * n,
                        origenTramo.ancho + diferenciaAnchoSeccionada * n,
                        origenTramo.alto + diferenciaAltoSeccionada * n,
                        origenTramo.h + diffH * n,
                        origenTramo.s + diffS * n,
                        origenTramo.v + diffV * n,
                    )
                );
                distancia += separacion;
            }

            sobrante = distanciaTotal % separacion;
        }

        return { trayectoSeccionado, sobrante };
    }
    obtenerTrayectoSuavizado({ puntos, puntosSuavizado, inicioCalcular = 0, finCalcular = puntos.length - 1 }) {
        if (puntos.length === 1) return puntos;
        let trayectoSuavizado = [];
        const radio = Math.floor(puntosSuavizado / 2);

        for (let i = inicioCalcular; i <= finCalcular; i++) {
            //#region
            let sumaX = 0,
                sumaY = 0,
                puntosValidos = 0,
                sumaPresion = 0,
                sumaVelocidad = 0,
                sumaInclinacionX = 0,
                sumaInclinacionY = 0,
                sumaAlpha = 0,
                sumaGrosor = 0,
                sumaRotacion = 0,
                sumaAncho = 0,
                sumaAlto = 0,
                sumaH = 0,
                sumaS = 0,
                sumaV = 0;

            //#endregion
            const minimo = (!this.suavizadoCiclico) ? Math.max(0, i - radio) : i - radio;
            const maximo = (!this.suavizadoCiclico) ? Math.min(puntos.length - 1, i + radio) : i + radio;
            for (let n = minimo; n <= maximo; n++) {
                let indice = n;
                if (n >= puntos.length) {
                    indice = n - puntos.length;
                } else if (n < 0) {
                    indice = n + puntos.length;
                }
                sumaX += (puntos[indice]) ? puntos[indice].x : 0;
                sumaY += (puntos[indice]) ? puntos[indice].y : 0;
                sumaPresion += (puntos[indice]) ? puntos[indice].presion : 0;
                sumaVelocidad += (puntos[indice]) ? puntos[indice].msPx : 0;
                sumaInclinacionX += (puntos[indice]) ? puntos[indice].inclinacionX : 0;
                sumaInclinacionY += (puntos[indice]) ? puntos[indice].inclinacionY : 0;
                sumaAlpha += (puntos[indice]) ? puntos[indice].alpha : 0;
                sumaGrosor += (puntos[indice]) ? puntos[indice].grosor : 0;
                sumaRotacion += (puntos[indice]) ? puntos[indice].rotacion : 0;
                sumaAncho += (puntos[indice]) ? puntos[indice].ancho : 0;
                sumaAlto += (puntos[indice]) ? puntos[indice].alto : 0;
                sumaH += (puntos[indice]) ? puntos[indice].h : 0;
                sumaS += (puntos[indice]) ? puntos[indice].s : 0;
                sumaV += (puntos[indice]) ? puntos[indice].v : 0;
                puntosValidos++;
            }

            //#region
            const promX = sumaX / puntosValidos;
            const promY = sumaY / puntosValidos;
            const promPres = sumaPresion / puntosValidos;
            const promVel = sumaVelocidad / puntosValidos;
            const promIncX = sumaInclinacionX / puntosValidos;
            const promIncY = sumaInclinacionY / puntosValidos;
            const promAlp = sumaAlpha / puntosValidos;
            const promGro = sumaGrosor / puntosValidos;
            const promRot = sumaRotacion / puntosValidos;
            const promAnch = sumaAncho / puntosValidos;
            const promAlto = sumaAlto / puntosValidos;
            const promH = sumaH / puntosValidos;
            const promS = sumaS / puntosValidos;
            const promV = sumaV / puntosValidos;
            //#endregion

            trayectoSuavizado.push(
                new cordenada(
                    promX * this.suavizado.x + puntos[i].x * (1 - this.suavizado.x),
                    promY * this.suavizado.y + puntos[i].y * (1 - this.suavizado.y),
                    promPres * this.suavizado.presion + puntos[i].presion * (1 - this.suavizado.presion),
                    promVel * this.suavizado.msPx + puntos[i].msPx * (1 - this.suavizado.msPx),
                    promIncX * this.suavizado.inclinacionX + puntos[i].inclinacionX * (1 - this.suavizado.inclinacionX),
                    promIncY * this.suavizado.inclinacionY + puntos[i].inclinacionY * (1 - this.suavizado.inclinacionY),
                    promAlp * this.suavizado.alpha + puntos[i].alpha * (1 - this.suavizado.alpha),
                    promGro * this.suavizado.grosor + puntos[i].grosor * (1 - this.suavizado.grosor),
                    promRot * this.suavizado.rotacion + puntos[i].rotacion * (1 - this.suavizado.rotacion),
                    promAnch * this.suavizado.ancho + puntos[i].ancho * (1 - this.suavizado.ancho),
                    promAlto * this.suavizado.alto + puntos[i].alto * (1 - this.suavizado.alto),
                    promH * this.suavizado.h + puntos[i].h * (1 - this.suavizado.h),
                    promS * this.suavizado.s + puntos[i].s * (1 - this.suavizado.s),
                    promV * this.suavizado.v + puntos[i].v * (1 - this.suavizado.v),
                )
            );
        }

        return trayectoSuavizado;
    }
    calcularPuntosInicioFin({ puntos, inicioCalcular = 0, finCalcular = puntos.length }) {
        if (puntos.length === 0) return
        const puntosProcesados = []
        const rangoTotal = this.inicioFin.duracion.fin + this.inicioFin.duracion.inicio;
        let valorMaximo = rangoTotal <= puntos.length ? 1 : puntos.length / rangoTotal;

        let puntosInicio = valorMaximo === 1 ?
            this.inicioFin.duracion.inicio :
            this.inicioFin.duracion.inicio === 0 ?
                0 :
                Math.round(puntos.length * (this.inicioFin.duracion.inicio / rangoTotal))
        let puntosFin = valorMaximo === 1 ?
            this.inicioFin.duracion.fin :
            this.inicioFin.duracion.fin === 0 ?
                0 :
                puntos.length - (puntosInicio + 1);


        let longitudTotalInicio = 0
        if (inicioCalcular <= puntosInicio) {
            for (let i = 1; i <= puntosInicio; i++) {
                const punto0 = puntos[i - 1]
                const punto1 = puntos[i]
                if (!punto0 || !punto1) continue
                longitudTotalInicio += Math.hypot((punto1.x - punto0.x), (punto1.y - punto0.y))
            }
        }

        let inicioPuntosFin = puntos.length - puntosFin;
        let longitudTotalFin = 0;
        if (finCalcular >= inicioPuntosFin) {
            for (let i = inicioPuntosFin; i < puntos.length - 1; i++) {
                const punto0 = puntos[i]
                const punto1 = puntos[i + 1]
                longitudTotalFin += Math.hypot((punto1.x - punto0.x), (punto1.y - punto0.y))
            }
        }
        const inicio =
            inicioCalcular <= puntosInicio
                ? 0
                : inicioCalcular >= inicioPuntosFin
                    ? inicioPuntosFin
                    : inicioCalcular

        const fin = finCalcular


        let longitudAlcanzadaInicio = 0;
        let longitudAlcanzadaFin = 0;
        for (let i = inicio; i < fin; i++) {
            let alpha = valorMaximo;
            let grosor = valorMaximo;
            let rotacion = 0;
            let ancho = 1;
            let alto = 1;
            let h = 0;
            let s = 1;
            let v = 1;
            if (i <= puntosInicio) {
                if (i === 0) {
                    if (puntosInicio > 0) {
                        alpha = this.inicioFin.alpha.inicio
                        grosor = this.inicioFin.grosor.inicio
                        rotacion = this.inicioFin.rotacion.inicio
                        ancho = this.inicioFin.ancho.inicio
                        alto = this.inicioFin.alto.inicio
                        h = this.inicioFin.h.inicio
                        s = this.inicioFin.s.inicio
                        v = this.inicioFin.v.inicio
                    }
                } else {
                    const punto0 = puntos[i - 1]
                    const punto1 = puntos[i]
                    longitudAlcanzadaInicio += Math.hypot((punto1.x - punto0.x), (punto1.y - punto0.y))
                    const valorAlcanzado = (longitudAlcanzadaInicio / longitudTotalInicio) * valorMaximo

                    alpha = this.inicioFin.alpha.inicio + valorAlcanzado * (1 - this.inicioFin.alpha.inicio)
                    grosor = this.inicioFin.grosor.inicio + valorAlcanzado * (1 - this.inicioFin.grosor.inicio)
                    ancho = this.inicioFin.ancho.inicio + valorAlcanzado * (1 - this.inicioFin.ancho.inicio)
                    alto = this.inicioFin.alto.inicio + valorAlcanzado * (1 - this.inicioFin.alto.inicio)
                    s = this.inicioFin.s.inicio + valorAlcanzado * (1 - this.inicioFin.s.inicio)
                    v = this.inicioFin.v.inicio + valorAlcanzado * (1 - this.inicioFin.v.inicio)

                    const tonoTotal = (this.inicioFin.h.inicio * (1 - valorAlcanzado)) % 1
                    h = tonoTotal > 1 ? tonoTotal % 1 : tonoTotal
                    const rotacionTotal = (this.inicioFin.rotacion.inicio * (1 - valorAlcanzado))
                    rotacion = rotacionTotal > 1 ? rotacionTotal % 1 : rotacionTotal
                }
            } else if (i >= inicioPuntosFin) {
                if (i === puntos.length - 1) {
                    alpha = this.inicioFin.alpha.fin
                    grosor = this.inicioFin.grosor.fin
                    rotacion = this.inicioFin.rotacion.fin
                    ancho = this.inicioFin.ancho.fin
                    alto = this.inicioFin.alto.fin
                    h = this.inicioFin.h.fin
                    s = this.inicioFin.s.fin
                    v = this.inicioFin.v.fin
                } else {
                    const punto0 = puntos[i]
                    const punto1 = puntos[i + 1]
                    longitudAlcanzadaFin += Math.hypot((punto1.x - punto0.x), (punto1.y - punto0.y))
                    const valorAlcanzado = (1 - longitudAlcanzadaFin / longitudTotalFin) * valorMaximo

                    alpha = this.inicioFin.alpha.fin + valorAlcanzado * (1 - this.inicioFin.alpha.fin)
                    grosor = this.inicioFin.grosor.fin + valorAlcanzado * (1 - this.inicioFin.grosor.fin)
                    ancho = this.inicioFin.ancho.fin + valorAlcanzado * (1 - this.inicioFin.ancho.fin)
                    alto = this.inicioFin.alto.fin + valorAlcanzado * (1 - this.inicioFin.alto.fin)
                    s = this.inicioFin.s.fin + valorAlcanzado * (1 - this.inicioFin.s.fin)
                    v = this.inicioFin.v.fin + valorAlcanzado * (1 - this.inicioFin.v.fin)

                    const tonoTotal = (this.inicioFin.h.fin * (1 - valorAlcanzado)) % 1
                    h = tonoTotal > 1 ? tonoTotal % 1 : tonoTotal
                    const rotacionTotal = (this.inicioFin.rotacion.fin * (1 - valorAlcanzado))
                    rotacion = rotacionTotal > 1 ? rotacionTotal % 1 : rotacionTotal
                }
            }
            if (inicioCalcular <= i && i < finCalcular) {
                puntosProcesados.push(
                    puntos[i].clonar(
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        alpha,
                        grosor,
                        rotacion,
                        ancho,
                        alto,
                        h,
                        s,
                        v
                    )
                )
            }
        }

        return puntosProcesados
    }
    calcularAleatorizacon({ cordenadas, modificar = true, formula = (n, sem) => { return Math.sin(n + sem) } }) {
        if (this.ruido.y === 0 &&
            this.ruido.x === 0 &&
            this.ruido.alpha === 0 &&
            this.ruido.grosor === 0 &&
            this.ruido.rotacion === 0 &&
            this.ruido.ancho === 0 &&
            this.ruido.alto === 0 &&
            this.ruido.h === 0 &&
            this.ruido.s === 0 &&
            this.ruido.v === 0
        ) return cordenadas
        const puntos = modificar ? cordenadas : []

        for (let i = 0; i < cordenadas.length; i++) {
            const puntoActual = puntos[i]
            let ruiX = puntoActual.x
            let ruiY = puntoActual.y
            let ruiAlp = puntoActual.alpha
            let ruiGro = puntoActual.grosor
            let ruiRot = puntoActual.rotacion
            let ruiAnc = puntoActual.ancho
            let ruiAlt = puntoActual.alto
            let ruiH = puntoActual.h
            let ruiS = puntoActual.s
            let ruiV = puntoActual.v

            const sumaCord = ruiX + ruiY

            if (this.ruido.y)
                ruiY += (this.ruido.y * (ruiGro * this.grosor)) * formula((sumaCord + puntoActual.y + this.puntoInicial.y) * this.semilla, this.semilla)

            if (this.ruido.x)
                ruiX += (this.ruido.x * (ruiGro * this.grosor)) * formula((sumaCord + puntoActual.x + this.puntoInicial.x) * this.semilla, this.semilla)

            if (this.ruido.alpha)
                ruiAlp = Math.min(1, Math.max(0, (ruiAlp + (ruiAlp * this.ruido.alpha * formula((sumaCord + ruiAlp) * this.semilla, this.semilla / 2)))))

            if (this.ruido.grosor)
                ruiGro = Math.min(1, Math.max(0, (ruiGro + (ruiGro * this.ruido.grosor * formula((sumaCord + ruiGro) * this.semilla, this.semilla / 3)))))

            if (this.ruido.rotacion)
                ruiRot = Math.max(0, (ruiRot + (this.ruido.rotacion * formula((sumaCord + ruiRot) * this.semilla, this.semilla / 4)))) % 1

            if (this.ruido.ancho)
                ruiAnc = Math.min(1, Math.max(0, (ruiAnc + (ruiAnc * this.ruido.ancho * formula((sumaCord + ruiAnc) * this.semilla, this.semilla / 5)))))

            if (this.ruido.alto)
                ruiAlt = Math.min(1, Math.max(0, (ruiAlt + (ruiAlt * this.ruido.alto * formula((sumaCord + ruiAlt) * this.semilla, this.semilla / 6)))))

            if (this.ruido.h)
                ruiH = Math.max(0, (ruiH + (this.ruido.h * formula((sumaCord + ruiH) * this.semilla, this.semilla / 7)))) % 1

            if (this.ruido.s)
                ruiS = Math.min(1, Math.max(0, (ruiS + (ruiS * this.ruido.s * formula((sumaCord + ruiS) * this.semilla, this.semilla / 8)))))

            if (this.ruido.v)
                ruiV = Math.min(1, Math.max(0, (ruiV + (ruiV * this.ruido.v * formula((sumaCord + ruiV) * this.semilla, this.semilla / 9)))))
            if (!modificar) {
                puntoActual.clonar(
                    ruiX,
                    ruiY,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    ruiAlp, //alpha
                    ruiGro,//grosor
                    ruiRot,//grosor
                    ruiAnc,//ancho
                    ruiAlt,//ancho
                    ruiH,
                    ruiS,
                    ruiV,
                )
            } else {
                puntoActual.x = ruiX
                puntoActual.y = ruiY
                puntoActual.alpha = ruiAlp
                puntoActual.grosor = ruiGro
                puntoActual.rotacion = ruiRot
                puntoActual.ancho = ruiAnc
                puntoActual.alto = ruiAlt
                puntoActual.h = ruiH
                puntoActual.s = ruiS
                puntoActual.v = ruiV
            }
        }
        if (!modificar) return puntos

    }
    procesadoSensibilidades({ cordenadas, modificar = true }) {
        if (
            this.cantValSensPresion === 0 &&
            this.cantValSensVelocidad === 0 &&
            this.cantValSensInclinacionX === 0 &&
            this.cantValSensInclinacionY === 0 &&
            this.cantValSensInclinacionGeneral === 0
        ) return cordenadas

        const puntos = modificar ? cordenadas : []
        const sensibilidades = Object.keys(this.sensibilidad)

        for (let i = 0; i < cordenadas.length; i++) {
            const puntoActual = cordenadas[i]
            let grosorInicial = puntoActual.grosor
            let alphaInicial = puntoActual.alpha
            let rotacionInicial = puntoActual.rotacion
            let anchoInicial = puntoActual.ancho
            let altoInicial = puntoActual.alto
            let hInicial = puntoActual.h
            let sInicial = puntoActual.s
            let vInicial = puntoActual.v
            for (const actual of sensibilidades) {
                let parametro = puntoActual.presion;
                if (actual === 'presion') {
                    if (this.cantValSensPresion === 0) continue
                } else if (actual === 'msPx') {
                    if (this.cantValSensVelocidad === 0) continue
                    parametro = puntoActual.msPx / cordenada.maxMsPx
                } else if (actual === 'inclinacionX') {
                    if (this.cantValSensInclinacionX === 0) continue
                    parametro = Math.abs(puntoActual.inclinacionX) / cordenada.maxInclinacion;

                } else if (actual === 'inclinacionY') {
                    if (this.cantValSensInclinacionY === 0) continue
                    parametro = Math.abs(puntoActual.inclinacionY) / cordenada.maxInclinacion;
                } else {
                    if (this.cantValSensInclinacionGeneral === 0) continue
                    parametro = Math.max(Math.abs(puntoActual.inclinacionY), Math.abs(puntoActual.inclinacionX)) / cordenada.maxInclinacion;
                }

                if (this.sensibilidad[actual].grosor !== 0) {
                    const grosSens = Math.abs(this.sensibilidad[actual].grosor)
                    const multGors =
                        this.sensibilidad[actual].grosor > 0
                            ? parametro
                            : 1 - parametro
                    grosorInicial = grosorInicial * (1 - grosSens) + (grosorInicial * multGors) * grosSens
                }
                if (this.sensibilidad[actual].alpha !== 0) {
                    const alphaSens = Math.abs(this.sensibilidad[actual].alpha)
                    const multAlp =
                        this.sensibilidad[actual].alpha > 0
                            ? parametro
                            : 1 - parametro
                    alphaInicial = alphaInicial * (1 - alphaSens) + (alphaInicial * multAlp) * alphaSens
                }
                if (this.sensibilidad[actual].rotacion !== 0) {
                    const rotSen = Math.abs(this.sensibilidad[actual].rotacion)
                    const multRot = this.sensibilidad[actual].rotacion > 0
                        ? parametro
                        : 1 - parametro
                    rotacionInicial = (rotacionInicial + multRot * rotSen) % 1
                }
                if (this.sensibilidad[actual].ancho !== 0) {
                    const anchSen = Math.abs(this.sensibilidad[actual].ancho)
                    const multAnch =
                        this.sensibilidad[actual].ancho > 0
                            ? parametro
                            : 1 - parametro
                    anchoInicial = anchoInicial * (1 - anchSen) + (anchoInicial * multAnch) * anchSen
                }
                if (this.sensibilidad[actual].alto !== 0) {
                    const altSens = Math.abs(this.sensibilidad[actual].alto)
                    const multAlt =
                        this.sensibilidad[actual].alto > 0
                            ? parametro
                            : 1 - parametro
                    altoInicial = altoInicial * (1 - altSens) + (altoInicial * multAlt) * altSens
                }
                if (this.sensibilidad[actual].h !== 0) {
                    const hSens = Math.abs(this.sensibilidad[actual].h)
                    const multH = this.sensibilidad[actual].h > 0
                        ? parametro
                        : 1 - parametro
                    hInicial = (hInicial + multH * hSens) % 1
                }
                if (this.sensibilidad[actual].s !== 0) {
                    const sSens = Math.abs(this.sensibilidad[actual].s)
                    const multS =
                        this.sensibilidad[actual].s > 0
                            ? parametro
                            : 1 - parametro
                    sInicial = sInicial * (1 - sSens) + (sInicial * multS) * sSens
                }
                if (this.sensibilidad[actual].v !== 0) {
                    const vSens = Math.abs(this.sensibilidad[actual].v)
                    const multV =
                        this.sensibilidad[actual].v > 0
                            ? parametro
                            : 1 - parametro
                    vInicial = vInicial * (1 - vSens) + (vInicial * multV) * vSens
                }

            }
            if (!modificar) {
                puntos.push(
                    puntoActual.clonar(
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        alphaInicial,
                        grosorInicial,
                        rotacionInicial,
                        anchoInicial,
                        altoInicial,
                        hInicial,
                        sInicial,
                        vInicial,
                    )
                )
            } else {
                puntoActual.alpha = alphaInicial
                puntoActual.grosor = grosorInicial
                puntoActual.rotacion = rotacionInicial
                puntoActual.ancho = anchoInicial
                puntoActual.alto = altoInicial
                puntoActual.h = hInicial
                puntoActual.s = sInicial
                puntoActual.v = vInicial
            }
        }
        if (!modificar) return puntos
    }
    agregarValoresIniciales({ cordenadas, modificar = true }) {
        const puntos = modificar ? cordenadas : []
        const hsvInicial = utiles.colorRgbHvs(this.rgba[0])
        const rotacion = (this.rotacionInicial / (Math.PI / 180)) / 360
        const ancho = this.anchoInicial
        const alto = this.altoInicial
        for (let i = 0; i < cordenadas.length; i++) {
            const puntoActual = cordenadas[i]
            const rotacionInicial = puntoActual.rotacion + rotacion
            const anchoInicial = puntoActual.ancho * ancho
            const altoInicial = puntoActual.alto * alto
            const hInicial = puntoActual.h + hsvInicial.h / 360
            const sInicial = hsvInicial.s * puntoActual.s
            const vInicial = hsvInicial.v * puntoActual.v
            if (!modificar) {
                puntos.push(
                    puntoActual.clonar(
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        puntoActual.rotacion = rotacionInicial > 1 ? rotacionInicial % 1 : rotacionInicial,
                        puntoActual.ancho = anchoInicial,
                        puntoActual.alto = altoInicial,
                        puntoActual.h = hInicial > 1 ? hInicial % 1 : hInicial,
                        puntoActual.s = sInicial,
                        puntoActual.v = vInicial,
                    )
                )
            } else {
                puntoActual.rotacion = rotacionInicial
                puntoActual.ancho = anchoInicial
                puntoActual.alto = altoInicial
                puntoActual.h = hInicial
                puntoActual.s = sInicial
                puntoActual.v = vInicial
            }
        }
        if (!modificar) return puntos
    }
    hsvVariable() {
        return (
            this.ruido.h > 0 || this.ruido.s > 0 || this.ruido.v > 0 ||

            this.sensibilidad.msPx.h !== 0 || this.sensibilidad.presion.h !== 0 ||
            this.sensibilidad.msPx.s !== 0 || this.sensibilidad.presion.s !== 0 ||
            this.sensibilidad.msPx.v !== 0 || this.sensibilidad.presion.v !== 0 ||

            this.sensibilidad.presion.h !== 0 || this.sensibilidad.inclinacionY.h !== 0 ||
            this.sensibilidad.presion.s !== 0 || this.sensibilidad.inclinacionY.s !== 0 ||
            this.sensibilidad.presion.v !== 0 || this.sensibilidad.inclinacionY.v !== 0 ||

            this.sensibilidad.inclinacionGeneral.h !== 0 ||
            this.sensibilidad.inclinacionGeneral.s !== 0 ||
            this.sensibilidad.inclinacionGeneral.v !== 0 ||
            ((this.inicioFin.duracion.inicio !== 0) && (this.inicioFin.h.inicio !== 0 || this.inicioFin.s.inicio !== 1 || this.inicioFin.v.inicio !== 1)) ||
            ((this.inicioFin.duracion.fin !== 0) && (this.inicioFin.h.fin !== 0 || this.inicioFin.s.fin !== 1 || this.inicioFin.v.fin !== 1))
        )
    }
}

const mesaTrabajo = {
    confCapas: {
        frecuenciaCapturas: 10,
        trayectoMuyLargo: 1000,
        limiteCapturasHistorial: 5,
        largoLienzo: 1920,
        altoLienzo: 1080
    },
    conteoCapas: 0,
    conteoGrupoCapas: 0,
    capas: {},
    capasIndividualesVivas: [],
    capasGrupoVivas: [],
    capaActiva: undefined,
    grupoCapasActiva: undefined,

    trazoTemporal: undefined,
    trazoGuardar: undefined,

    lienzoPrevio: undefined,
    lienzoCapaActual: undefined,
    lienzoPosterior: undefined,
    modoFusionPosterior: 'normal',

    herramientaActiva: undefined,
    inicioClick({ cordenada, lienzoReal, parametrosTrazo }) {
        if (this.capasIndividualesVivas.length === 0) return
        if (this.trazoGuardar)
            if (!this.herramientaActiva.trazoEnProceso(this.trazoGuardar))
                if (this.herramientaActiva.trazoValido(this.trazoGuardar))
                    this.trazoGuardar = undefined;

        if (!this.trazoGuardar) this.trazoGuardar = new trazo(parametrosTrazo)

        this.herramientaActiva = pintor.obtenerHerramienta(this.trazoGuardar.herramienta);

        this.prepararLienzosSanduich()
        this.trazoGuardar.agregarTrazo(cordenada)
        this.trazoTemporal = this.trazoGuardar.clonar()
        this.preRenderizarTrazo({
            lienzoReal,
            trazoTemporal: this.trazoTemporal,
            trazoReal: this.trazoGuardar,
            primerRenderizado: true,
        })
    },
    arrastreClick({ cordenada, lienzoReal }) {
        if (this.capasIndividualesVivas.length === 0) return
        if (this.herramientaActiva.perteneceCategoria(pintor.obtenerCategoria('pinceles'))) {
            this.trazoGuardar.agregarCordenada(cordenada)
        } else {
            if (this.trazoTemporal.trayectos[this.trazoTemporal.trayectos.length - 1].length > 1) {
                this.trazoTemporal.remplazarUltimaCordenada(cordenada)
            } else {
                this.trazoTemporal.agregarCordenada(cordenada)
            }
        }

        this.preRenderizarTrazo({
            lienzoReal,
            trazoTemporal: this.trazoTemporal,
            trazoReal: this.trazoGuardar,
        })

    },
    finClick({ cordenada, lienzoReal }) {
        if (this.capasIndividualesVivas.length === 0) return
        if (!this.trazoGuardar) return

        if (cordenada)
            this.trazoGuardar.agregarCordenada(cordenada)

        if (!this.herramientaActiva.trazoEnProceso(this.trazoGuardar)) {
            if (this.herramientaActiva.trazoValido(this.trazoGuardar)) {
                this.trazoGuardar.sobrante = undefined
                this.guardarTrazo();
                this.capaActiva.capaPadre.preRenderizar();
            }
            this.trazoGuardar = undefined;
            lienzoReal.limpiar();
            this.capas.renderizar({ lienzoReceptor: lienzoReal })

            return
        }

        this.preRenderizarTrazo({
            lienzoReal,
            trazoTemporal: this.trazoTemporal,
            trazoReal: this.trazoGuardar,
        })
    },
    preRenderizarTrazo({ lienzoReal, trazoTemporal, trazoReal, primerRenderizado }) {
        if (!this.herramientaActiva.preRenderizable) return
        lienzoReal.limpiar()
        this.lienzoCapaActual.limpiar()

        if (this.lienzoPrevio) lienzoReal.pegarLienzo({ lienzo: this.lienzoPrevio, x: 0, y: 0 })

        this.capaActiva.renderizar({ lienzoReceptor: this.lienzoCapaActual, modoFusion: 'normal', alpha: 1 })
        pintor.preRenderizarHerramienta({ lienzo: this.lienzoCapaActual, trazoReal, trazoTemporal, primerRenderizado });
        lienzoReal.pegarLienzo({ lienzo: this.lienzoCapaActual, y: 0, x: 0, modoPegado: this.capaActiva.modoFusion, alpha: this.capaActiva.opacidad })

        if (this.lienzoPosterior) lienzoReal.pegarLienzo({ lienzo: this.lienzoPosterior, y: 0, x: 0, modoPegado: this.modoFusionPosterior })
    },
    prepararLienzosSanduich() {
        const capasDivididas = this.capas.dividirCapas({ capa: this.capaActiva, })
        if (capasDivididas.anteriores.length > 0) {
            if (!this.lienzoPrevio) this.lienzoPrevio = lienzos.obtener({ largo: this.confCapas.largoLienzo, alto: this.confCapas.altoLienzo, tipo: 'temporal' })

            lienzos.acomodar({
                lienzo: this.lienzoPrevio,
                alto: this.confCapas.altoLienzo,
                largo: this.confCapas.largoLienzo
            })

            for (const actual of capasDivididas.anteriores) {
                actual.renderizar({ lienzoReceptor: this.lienzoPrevio })
            }
        } else {
            if (this.lienzoPrevio) this.lienzoPrevio.limpiar()
        }

        if (capasDivididas.posteriores.length > 0) {
            if (!this.lienzoPosterior) this.lienzoPosterior = lienzos.obtener({ largo: this.confCapas.largoLienzo, alto: this.confCapas.altoLienzo, tipo: 'temporal' })
            lienzos.acomodar({
                lienzo: this.lienzoPosterior,
                alto: this.confCapas.altoLienzo,
                largo: this.confCapas.largoLienzo
            })

            capasDivididas.posteriores[0].renderizar({ lienzoReceptor: this.lienzoPosterior, modoFusion: 'normal' })
            this.modoFusionPosterior = capasDivididas.posteriores[0].modoFusion
            for (let i = 1; i < capasDivididas.posteriores.length; i++) {
                capasDivididas.posteriores[i].renderizar({ lienzoReceptor: this.lienzoPosterior })
            }
        } else {
            if (this.lienzoPosterior) this.lienzoPosterior.limpiar()
        }
        if (!this.lienzoCapaActual)
            this.lienzoCapaActual = lienzos.obtener({ largo: this.confCapas.largoLienzo, alto: this.confCapas.altoLienzo, tipo: 'temporal' })
        this.lienzoCapaActual.limpiar()
        this.capaActiva.renderizar({ lienzoReceptor: this.lienzoCapaActual })
    },
    clonarCapa(carpeta, capa) { //id carpeta es el padre, capa es la carpeta a clonar
        if (carpeta.tipoCapa === 'grupo') {
            if (capa.tipoCapa === 'individual') {
                this.conteoCapas++

                this.capaActiva = carpeta.clonarCapa(this.conteoCapas, capa);
                this.capasIndividualesVivas.push(this.capaActiva);
            } else {
                if (capa.id !== 0) {
                    this.conteoGrupoCapas++
                    this.grupoCapasActiva = carpeta.clonarCapa(this.conteoGrupoCapas, capa);
                    this.capasGrupoVivas.push(this.grupoCapasActiva);
                    this.clonarContenido(capa, this.grupoCapasActiva)
                }
            }
        }
    },
    clonarContenido(grupo, clon) {
        for (const capa of grupo.contenido) {
            this.clonarCapa(clon, capa)
            if (capa.tipoCapa === 'grupo') {
                if (capa.contenido.length > 0) {
                    const padre = clon.contenido[clon.contenido.length - 1]
                    this.clonarContenido(capa, padre)
                }
            }
        }
    },
    agregarCapa(idCapa) {
        const capaPadre = this.capas.buscarGrupoCapas(idCapa);
        if (capaPadre) {
            this.conteoCapas++;
            this.capaActiva = capaPadre.agregarCapa({
                capaPadre,
                idCapa: this.conteoCapas,
                lienzo: lienzos.obtener({ largo: this.confCapas.largoLienzo, alto: this.confCapas.altoLienzo }),
                frecuenciaCapturas: this.confCapas.frecuenciaCapturas,
                trayectoMuyLargo: this.confCapas.trayectoMuyLargo,
                limiteCapturasHistorial: this.confCapas.limiteCapturasHistorial
            });
            this.capasIndividualesVivas.push(this.capaActiva);
        }
    },
    agregarGrupoCapas(idCapa) {
        const capaPadre = this.capas.buscarGrupoCapas(idCapa);
        if (capaPadre) {
            this.conteoGrupoCapas++;

            this.grupoCapasActiva = capaPadre.agregarGrupoCapas({
                capaPadre,
                idCapa: this.conteoGrupoCapas,
                lienzo: lienzos.obtener({ largo: this.confCapas.largoLienzo, alto: this.confCapas.altoLienzo })
            });
            this.capasGrupoVivas.push(this.grupoCapasActiva);
        }
    },
    eliminarCapa(id) { // eliminarCapa(id) 
        const capaPadre = this.capas.buscarCapa(id)?.capaPadre;
        if (capaPadre !== undefined) {
            if (capaPadre.eliminarCapa(id)) {
                let i = 0;
                let capaVivaEliminada = false;
                while (i < this.capasIndividualesVivas.length && !capaVivaEliminada) {
                    if (this.capasIndividualesVivas[i].id === id) {
                        this.capasIndividualesVivas.splice(i, 1);
                        capaVivaEliminada = true;
                    }
                    i++;
                }
                this.capaActiva = this.capasIndividualesVivas[0]
            }
        }
        capaPadre.preRenderizar();
    },
    eliminarCapasHijo(capa) {
        if (capa.contenido.length > 0) {
            for (let i = capa.contenido.length - 1; i > - 1; i--) {
                if (capa.contenido[i].tipoCapa === 'grupo') {
                    this.eliminarGrupoCapas(capa.contenido[i].id)
                } else {
                    this.eliminarCapa(capa.contenido[i].id)
                }
            }
        }
    },
    eliminarGrupoCapas(id) {
        const capaEliminar = this.capas.buscarGrupoCapas(id)
        const capaPadre = capaEliminar?.capaPadre;
        if (this.capasGrupoVivas.length > 0 && capaPadre !== undefined && id !== 0) {
            this.eliminarCapasHijo(capaEliminar);
            if (capaPadre.eliminarGrupoCapas(id)) {
                let i = 0;
                let capaVivaEliminada = false;
                while (i < this.capasGrupoVivas.length && !capaVivaEliminada) {
                    if (this.capasGrupoVivas[i].id === id) {
                        this.capasGrupoVivas.splice(i, 1);
                        capaVivaEliminada = true;
                    }
                    i++;
                }
                this.grupoCapasActiva = this.capasGrupoVivas[0]
            }
        }
        capaPadre.preRenderizar();
    },
    revertirTrazo() {
        this.capaActiva.revertirTrazo()
        this.trazoGuardar = undefined
        this.trazoTemporal = undefined
    },
    recuperarTrazo() {
        this.capaActiva.recuperarTrazo()
    },
    renderizar(lienzo) {
        this.capas.renderizar({ lienzoReceptor: lienzo })
        this.trazoGuardar = undefined
        this.trazoTemporal = undefined
    },
    guardarTrazo() {
        this.capaActiva.guardarTrazo(this.trazoGuardar)

    },
    seleccionarCapa(id) {
        for (const capa of this.capasIndividualesVivas) {
            if (capa.id === id) {
                this.capaActiva = capa
                return capa
            }
        }
        return false
    },
    seleccionarGrupoCapas(id) {
        for (const capa of this.capasGrupoVivas) {
            if (capa.id === id) {
                this.grupoCapasActiva = capa
                return capa
            }
        }
        return false
    }
}
const pintor = {
    categorias: new categoria('herramientas'),
    listaHerramientas: [],
    listaCategorias: { herramientas: this.categorias, undefined: this.categorias },
    herramientaUltimoDibujo: undefined,
    ultimoLienzoId: undefined,
    ultimoTrazo: undefined,
    lienzosIntermediarios: {
        lienzoGotero: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
        lienzoPreVisualizacion: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
        lienzoPreVisualizacionSecundario: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),

        lienzoCapa: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
        lienzoComun: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
        lienzoComunSecundario: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
        lienzoSelloIntermediario: lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
    },
    lienzosSello: [
        lienzos.obtener({ muchaLectura: true, alto: 1, largo: 1, tipo: 'temporal' }),
    ],
    generadorHerramientas: {
        lineaSimple: (parametros) => { return new lineaSimple(parametros) },
        rectanguloSimple: (parametros) => { return new rectanguloSimple(parametros) },
        elipseSimple: (parametros) => { return new elipseSimple(parametros) },
        circuloSimple: (parametros) => { return new circuloSimple(parametros) },
        poligonoSimple: (parametros) => { return new poligonoSimple(parametros) },
        selloCuadrado: (parametros) => { return new selloCuadrado(parametros) },
        selloTest: (parametros) => { return new selloTest(parametros) },
        cuadradoDobleColor: (parametros) => { return new cuadradoDobleColor(parametros) },
        selloCaligrafia: (parametros) => { return new selloCaligrafia(parametros) },
        selloCircular: (parametros) => { return new selloCircular(parametros) },// nombre, cateogoria ( basicos )
        pincelSellos: (parametros) => { return new pincelSellos(parametros) },// nombre, cateogoria ( basicos )
        pincelBarato: (parametros) => { return new pincelBarato(parametros) },// nombre, cateogoria ( basicos )
        figuraSellos: (parametros) => { return new figuraSellos(parametros) },// nombre, cateogoria ( basicos )
        baldeSimple: (parametros) => { return new baldeSimple(parametros) },
    },

    dibujar({ lienzoDibujar, trazo, prepararSello, inTrayectos, inTrayecto, finTrayectos, finTrayecto, renderizadoGoteo }) {
        lienzos.acomodar({ lienzo: this.lienzosIntermediarios.lienzoComun, alto: lienzoDibujar.alto, largo: lienzoDibujar.largo })
        lienzos.acomodar({ lienzo: this.lienzosIntermediarios.lienzoComunSecundario, alto: lienzoDibujar.alto, largo: lienzoDibujar.largo })
        lienzos.acomodar({ lienzo: this.lienzosIntermediarios.lienzoSelloIntermediario, alto: trazo.grosor, largo: trazo.grosor })
        const herramienta = this.obtenerHerramienta(trazo.herramienta)
        if (prepararSello)
            this.prepararSello(trazo)
        const returnar = herramienta.usar({
            lienzo: lienzoDibujar,
            trazo,
            lienzoIntermediario: this.lienzosIntermediarios,
            comparadorPixel: this.obtenerGeneradorComparadorColor(trazo),
            sellos: this.lienzosSello,
            inicioTrayectos: inTrayectos,
            finTrayectos: finTrayectos,
            inicioTrayecto: inTrayecto,
            finTrayecto: finTrayecto,
            renderizadoGoteo
        })

        this.herramientaUltimoDibujo = herramienta
        if (lienzoDibujar.tipo !== 'temporal')
            this.ultimoLienzoId = lienzoDibujar.id
        this.lienzosIntermediarios.lienzoComun.limpiar()
        return returnar
    },
    preRenderizarHerramienta({ lienzo, trazoReal, trazoTemporal, primerRenderizado }) {
        const herrDibujar = this.obtenerHerramienta(trazoReal.herramienta)
        if (!herrDibujar.preRenderizable) return
        if (primerRenderizado) {
            this.prepararSello(trazoReal)
            lienzos.acomodar({ lienzo: this.lienzosIntermediarios.lienzoGotero, alto: lienzo.alto, largo: lienzo.largo })

        }

        lienzos.acomodar({ lienzo: this.lienzosIntermediarios.lienzoPreVisualizacion, alto: lienzo.alto, largo: lienzo.largo })

        if (herrDibujar.perteneceCategoria(this.obtenerCategoria("pinceles"))) {
            lienzos.acomodar({ lienzo: this.lienzosIntermediarios.lienzoPreVisualizacionSecundario, alto: lienzo.alto, largo: lienzo.largo })
            const puntosMantener = herrDibujar.obtenerPuntosMoviles(trazoReal)

            const alphaOriginal = trazoReal.rgba[0].a
            trazoReal.rgba[0].a = 1;
            trazoReal.modoDibujo = 'normal'

            if (trazoReal.trayectos[0].length - (puntosMantener + 2) >= 0) {
                if (trazoReal.sobrante === undefined) {
                    trazoTemporal.sobrante = 0
                    trazoReal.sobrante = 0
                }
                const indicePintar = (trazoReal.trayectos[0].length - puntosMantener)
                trazoReal.sobrante = trazoTemporal.sobrante;
                this.dibujar({
                    lienzoDibujar: this.lienzosIntermediarios.lienzoGotero,
                    trazo: trazoReal,
                    inTrayectos: 0,
                    finTrayectos: 0,
                    inTrayecto: indicePintar - 1,
                    finTrayecto: indicePintar,
                    renderizadoGoteo: true
                })
                trazoTemporal.sobrante = trazoReal.sobrante;
            }
            this.dibujar({
                lienzoDibujar: this.lienzosIntermediarios.lienzoPreVisualizacionSecundario,
                trazo: trazoReal,
                inTrayectos: 0,
                finTrayectos: 0,
                inTrayecto: Math.max(0, trazoReal.trayectos[0].length - 1 - puntosMantener),
                finTrayecto: trazoReal.trayectos[0].length - 1
            })

            this.lienzosIntermediarios.lienzoPreVisualizacion.pegarLienzo({
                lienzo: this.lienzosIntermediarios.lienzoGotero,
                x: 0, y: 0,
                modoPegado: trazoReal.modoDibujo,
            })
            this.lienzosIntermediarios.lienzoPreVisualizacion.pegarLienzo({
                lienzo: this.lienzosIntermediarios.lienzoPreVisualizacionSecundario,
                x: 0, y: 0,
                modoPegado: trazoReal.modoDibujo,
            })

            trazoReal.modoDibujo = trazoTemporal.modoDibujo
            trazoReal.rgba[0].a = alphaOriginal
            lienzo.pegarLienzo({
                lienzo: this.lienzosIntermediarios.lienzoPreVisualizacion,
                x: 0, y: 0,
                modoPegado: trazoReal.modoDibujo,
                alpha: trazoReal.rgba[0].a
            })

        } else {
            trazoTemporal.modoDibujo = 'normal'

            this.dibujar({
                lienzoDibujar: this.lienzosIntermediarios.lienzoPreVisualizacion,
                trazo: trazoTemporal,
                prepararSello: primerRenderizado
            })
            lienzo.pegarLienzo({
                lienzo: this.lienzosIntermediarios.lienzoPreVisualizacion,
                x: 0, y: 0,
                modoPegado: trazoReal.modoDibujo
            })

            trazoTemporal.modoDibujo = trazoReal.modoDibujo
        }
    },
    prepararSello(trazo) {
        if (this.ultimoTrazo) {
            if (this.ultimoTrazo.grosor === trazo.grosor && trazo.sello === this.ultimoTrazo.sello) {
                this.lienzosSello[0].limpiar();
            } else {
                this.lienzosSello = [lienzos.obtener({ muchaLectura: true, alto: trazo.grosor, largo: trazo.grosor, tipo: 'temporal' })]
            }
        } else {
            this.lienzosSello = [lienzos.obtener({ muchaLectura: true, alto: trazo.grosor, largo: trazo.grosor, tipo: 'temporal' })]
        }
        this.obtenerHerramienta(trazo.sello).usar({
            x: this.lienzosSello[0].largo / 2,
            y: this.lienzosSello[0].alto / 2,
            grosor: trazo.grosor,
            rgb: trazo.rgba,
            a: 1,
            lienzo: this.lienzosSello[0]
        })
        this.ultimoTrazo = trazo.clonar(false);
    },
    trazoComplejo(trazo) {
        return this.obtenerHerramienta(trazo.herramienta).trazoComplejo(trazo);
    },
    cargarCategorias(categorias) { // orden ordenado por dios
        const agregarCategoria = ({ nombreCategoria, categoriaPadre }) => {
            this.listaCategorias[nombreCategoria] = (this.agregarCategoria(new categoria(nombreCategoria, this.obtenerCategoria(categoriaPadre))))
        };
        for (const categoria of categorias) {
            agregarCategoria(categoria);
        }
    },
    cargarHerramientas(herramientas) { // orden irrelevante  ,herramientas = [{clase , parametros}]
        for (const herramienta of herramientas) {
            this.listaHerramientas.push(this.agregarHerramienta(this.generadorHerramientas[herramienta.clase](herramienta.parametros)))
        }
    },
    agregarHerramienta(herramienta) {
        herramienta.categoria.herramientas.push(herramienta);
        return herramienta
    },
    agregarCategoria(categoria) {
        categoria.categoria.subCategorias.push(categoria);
        return categoria
    },
    obtenerHerramienta(nombre) {
        for (const herramienta of this.listaHerramientas) {
            if (herramienta.nombre === nombre) {
                return herramienta
            }
        }
    },
    obtenerCategoria(nombre) {
        if (!this.listaCategorias[nombre]) return this.categorias
        return this.listaCategorias[nombre];
    },
    acomLienzInterm({ alto, largo }) {
        const nombreLienzo = Object.keys(this.lienzosIntermediarios)
        for (const actual of nombreLienzo) {
            lienzos.acomodar({ lienzo: this.lienzosIntermediarios[actual], alto, largo })
        }
    },
    obtenerGeneradorComparadorColor(trazo) {
        switch (trazo.modeloColorComparador) {
            case 'hsv':
                return new compararPixelHsv({
                    nivelReflejoAlpha: trazo.reflejarCanal.alpha,
                    toleranciaA: trazo.toleranciaCanal.alpha,

                    toleranciaH: trazo.toleranciaCanal.hsv.h,
                    toleranciaS: trazo.toleranciaCanal.hsv.s,
                    toleranciaV: trazo.toleranciaCanal.hsv.v,

                    nivelReflejoH: trazo.reflejarCanal.hsv.h,
                    nivelReflejoS: trazo.reflejarCanal.hsv.s,
                    nivelReflejoV: trazo.reflejarCanal.hsv.v,
                })
                break;
            case 'rgb':
                return new comparadorPixelRGBA({
                    nivelReflejoAlpha: trazo.reflejarCanal.alpha,
                    toleranciaA: trazo.toleranciaCanal.alpha,

                    toleranciaR: trazo.toleranciaCanal.rgb.r,
                    toleranciaG: trazo.toleranciaCanal.rgb.g,
                    toleranciaB: trazo.toleranciaCanal.rgb.b,

                    nivelReflejoR: trazo.reflejarCanal.rgb.r,
                    nivelReflejoG: trazo.reflejarCanal.rgb.g,
                    nivelReflejoB: trazo.reflejarCanal.rgb.b,

                })
                break;
        }
    }
}
const utiles = {
    datosCuadrilatero(trayecto) {
        let x = 0;
        let y = 0;
        let esquina = [{ x, y }, { x, y }, { x, y }, { x, y }]
        const priCord = trayecto[0];
        const ultCord = trayecto[trayecto.length - 1];
        if (priCord.x >= ultCord.x) {
            esquina[0].x = priCord.x
            esquina[1].x = ultCord.x
            esquina[2].x = ultCord.x
            esquina[3].x = priCord.x
        } else {
            esquina[0].x = ultCord.x
            esquina[1].x = priCord.x
            esquina[2].x = priCord.x
            esquina[3].x = ultCord.x
        }
        if (priCord.y >= ultCord.y) {
            esquina[0].y = ultCord.y
            esquina[1].y = ultCord.y
            esquina[2].y = priCord.y
            esquina[3].y = priCord.y
        } else {
            esquina[0].y = priCord.y
            esquina[1].y = priCord.y
            esquina[2].y = ultCord.y
            esquina[3].y = ultCord.y
        }
        return esquina;
    },
    borrarRecorridoIntermedio(conf) {
        let modificado = conf;
        modificado.contexto.recorrido = [conf.contexto.recorrido[0], conf.contexto.recorrido[conf.contexto.recorrido.length - 1]]
        return modificado;
    },
    eliminarTrayectoInutil(trazo) {
        let trayectoOptimizado = trazo;
        let trayecto = trazo.contexto.recorrido;
        // limpieza de puntos repetidos primero
        for (let i = trayecto.length - 1; i > 0; i--) {
            if (trayecto[i].x === trayecto[i - 1].x &&
                trayecto[i].y === trayecto[i - 1].y) {
                trayecto.splice(i, 1)
            }
        }

        trayectoOptimizado.contexto.recorrido = recorrido;
        return trayectoOptimizado;
    },
    medidaPixelesCanvas(canvas) {
        const canvasInfo = canvas.getBoundingClientRect();
        const medidasCanvas = { real: { w: canvas.width, h: canvas.height }, css: { w: canvasInfo.width, h: canvasInfo.height } }


        return { ancho: (canvasInfo.width / canvas.width), alto: (canvasInfo.height / canvas.height) };
    },
    adaptarCordCanvas(cordX, cordY, canvas) {
        const tamanio = this.medidaPixelesCanvas(canvas);
        const ubicacionClick = this.obtUbicClickElem(cordX, cordY, canvas);
        //return { x: ((ubicacionClick.x / tamanio.ancho) | 0) + 0.5, y: ((ubicacionClick.y / tamanio.alto) | 0) + 0.5 };
        //return { x: ((ubicacionClick.x / tamanio.ancho) ) , y: ((ubicacionClick.y / tamanio.alto))  };
        return { x: (Math.floor(ubicacionClick.x / tamanio.ancho)), y: (Math.floor(ubicacionClick.y / tamanio.alto)) };
    },
    obtUbicClickElem(cordX, cordY, elemento) {
        const infoObjeto = { x: elemento.getBoundingClientRect().x, y: elemento.getBoundingClientRect().y };
        return { x: cordX - infoObjeto.x, y: cordY - infoObjeto.y };
    },
    colorHexaRgba(hex) {
        const h = hex.replace('#', '');
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        const a = parseInt(h.substring(6, 8), 16)

        const rgba = (a !== undefined && !Number.isNaN(a)) ? { r, g, b, a } : { r, g, b }
        return rgba
    },
    colorRgbaHexa({ r, g, b, a }) {
        // Asegura que los valores estén en el rango 0-255 y sean enteros
        const toHex = (n) => {
            const clamped = Math.max(0, Math.min(255, Math.round(n)));
            return clamped.toString(16).padStart(2, '0');
        };
        let hex = (a !== undefined) ? `${toHex(r)}${toHex(g)}${toHex(b)}${toHex(a)}` : `${toHex(r)}${toHex(g)}${toHex(b)}`

        return hex;
    },
    colorRgbHvs({ r, g, b, }) {
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const v = max / 255;
        const s = max === 0 ? 0 : (max - min) / max;
        const delta = max - min;
        let h = 0;
        if (delta !== 0) {
            if (max === r) {
                h = 60 * ((g - b) / delta);
            } else if (max === g) {
                h = 120 + 60 * ((b - r) / delta);
            } else {
                h = 240 + 60 * ((r - g) / delta);
            }
            if (h < 0) {
                h += 360;
            }
        }
        return {
            h,
            s,
            v
        }
    },
    colorHsvRgb({ h, s, v }) {
        // Normalizar S y V por si vienen en escala 0-100
        const sat = s > 1 ? s / 100 : s;
        const val = v > 1 ? v / 100 : v;

        const c = val * sat;
        const normH = ((h % 360) + 360) % 360;
        const x = c * (1 - Math.abs(((normH / 60) % 2) - 1));
        const m = val - c;

        let rPrime = 0;
        let gPrime = 0;
        let bPrime = 0;

        if (normH < 60) {
            rPrime = c;
            gPrime = x;
            bPrime = 0;
        } else if (normH < 120) {
            rPrime = x;
            gPrime = c;
            bPrime = 0;
        } else if (normH < 180) {
            rPrime = 0;
            gPrime = c;
            bPrime = x;
        } else if (normH < 240) {
            rPrime = 0;
            gPrime = x;
            bPrime = c;
        } else if (normH < 300) {
            rPrime = x;
            gPrime = 0;
            bPrime = c;
        } else {
            rPrime = c;
            gPrime = 0;
            bPrime = x;
        }

        return {
            r: Math.round((rPrime + m) * 255),
            g: Math.round((gPrime + m) * 255),
            b: Math.round((bPrime + m) * 255)
        };
    },
    colorRgbaUint32({ r, g, b, a }) { // alpha 0 255
        return (((a & 0xFF) << 24) |
            ((b & 0xFF) << 16) |
            ((g & 0xFF) << 8) |
            (r & 0xFF)) >>> 0;
    }
}
const configuracion = {
    configurarEsteticaCanvas(canvas) { // se lo pedi a gemini
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        // 2. ¡MUY IMPORTANTE! Para navegadores viejos o Firefox/Safari, 
        // a veces hay que usar los prefijos viejos para asegurarse de que se apague:
        ctx.mozImageSmoothingEnabled = false;
        ctx.webkitImageSmoothingEnabled = false;
        ctx.msImageSmoothingEnabled = false;
        //canvas.style.imageRendering = 'pixelated';
        //canvas.style.imageRendering = 'crisp-edges'; // me lo tiro gemini , para el navegador de mierda pq lo difumina
    },
    agregarCapaBase() {
        const lienzo = mesaTrabajo;
        lienzo.capas = new grupoCapas({
            capaPadre: undefined,
            idCapa: 0,
            lienzo: lienzos.obtener({
                largo: lienzo.confCapas.largoLienzo,
                alto: lienzo.confCapas.altoLienzo
            })
        });
        lienzo.grupoCapasActiva = lienzo.capas;
        lienzo.agregarCapa(0)
    },

    configuracionesBase(canvas) {
        this.agregarCapaBase()
        this.configurarEsteticaCanvas(canvas)
    }
}
const absoluteArt = {
    mesaTrabajo,
    lienzo: lienzos,
    utiles,
    pintor,
    configuracion
}
