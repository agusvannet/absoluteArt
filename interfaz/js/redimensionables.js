class redimensionable {
    constructor({
        nombre,
        carpeta,
        controlesVisibles = true,
        controlesHabilitados = ['u', 'ur', 'r', 'rd', 'd', 'dl', 'l', 'lu'], // forma identico al de un cubo de rubik pero en minuscula (par de años utiles) ['u','ur','r','rd','d','dl','l','lu'],
        rebotar = { x: false, y: false },
        reboteCentrado = { x: false, y: false },
        anclaje = { x: false, y: false },
        diagonalesSimetricas = true,
        calculoDiferenciaTamanioVertical = (y) => { return y },
        calculoDiferenciaTamanioHorizontal = (x) => { return x },
    }) {
        this.nombre = nombre;
        this.carpeta = carpeta;
        this.controlesVisibles = controlesVisibles;
        this.controlesHabilitados = controlesHabilitados;
        this.diagonalesSimetricas = diagonalesSimetricas;
        this.rebotar = { x: rebotar.x ? true : false, y: rebotar.y ? true : false };
        this.reboteCentrado = { x: reboteCentrado.x ? true : false, y: reboteCentrado.y ? true : false };
        this.anclaje = { x: anclaje.x ? true : false, y: anclaje.y ? true : false };;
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
    obtenerDatosActuales(handleClickeado, e, desfaze) {
        console.log(desfaze)
        const estilos = getComputedStyle(this.carpeta)
        const datosTranslateCrudos = (estilos.translate).split(' ');
        const obtenerCordenada = (text) => {
            return Number(text.slice(0, -2))
        }

        if (handleClickeado.includes('u') || handleClickeado.includes('d')) {
            this.tamanioOriginal.alto = this.carpeta.offsetHeight
            if (handleClickeado.includes('u')) {
                this.ubicacionHandle.u = e.y
                this.ubicacionHandle.d = e.y + this.tamanioOriginal.alto
            } else if (handleClickeado.includes('d')) {
                this.ubicacionHandle.u = e.y - this.tamanioOriginal.alto
                this.ubicacionHandle.d = e.y
            }
            this.tamanioMinimo.alto = obtenerCordenada(estilos.minHeight)
            this.trasladoOriginal.y = datosTranslateCrudos[1] ? obtenerCordenada(datosTranslateCrudos[1]) : 0

        }
        if (handleClickeado.includes('r') || handleClickeado.includes('l')) {
            this.tamanioOriginal.largo = this.carpeta.offsetWidth
            if (handleClickeado.includes('r')) {
                this.ubicacionHandle.r = e.x
                this.ubicacionHandle.l = e.x - this.tamanioOriginal.largo
            } else if (handleClickeado.includes('l')) {
                this.ubicacionHandle.r = e.x + this.tamanioOriginal.largo
                this.ubicacionHandle.l = e.x
            }
            this.tamanioMinimo.largo = obtenerCordenada(estilos.minWidth)
            this.trasladoOriginal.x = datosTranslateCrudos[0] !== 'none' ? obtenerCordenada(datosTranslateCrudos[0]) : 0
        }
    }
    activarRedimension(handleClickeado, e) {
        console.log(handleClickeado)
        if (handleClickeado.includes('r') || handleClickeado.includes('l')) {
            this.obtenerDatosActuales('u', e)
            this.obtenerDatosActuales(handleClickeado, e)
        } else {
            this.obtenerDatosActuales('r', e)
            this.obtenerDatosActuales(handleClickeado, e)
        }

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
                const cambioHorizontal = this.redimensionHorizontal(handleClickeado, e)
                trasladoX = cambioHorizontal.traslado
                nuevoTamanioX = cambioHorizontal.tamanio
            }

            if (handleClickeado.includes('d') || handleClickeado.includes('u')) {
                const cambioVertical = this.redimensionVertical(handleClickeado, e)
                trasladoY = cambioVertical.traslado
                nuevoTamanioY = cambioVertical.tamanio
            }

            trasladoX = trasladoX === undefined ? this.trasladoOriginal.x : trasladoX
            trasladoY = trasladoY === undefined ? this.trasladoOriginal.y : trasladoY
            nuevoTamanioX = nuevoTamanioX === undefined ? this.tamanioOriginal.largo : nuevoTamanioX
            nuevoTamanioY = nuevoTamanioY === undefined ? this.tamanioOriginal.alto : nuevoTamanioY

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
    redimensionHorizontal(handleClickeado, e) {
        //#region previo if
        let traslado = this.trasladoOriginal.x
        let tamanio = this.tamanioOriginal.largo

        const handleUsar = this.rebotando.x ?
            handleClickeado.includes('r') ?
                'l' :
                'r'
            : handleClickeado

        let diferenciaHorizontal = e.x - this.ubicacionHandle[handleUsar.includes('l') ? 'l' : 'r']
        if (handleUsar.includes('l'))
            diferenciaHorizontal *= -1

        let nuevoLargo = this.tamanioOriginal.largo + this.calculoDiferenciaTamanioHorizontal(diferenciaHorizontal)
        //#endregion
        if (nuevoLargo > 0) {
            if (handleUsar.includes('l')) {
                if (!this.anclaje.x) {
                    if (this.tamanioMinimo.largo > nuevoLargo)
                        traslado = this.trasladoOriginal.x + this.tamanioOriginal.largo - this.tamanioMinimo.largo
                    else
                        traslado = (this.trasladoOriginal.x + diferenciaHorizontal * -1)
                }
            }
            tamanio = Math.max(this.tamanioMinimo.largo, nuevoLargo)
        } else {
            if (this.rebotar.x) {
                this.rebotando.x = this.rebotando.x === true ? false : true;
                const handleOpuesto = handleUsar.includes('r') ? 'l' : 'r'
                if (!this.reboteCentrado.x)
                    this.saltoHorizontal(handleOpuesto)
                this.obtenerDatosActuales(handleOpuesto, e)
                return this.redimensionHorizontal(handleClickeado, e)
            } else {
                if (!this.anclaje.x && handleUsar.includes('l')) {
                    traslado = this.trasladoOriginal.x + this.tamanioOriginal.largo - this.tamanioMinimo.largo
                }
                tamanio = this.tamanioMinimo.largo
            }
        }
        return {
            traslado,
            tamanio
        }
    }
    redimensionVertical(handleClickeado, e) {
        //#region previo if
        let traslado = this.trasladoOriginal.y
        let tamanio = this.tamanioOriginal.alto

        const handleUsar = this.rebotando.y ?
            handleClickeado.includes('d') ?
                'u' :
                'd'
            : handleClickeado

        let diferenciaVertical = e.y - this.ubicacionHandle[handleUsar.includes('u') ? 'u' : 'd']
        if (handleUsar.includes('u'))
            diferenciaVertical *= -1

        const nuevoAlto = this.tamanioOriginal.alto + this.calculoDiferenciaTamanioVertical(diferenciaVertical)
        //#endregion
        if (nuevoAlto > 0) {
            if (handleUsar.includes('u')) {
                if (!this.anclaje.y) {
                    if (this.tamanioMinimo.alto > nuevoAlto)
                        traslado = (this.trasladoOriginal.y + this.tamanioOriginal.alto) - this.tamanioMinimo.alto
                    else
                        traslado = (this.trasladoOriginal.y + diferenciaVertical * -1)
                }
            }
            tamanio = Math.max(this.tamanioMinimo.alto, nuevoAlto)
        } else {
            if (this.rebotar.y) {
                this.rebotando.y = this.rebotando.y === true ? false : true;
                const handleOpuesto = handleUsar.includes('d') ? 'u' : 'd'

                if (!this.reboteCentrado.y) {
                    this.saltoVertical(handleOpuesto)
                    this.obtenerDatosActuales(handleOpuesto, e, this.tamanioMinimo.alto)
                } else {
                    this.obtenerDatosActuales(handleOpuesto, e)
                }

                return this.redimensionVertical(handleClickeado, e)
            } else {
                if (!this.anclaje.y && handleUsar.includes('u')) {
                    traslado = this.trasladoOriginal.y + this.tamanioOriginal.alto - this.tamanioMinimo.alto
                }
                tamanio = this.tamanioMinimo.alto
            }
        }
        return {
            traslado,
            tamanio
        }
    }

    saltoHorizontal(direccion) {
        let tamanioSalto = this.tamanioMinimo.largo
        if (direccion === 'l')
            tamanioSalto *= -1
        tamanioSalto += this.trasladoOriginal.x

        this.carpeta.style.translate = `${tamanioSalto}px ${this.trasladoOriginal.y}px`;
    }
    saltoVertical(direccion) {
        let tamanioSalto = this.tamanioMinimo.alto
        if (direccion === 'u')
            tamanioSalto *= -1
        tamanioSalto += this.trasladoOriginal.y

        this.carpeta.style.translate = `${this.trasladoOriginal.x}px ${tamanioSalto}px`;
    }


}

const redimensionables = {
    gestorCapas: new redimensionable({
        nombre: 'gestorCapas',
        carpeta: document.getElementById('gestionCapas').querySelector('.contenido'),
        controlesHabilitados: ['l'],
        anclaje: { x: true, y: true },
        calculoDiferenciaTamanioVertical: (y) => { return y * 2 }
    }),
    redimensionableEjemplo: new redimensionable({
        nombre: 'redimensionableEjemplo',
        carpeta: document.querySelector('.redimensionableEjemplo'),
        controlesHabilitados: ['u', 'ur', 'r', 'rd', 'd', 'dl', 'l', 'lu'],
        rebotar: { x: true, y: true },
        //reboteCentrado: { x: true, y: true },

    })
}