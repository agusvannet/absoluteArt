class selectorColor {
    constructor({
        carpeta,
        rgb = false,
        hsv = false,
        alpha = false,
        ruedaTono = false,
        trianguloSV = false,
        hexaDecimal = false,
        ubicacionCrear = 'afterbbeforeendegin' // afterbegin beforeend  
    }) {
        this.carpeta = carpeta;
        this.rgb = rgb;
        this.hsv = hsv;
        this.alpha = alpha;
        this.ruedaTono = ruedaTono;
        this.trianguloSV = trianguloSV;
        this.hexaDecimal = hexaDecimal;
        this.ubicacionCrear = ubicacionCrear;
    }

    agregarSelector() {
        const crearInputRange = ({ ubicacion, canal, min = 0, max = 255, step = 1 }) => {
            ubicacion.insertAdjacentHtml('beforeend', `
            <div class="contenedorInputColor canal-${canal}">
                <p class="valorRange">
                </p>
                <div class="inputs">
                    <button type="button" class="botonResta">
                        -
                    </button>
                    <div class="rangeCaja inputRange">
                        <input type="range" class="range" min="${min}" max="${max}" step="${step}">
                    </div>
                    <button type="button" class="botonSuma">
                        +
                    </button>
                </div>
            </div>
            `);
        }

        const carpetaSelector = document.createElement('div')
        carpetaSelector.classList.add('carpetaSelectorColor')
        if (this.ruedaTono || this.trianguloSV || this.hexaDecimal) {
            carpetaSelector.insertAdjacentElement(ubicacionCrear,)
        }


        this.carpeta.insertAdjacentElement
    }
}