class redimensionable {
    constructor({
        nombre,
        carpeta,
        controlesVisibles = true,
        controlesHabilitados, // forma identico al de un cubo de rubik pero en minuscula (par de años utiles) ['u','ur','r','rd','d','dl','l','lu'],
        espejar = false,
        diagonalesSimetricas = true,
        calculoDiferenciaTamanioVertical = (y) => { return y },
        calculoDiferenciaTamanioHorizontal = (x) => { return x },
    }) {
        this.nombre = nombre;
        this.carpeta = carpeta;
        this.controlesVisibles = controlesVisibles;
        this.controlesHabilitados = controlesHabilitados;
        this.espejar = espejar;
        this.diagonalesSimetricas = diagonalesSimetricas;
        this.calculoDiferenciaTamanioVertical = calculoDiferenciaTamanioVertical;
        this.calculoDiferenciaTamanioHorizontal = calculoDiferenciaTamanioHorizontal;
        this.agregarControles()
    }
    elementoClickeado = undefined
    tamanioOriginal = { largo: undefined, alto: undefined }
    ubicacionOriginal = { x: undefined, y: undefined }
    ubicacionClick = { x: undefined, y: undefined }
    agregarControles() {
        const diagonalesSimetricas = this.diagonalesSimetricas ? 'simetrico' : ''
        const agregarDiagonal = (clase, identificable) => { // identificable y clase son los u r etc, pero uno separado y otro sin separar 'u r' 'ur'
            this.carpeta.insertAdjacentHTML('beforeend', `
            <div class="contenedorRedimencion diagonal ${diagonalesSimetricas} ${identificable} ${clase}">
            
                <div class="agarreRedimencion vertical " tabindex="0" onpointerdown="redimensionables.${this.nombre}.activarRedimension('${identificable}', event )">
                    <div class="barrita horizontal"></div>
                </div>
                
                <div class="agarreRedimencion horizontal" tabindex="0" onpointerdown="redimensionables.${this.nombre}.activarRedimension('${identificable}', event)">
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
        }
    }
    activarRedimension(handleClickeado, e) {
        console.log(handleClickeado, e)
        this.tamanioOriginal.largo = this.carpeta.offsetWidth
        this.tamanioOriginal.alto = this.carpeta.offsetHeight


        this.ubicacionClick.x = e.x
        this.ubicacionClick.y = e.y

        const estilo = getComputedStyle(this.carpeta);
        const matriz = new DOMMatrix(estilo.transform);

        this.ubicacionOriginal.x = matriz.m41
        this.ubicacionOriginal.y = matriz.m42

        menu.funcionPointermove = (e) => {
            let diferenciaVertical = e.y - redimensionables[this.nombre].ubicacionClick.y
            let diferenciaHorizontal = e.x - redimensionables[this.nombre].ubicacionClick.x
            if (handleClickeado.length === 1) {

                if (handleClickeado === 'r' || handleClickeado === 'l') {

                    if (handleClickeado === 'l')
                        diferenciaHorizontal *= -1
                    this.carpeta.style.width = this.tamanioOriginal.largo + this.calculoDiferenciaTamanioVertical(diferenciaHorizontal) + 'px'
                    this.carpeta.style.translate = `${this.ubicacionOriginal.x + diferenciaHorizontal}px ${this.ubicacionOriginal.y}px`;

                } else if (handleClickeado === 'd' || handleClickeado === 'u') {

                    if (handleClickeado === 'u')
                        diferenciaVertical *= -1
                    this.carpeta.style.height = this.tamanioOriginal.alto + this.calculoDiferenciaTamanioVertical(diferenciaVertical) + 'px'
                    this.carpeta.style.translate = `${this.ubicacionOriginal.x}px ${this.ubicacionOriginal.y + diferenciaVertical}px`;

                }

            } else {

                console.log('diagonal ', diferenciaHorizontal, ' ', diferenciaVertical)
            }
        }
    }
}

const redimensionables = {
    gestorCapas: new redimensionable({
        nombre: 'gestorCapas',
        carpeta: document.getElementById('gestionCapas').querySelector('.contenido'),
        controlesHabilitados: ['u', 'ur', 'r', 'rd', 'd', 'dl', 'l', 'lu'],
        calculoDiferenciaTamanioVertical: (y) => { return y * 2 }
    })
}