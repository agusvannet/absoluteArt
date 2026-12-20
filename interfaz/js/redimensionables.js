class redimensionable {
    constructor({
        nombre,
        carpeta,
        controlesVisibles = true,
        controlesHabilitados = ['u', 'ur', 'r', 'rd', 'd', 'dl', 'l', 'lu'], // forma identico al de un cubo de rubik pero en minuscula (par de años utiles) ['u','ur','r','rd','d','dl','l','lu'],
        rebotar = false,
        diagonalesSimetricas = true,
        anclajeVertical = false,
        anclajeHorizontal = false,
        calculoDiferenciaTamanioVertical = (y) => { return y },
        calculoDiferenciaTamanioHorizontal = (x) => { return x },
    }) {
        this.nombre = nombre;
        this.carpeta = carpeta;
        this.controlesVisibles = controlesVisibles;
        this.controlesHabilitados = controlesHabilitados;
        this.rebotar = { x: false, y: false };
        this.diagonalesSimetricas = diagonalesSimetricas;
        this.anclajeVertical = anclajeVertical;
        this.anclajeHorizontal = anclajeHorizontal;
        this.calculoDiferenciaTamanioVertical = calculoDiferenciaTamanioVertical;
        this.calculoDiferenciaTamanioHorizontal = calculoDiferenciaTamanioHorizontal;
        this.agregarControles()
    }
    rebotando = { x: false, y: false }
    tamanioOriginal = { largo: undefined, alto: undefined }
    tamanioMinimo = { largo: undefined, alto: undefined }
    trasladoOriginal = { x: undefined, y: undefined }
    ubicacionHandle = {
        u: undefined,
        r: undefined,
        d: undefined,
        l: undefined
    }
    agregarControles() {
        const diagonalesSimetricas = this.diagonalesSimetricas ? 'simetrico' : ''
        const agregarDiagonal = (clase, identificable) => { // identificable y clase son los u r etc, pero uno separado y otro sin separar 'u r' 'ur'
            this.carpeta.insertAdjacentHTML('beforeend', `
            <div class="contenedorRedimencion diagonal ${diagonalesSimetricas} ${identificable} ${clase}">
                <div class="agarreRedimencion vertical diagonal" tabindex="0" onpointerdown="redimensionables.${this.nombre}.activarRedimension('${identificable}', event )">
                    <div class="barrita horizontal"></div>
                </div>
                
                <div class="agarreRedimencion horizontal diagonal" tabindex="0" onpointerdown="redimensionables.${this.nombre}.activarRedimension('${identificable}', event)">
                    <div class="barrita vertical"></div>
                </div>
            </div>
                `);
            return this.carpeta.querySelector('.contenedorRedimencion.' + identificable)
        }
        const agregarComun = (clase) => {
            this.carpeta.insertAdjacentHTML('beforeend', `
            <div class="agarreRedimencion   ${clase}" tabindex="0"

                onpointerdown="
                    redimensionables.${this.nombre}.activarRedimension('${clase}', event)
                    ">
                <div class="barrita"></div>
            </div>
                `)
            return this.carpeta.querySelector('.agarreRedimencion.' + clase)
        }

        for (const actual of this.controlesHabilitados) {
            let elementoGenerado = undefined
            if (actual.length === 1) {
                elementoGenerado = agregarComun(actual)
                const barrita = elementoGenerado.querySelector('.barrita')
                if (actual === 'r' || actual === 'l') {
                    elementoGenerado.classList.add('horizontal')
                    barrita.classList.add('vertical')
                } else if (actual === 'd' || actual === 'u') {
                    elementoGenerado.classList.add('vertical')
                    barrita.classList.add('horizontal')
                }
            } else {
                elementoGenerado = agregarDiagonal((actual.charAt(0) + ' ' + actual.charAt(1)), actual)
            }
            if (!this.controlesVisibles)
                elementoGenerado.classList.add('invisible')
        }
    }
    obtenerDatosActuales(handleClickeado, e) {
        this.tamanioOriginal.largo = this.carpeta.offsetWidth
        this.tamanioOriginal.alto = this.carpeta.offsetHeight


        if (handleClickeado.includes('r')) {
            this.ubicacionHandle.r = e.x
            this.ubicacionHandle.l = e.x - this.tamanioOriginal.largo
        } else if (handleClickeado.includes('l')) {
            this.ubicacionHandle.r = e.x + this.tamanioOriginal.largo
            this.ubicacionHandle.l = e.x
        }

        if (handleClickeado.includes('u')) {
            this.ubicacionHandle.u = e.y
            this.ubicacionHandle.d = e.y + this.tamanioOriginal.alto
        } else if (handleClickeado.includes('d')) {
            this.ubicacionHandle.u = e.y - this.tamanioOriginal.alto
            this.ubicacionHandle.d = e.y
        }


        const estilos = getComputedStyle(this.carpeta)
        const datosTranslateCrudos = (estilos.translate).split(' ');
        const obtenerCordenada = (text) => {
            return Number(text.slice(0, -2))
        }

        this.tamanioMinimo.largo = obtenerCordenada(estilos.minWidth)
        this.tamanioMinimo.alto = obtenerCordenada(estilos.minHeight)

        this.trasladoOriginal.x = datosTranslateCrudos[0] !== 'none' ? obtenerCordenada(datosTranslateCrudos[0]) : 0
        this.trasladoOriginal.y = datosTranslateCrudos[1] ? obtenerCordenada(datosTranslateCrudos[1]) : 0

    }
    activarRedimension(handleClickeado, e) {
        console.log(handleClickeado)
        this.obtenerDatosActuales(handleClickeado, e)


        this.carpeta.classList.add('redimensionando')
        if (handleClickeado === 'u' || handleClickeado === 'd') {
            document.body.style.cursor = 'ns-resize';
        } else if (handleClickeado === 'r' || handleClickeado === 'l') {
            document.body.style.cursor = 'ew-resize';
        } else if (handleClickeado === 'ur' || handleClickeado === 'dl') {
            document.body.style.cursor = 'nesw-resize';
        } else if (handleClickeado === 'lu' || handleClickeado === 'rd') {
            document.body.style.cursor = 'nwse-resize';
        }


        menu.funcionPointermove = (e) => {
            let trasladoX = undefined
            let trasladoY = undefined
            let nuevoTamanioX = undefined
            let nuevoTamanioY = undefined

            if (handleClickeado.includes('r') || handleClickeado.includes('l')) {
                const cambioHorizontal = this.redimensionHorizontal(e, handleClickeado)
                trasladoX = cambioHorizontal.traslado
                nuevoTamanioX = cambioHorizontal.tamanio
            }

            if (handleClickeado.includes('d') || handleClickeado.includes('u')) {
                const cambioVertical = this.redimensionVertical(e, handleClickeado)
                trasladoY = cambioVertical.traslado
                nuevoTamanioY = cambioVertical.tamanio
            }

            trasladoX = trasladoX === undefined ? this.trasladoOriginal.x : trasladoX
            trasladoY = trasladoY === undefined ? this.trasladoOriginal.y : trasladoY
            nuevoTamanioX = nuevoTamanioX === undefined ? this.tamanioOriginal.largo : nuevoTamanioX
            nuevoTamanioY = nuevoTamanioY === undefined ? this.tamanioOriginal.alto : nuevoTamanioY
            console.log(trasladoX, ' ', trasladoY)
            console.log(nuevoTamanioX, ' ', nuevoTamanioX)

            this.carpeta.style.setProperty('--alto', nuevoTamanioY + 'px');
            this.carpeta.style.setProperty('--largo', nuevoTamanioX + 'px');
            this.carpeta.style.translate = `${trasladoX}px ${trasladoY}px`;

        }
        const cancelacion = () => {
            this.rebotando.x = false
            this.rebotando.y = false
            this.carpeta.classList.remove('redimensionando')
            document.body.style.cursor = 'auto';
        }
        menu.funcionPointerup = cancelacion
        menu.funcionPointerleave = cancelacion
        menu.cancelarTrackeoEnPointerleave = true
    }
    redimensionHorizontal(e, handleClickeado) {
        let traslado = this.trasladoOriginal.x
        let tamanio = this.tamanioOriginal.largo

        if (this.rebotando.x)
            handleClickeado = handleClickeado === 'r' ? 'l' : 'r'

        let diferenciaHorizontal = e.x - this.ubicacionHandle[handleClickeado.includes('l') ? 'l' : 'r']

        if (diferenciaHorizontal) {
            if (handleClickeado.includes('l'))
                diferenciaHorizontal *= -1

            const nuevoLargo = this.tamanioOriginal.largo + this.calculoDiferenciaTamanioHorizontal(diferenciaHorizontal)

            if (nuevoLargo >= this.tamanioMinimo.largo) {
                tamanio = nuevoLargo
                if (handleClickeado.includes('l')) {
                    if (!this.anclajeHorizontal) {
                        traslado = (this.trasladoOriginal.x + diferenciaHorizontal * -1)
                    }
                }
            } else {
                if (nuevoLargo <= 0) {
                    this.rebotando.x = this.rebotando.x === true ? false : true;
                    this.obtenerDatosActuales(handleClickeado.includes('r') ? 'l' : 'r', e)
                    return this.redimensionHorizontal(e, handleClickeado)
                } else {
                    //tamanio = this.tamanioMinimo.largo
                    //if (handleClickeado.includes('l')) {
                    //    if (!this.anclajeHorizontal) {
                    //        traslado = (this.trasladoOriginal.x + this.tamanioMinimo.largo - this.tamanioOriginal.largo)
                    //    }
                    //}
                }
            }
        }
        return {
            traslado,
            tamanio
        }
    }

    redimensionVertical(e, handleClickeado) {
        let traslado = this.trasladoOriginal.y
        let tamanio = this.tamanioOriginal.alto
        if (this.rebotando.y)
            handleClickeado = handleClickeado.includes('d') ? 'u' : 'd'

        let diferenciaVertical = e.y - this.ubicacionHandle[handleClickeado.includes('u') ? 'u' : 'd']

        if (handleClickeado.includes('u'))
            diferenciaVertical *= -1

        const nuevoAlto = this.tamanioOriginal.alto + this.calculoDiferenciaTamanioVertical(diferenciaVertical)

        if (nuevoAlto >= this.tamanioMinimo.alto) {
            tamanio = nuevoAlto
            if (handleClickeado.includes('u')) {
                if (!this.anclajeVertical) {
                    traslado = (this.trasladoOriginal.y + diferenciaVertical * -1)
                }
            }
        } else {
            if (nuevoAlto < 0) {
                this.rebotando.y = this.rebotando.y === true ? false : true;
                this.obtenerDatosActuales(handleClickeado.includes('d') ? 'u' : 'd', e)
                return this.redimensionVertical(e, handleClickeado)
            } else {
                tamanio = this.tamanioMinimo.alto
            }
        }
        return {
            traslado,
            tamanio
        }
    }


}

const redimensionables = {
    gestorCapas: new redimensionable({
        nombre: 'gestorCapas',
        carpeta: document.getElementById('gestionCapas').querySelector('.contenido'),
        controlesHabilitados: ['l'],
        anclajeVertical: true,
        anclajeHorizontal: true,
        calculoDiferenciaTamanioVertical: (y) => { return y * 2 }
    }),
    redimensionableEjemplo: new redimensionable({
        nombre: 'redimensionableEjemplo',
        carpeta: document.querySelector('.redimensionableEjemplo'),
        controlesHabilitados: ['u', 'ur', 'r', 'rd', 'd', 'dl', 'l', 'lu'],

    })
}