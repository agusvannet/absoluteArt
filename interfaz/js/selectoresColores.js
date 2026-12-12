
class carpetaInput {
    constructor({ carpeta, input, valorActual }) {
        this.carpeta = carpeta;
        this.input = input;
        this.valorActual = valorActual;
    }

    actualizarEstado(valor) {
        seterValue(this.input, valor)
        this.valorActual.innerHTML = this.input.value
    }
}

class selectorColor {
    constructor({
        carpeta,
        nombre,
        rgb = true,
        hsv = true,
        alpha = true,
        ruedaTono = true,
        cuadradoSV = true,
        hexaDecimal = true,
        ubicacionCrear = 'afterbegin', // afterbegin beforeend  
        rgbaOriginal = { r: 255, g: 162, b: 0, a: 1 },
        accionCambio = (r, g, b, alpha) => {
            console.log(r, g, b, alpha)
        }
    }) {
        this.carpeta = carpeta;
        this.nombre = nombre;
        this.rgb = rgb;
        this.hsv = hsv;
        this.alpha = alpha;
        this.ruedaTono = ruedaTono;
        this.cuadradoSV = cuadradoSV;
        this.hexaDecimal = hexaDecimal;
        this.ubicacionCrear = ubicacionCrear;
        this.accionCambio = accionCambio;
        this.carpetas = {
            rgb: {
                r: 0,
                g: 0,
                b: 0,
            },
            hsv: {
                h: 0,
                s: 0,
                v: 0,
            },
            alpha: 0,
        }
        this.canales = {
            rgb: {
                r: 255,
                g: 255,
                b: 0,
            },
            hsv: {
                h: 180,
                s: 0,
                v: 0,
            },
            alpha: 1
        }
        this.agregarSelector()
        this.inputHexa = document.querySelector('.selectorHexa').querySelector('input')
        this.setearColores(rgbaOriginal)
    }
    static colorHexaRgba(hex) {
        const h = hex.replace('#', '');
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        const a = parseInt(h.substring(6, 8), 16)

        const rgba = (a !== undefined && !Number.isNaN(a)) ? { r, g, b, a } : { r, g, b }
        return rgba
    }
    static colorRgbHexa({ r, g, b }) {
        // Asegura que los valores estén en el rango 0-255 y sean enteros
        const toHex = (n) => {
            const clamped = Math.max(0, Math.min(255, Math.round(n)));
            return clamped.toString(16).padStart(2, '0');
        };

        return `${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
    }
    static colorRgbHvs({ r, g, b }) {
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
    }
    static colorHsvRgb({ h, s, v }) {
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
    }

    agregarSelector() {
        const crearInputRange = ({ ubicacion, modeloColor = 'rgb', canal, min = 0, max = 255, step = 1 }) => {
            const accesoCanal =
                canal !== 'alpha' ?
                    modeloColor + '.' + canal :
                    canal

            const accesoInput = `selectoresColor.${this.nombre}.carpetas.${accesoCanal}.input`

            ubicacion.insertAdjacentHTML('beforeend', `
            <div class="contenedorInputColor ${this.nombre + modeloColor + canal}">
                <p class="valorRange" >
                    ${max}
                </p>
            <div class="inputs">
                <button type="button" data-canal="${canal}" data-modelocolor="${modeloColor}" class="botonResta" onclick="
                ${accesoInput}.value =  Number(Math.max(Number(${accesoInput}.value) - Number(${accesoInput}.step) , Number(${accesoInput}.min)))
                ${accesoInput}.oninput()
                ">
                    -
                </button>
                <div class="rangeCaja inputRange">
                    <input type="range" class="range ${canal}" min="${min}" max="${max}" step="${step}"
                        data-canal="${canal}" data-modelocolor="${modeloColor}"
                        oninput="
                            acomodarProgresoRange(this)
                            selectoresColor.${this.nombre}.actualizarValores(this.dataset.modelocolor ,this.dataset.canal, Number(this.value))
                        ">
                </div>
                <button type="button" class="botonSuma" data-canal="${canal}" data-modelocolor="${modeloColor}" onclick="

                ${accesoInput}.value =  Number(Math.min(Number(${accesoInput}.value) + Number(${accesoInput}.step) , Number(${accesoInput}.max)))
                ${accesoInput}.oninput()
                ">
                    +
                </button>
            </div>
            </div >
            `);

            const carpeta = ubicacion.querySelector('.' + this.nombre + modeloColor + canal)
            const objetoCarpeta = new carpetaInput({
                carpeta,
                input: carpeta.querySelector('input'),
                valorActual: carpeta.querySelector('.valorRange')
            })
            if (canal !== 'alpha')
                this.carpetas[modeloColor][canal] = objetoCarpeta
            else
                this.carpetas.alpha = objetoCarpeta

            switch (canal) {
                case 'r':
                    objetoCarpeta.input.style.setProperty('--colorInputRange', `rgb(235 ,0,0)`);
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(235 ,0,0)`);
                    break;
                case 'g':
                    objetoCarpeta.input.style.setProperty('--colorInputRange', `rgb(0 ,235,0)`);
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(0 ,235,0)`);
                    break;
                case 'b':
                    objetoCarpeta.input.style.setProperty('--colorInputRange', `rgb(0 ,0,235)`);
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(0 ,0,235)`);
                    break;
                case 'h':
                    objetoCarpeta.input.style.setProperty('--colorInputRange',
                        ` linear-gradient(90deg,
                            hsl(0, 100%, 50%) 0%,
                            hsl(60, 100%, 50%) 16.6%,
                            hsl(120, 100%, 50%) 33.3%,
                            hsl(180, 100%, 50%) 49.8%,
                            hsl(240, 100%, 50%) 66.4%,
                            hsl(300, 100%, 50%) 83%,
                            hsl(360, 100%, 50%) 100%) `
                    );
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(235 ,0,0)`);
                    break;
                case 's':
                    objetoCarpeta.input.style.setProperty('--colorInputRange',
                        ` linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b}) 100%) `
                    );
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b})`);
                    break;
                case 'v':
                    objetoCarpeta.input.style.setProperty('--colorInputRange',
                        ` linear-gradient(90deg, rgb(0 ,0,0) 0%, rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b}) 100%) `
                    );
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b})`);
                    break;
                case 'alpha':
                    objetoCarpeta.input.style.setProperty('--colorInputRange',
                        ` linear-gradient(90deg, transparent 0%, rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b}) 100%) `
                    );
                    objetoCarpeta.input.style.setProperty('--colorBolitaRange', `rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b})`);
                    break;
            }

            if (modeloColor === 'hsv' || canal === 'alpha') {
                objetoCarpeta.input.classList.add('colorEspecifico')
            }

            if (canal !== 'alpha')
                this.carpetas[modeloColor][canal].actualizarEstado()
            else
                this.carpetas[canal].actualizarEstado()

        }

        if (this.ruedaTono || this.cuadradoSV || this.hexaDecimal) {
            let contenedorRueda = document.createElement('div')
            contenedorRueda.classList.add('contenedorRuedaHSV')

            const interiorRuedaHsv = document.createElement('div')
            interiorRuedaHsv.classList.add('interiorRuedaHsv')
            contenedorRueda.insertAdjacentElement('beforeend', interiorRuedaHsv)

            if (this.ruedaTono) {
                contenedorRueda.insertAdjacentHTML('beforeend', `
                <button type="button" class="ruedaHSV " 
                    onpointerdown="
                        const cords = arguments[Number(0)]
                        const centroRuedaX = cords.x - cords.offsetX + this.offsetWidth / 2
                        const centroRuedaY = cords.y - cords.offsetY + this.offsetHeight / 2
                        const funcionSeleccion = (e) =>{
                                selectoresColor.${this.nombre}.obtenerHueClickeado(e.x - centroRuedaX , e.y - centroRuedaY, )
                            }
                        menu.funcionPointermove = funcionSeleccion
                        funcionSeleccion(cords)
                        menu.nombreElementoClickeado = '${this.nombre}'
                        menu.tipoElementoClickeado = 'selectoresColor'
                        menu.clickeando = true
                    "
                </button>
                `);
                const ruedaHsv = contenedorRueda.querySelector('.ruedaHSV')
                this.carpeta.insertAdjacentElement('beforeend', contenedorRueda)
                const barritaSelectorRueda = document.createElement('div')
                ruedaHsv.insertAdjacentElement('beforeend', barritaSelectorRueda)
                barritaSelectorRueda.classList.add('barritaSelectorRueda')

                const contenedorBolita = document.createElement('div')
                barritaSelectorRueda.insertAdjacentElement('beforeend', contenedorBolita)
                contenedorBolita.classList.add('contenedorBolita')

                const bolitaSelector = document.createElement('div')
                contenedorBolita.insertAdjacentElement('beforeend', bolitaSelector)
                bolitaSelector.classList.add('bolitaSelector')
            }

            if (this.cuadradoSV) {
                contenedorRueda.insertAdjacentHTML('beforeend', `
                <button type="button" class="cuadradoSV " 
                    onpointerdown="
                        const cords = arguments[Number(0)]
                        const centroRuedaX = cords.x - cords.offsetX 
                        const centroRuedaY = cords.y - cords.offsetY 
                        const largo = this.offsetWidth 
                        const alto = this.offsetHeight 
                        const funcionSeleccion = (e) =>{
                                selectoresColor.${this.nombre}.obtenerSVClickeado(e.x - centroRuedaX , e.y - centroRuedaY, largo , alto )
                            }
                        menu.funcionPointermove = funcionSeleccion
                        funcionSeleccion(cords)
                        menu.nombreElementoClickeado = '${this.nombre}'
                        menu.tipoElementoClickeado = 'selectoresColor'
                        menu.clickeando = true
                    "
                </button>
                `);

                const cuadradoSV = contenedorRueda.querySelector('.cuadradoSV')
                this.carpeta.insertAdjacentElement('beforeend', contenedorRueda)

                const bolitaSelector = document.createElement('div')
                cuadradoSV.insertAdjacentElement('beforeend', bolitaSelector)
                bolitaSelector.classList.add('bolitaSelector')
            }

            if (this.hexaDecimal) {
                contenedorRueda.insertAdjacentHTML('beforeend', `
                <div type="button" class="selectorHexa" >
                    <p>#</p>
                    <input type="text" value="FFFFFF" placeholder ="FFFFFF" maxlength="6" oninput="
                    
                    this.value = this.value.replace(/[^0-9a-f]/gi, '').toUpperCase();
                    if(this.value.length === 6)
                        this.onchange()
                    
                    "onchange="
                        if(this.value.length !== 6){
                            this.value = this.placeholder
                            this.oninput()
                        }else{
                            selectoresColor.${this.nombre}.setearColores(selectorColor.colorHexaRgba(this.value))
                        }
                    ">
                </div>
                `);
            }
        }
        const contenedorCanales = document.createElement('div')
        if (this.rgb || this.hsv || this.alpha) {
            this.carpeta.insertAdjacentElement('beforeend', contenedorCanales)
            contenedorCanales.classList.add('contenedorCanales')

            const agregarSeparador = () => {
                const separador = document.createElement('div')
                separador.classList.add('separadorCanales')
                contenedorCanales.insertAdjacentElement('beforeend', separador)
            }

            if (this.hsv) {
                const contenedorCanalesHSV = document.createElement('div')
                contenedorCanalesHSV.classList.add('contenedorCanales')
                crearInputRange({ ubicacion: contenedorCanalesHSV, modeloColor: 'hsv', canal: 'h', min: 0, max: 360, step: 0.1 })
                crearInputRange({ ubicacion: contenedorCanalesHSV, modeloColor: 'hsv', canal: 's', min: 0, max: 1, step: 0.01 })
                crearInputRange({ ubicacion: contenedorCanalesHSV, modeloColor: 'hsv', canal: 'v', min: 0, max: 1, step: 0.01 })

                contenedorCanales.insertAdjacentElement('beforeend', contenedorCanalesHSV)
                if (this.rgb)
                    agregarSeparador()
            }

            if (this.rgb) {
                const contenedorCanalesRGB = document.createElement('div')
                contenedorCanalesRGB.classList.add('contenedorCanales')
                crearInputRange({ ubicacion: contenedorCanalesRGB, canal: 'r' })
                crearInputRange({ ubicacion: contenedorCanalesRGB, canal: 'g' })
                crearInputRange({ ubicacion: contenedorCanalesRGB, canal: 'b' })

                contenedorCanales.insertAdjacentElement('beforeend', contenedorCanalesRGB)
                if (this.alpha)
                    agregarSeparador()
            }

            if (this.alpha) {
                const contenedorCanalAlpha = document.createElement('div')
                contenedorCanalAlpha.classList.add('contenedorCanales')
                crearInputRange({ ubicacion: contenedorCanalAlpha, canal: 'alpha', min: 0, max: 1, step: 0.01 })

                contenedorCanales.insertAdjacentElement('beforeend', contenedorCanalAlpha)
            }


            this.carpeta.insertAdjacentElement('beforeend', contenedorCanales)
        }


    }
    actualizarValores(modeloAfectado, canalAfectado, valorNuevo) {
        if (canalAfectado === 'alpha') {
            this.carpetas.alpha.actualizarEstado(valorNuevo)
            this.canales.alpha = valorNuevo
        } else {
            this.carpetas[modeloAfectado][canalAfectado].actualizarEstado(valorNuevo)
            this.canales[modeloAfectado][canalAfectado] = valorNuevo
            if (modeloAfectado === 'rgb') {
                const nuevosCanales = selectorColor.colorRgbHvs(this.canales.rgb)
                this.canales.hsv.h = nuevosCanales.h
                this.canales.hsv.s = nuevosCanales.s
                this.canales.hsv.v = nuevosCanales.v
                this.carpetas.hsv.h.actualizarEstado(this.canales.hsv.h)
                this.carpetas.hsv.s.actualizarEstado(this.canales.hsv.s)
                this.carpetas.hsv.v.actualizarEstado(this.canales.hsv.v)
            } else if (modeloAfectado === 'hsv') {
                const nuevosCanales = selectorColor.colorHsvRgb(this.canales.hsv)
                this.canales.rgb.r = nuevosCanales.r
                this.canales.rgb.g = nuevosCanales.g
                this.canales.rgb.b = nuevosCanales.b

                this.carpetas.rgb.r.actualizarEstado(this.canales.rgb.r)
                this.carpetas.rgb.g.actualizarEstado(this.canales.rgb.g)
                this.carpetas.rgb.b.actualizarEstado(this.canales.rgb.b)
            }
        }

        this.actualizarColoresCss()
        this.accionCambio(
            this.canales.rgb.r,
            this.canales.rgb.g,
            this.canales.rgb.b,
            this.canales.alpha
        )
        this.actualizarHexa()
    }

    actualizarHexa() {
        const hexa = selectorColor.colorRgbHexa(this.canales.rgb)
        this.inputHexa.placeholder = hexa
        this.inputHexa.value = hexa
    }
    actualizarColoresCss() {
        this.carpetas.hsv.h.input.style.setProperty('--colorBolitaRange', `hsl(${this.canales.hsv.h}, 100%, 50%)`);
        this.carpetas.hsv.s.input.style.setProperty('--colorInputRange',
            ` linear-gradient(90deg, rgb(255, 255, 255) 0%, hsl(${this.canales.hsv.h}, 100%, 50%) 100%) `
        );
        this.carpetas.hsv.s.input.style.setProperty('--colorBolitaRange', `hsl(${this.canales.hsv.h}, 100%, 50%)`);
        this.carpetas.hsv.v.input.style.setProperty('--colorInputRange',
            ` linear-gradient(90deg, rgb(0 ,0,0) 0%, hsl(${this.canales.hsv.h}, 100%, 50%) 100%) `
        );
        this.carpetas.hsv.v.input.style.setProperty('--colorBolitaRange', `hsl(${this.canales.hsv.h}, 100%, 50%)`);
        this.carpetas.alpha.input.style.setProperty('--colorInputRange',
            ` linear-gradient(90deg, transparent 0%, rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b}) 100%) `
        );
        this.carpetas.alpha.input.style.setProperty('--colorBolitaRange', `rgb(${this.canales.rgb.r} ,${this.canales.rgb.g},${this.canales.rgb.b})`);

        this.carpeta.style.setProperty('--rotacionHue', `${this.canales.hsv.h}deg`);
        this.carpeta.style.setProperty('--hue', `${this.canales.hsv.h}`);
        this.carpeta.style.setProperty('--saturacion', `${this.canales.hsv.s * 100}%`);
        this.carpeta.style.setProperty('--brillo', `${100 - this.canales.hsv.v * 100}%`);

        this.carpeta.style.setProperty('--red', `${this.canales.rgb.r}`);
        this.carpeta.style.setProperty('--green', `${this.canales.rgb.g}`);
        this.carpeta.style.setProperty('--blue', `${this.canales.rgb.b}`);

    }
    obtenerHueClickeado(x, y) { // cordenadas en base al centro de la rueda
        let inclinacion =
            Math.atan2(y, x) * (180 / Math.PI)

        if (inclinacion < 0)
            inclinacion += 360

        this.canales.hsv.h = inclinacion
        acomodarProgresoRange(this.carpetas.hsv.h.input)
        this.actualizarValores('hsv', 'h', inclinacion)
    }
    obtenerSVClickeado(x, y, largo, alto) {
        const s = Math.min(1, Math.max(0, x / largo))
        const v = Math.min(1, Math.max(0, (alto - y) / alto))

        this.canales.hsv.s = s
        this.canales.hsv.v = v
        acomodarProgresoRange(this.carpetas.hsv.s.input)
        acomodarProgresoRange(this.carpetas.hsv.v.input)
        this.actualizarValores('hsv', 's', s)
        this.actualizarValores('hsv', 'v', v)
    }
    setearColores({ r, g, b, a = 1 }) {
        this.canales.rgb.r = r
        this.canales.rgb.g = g
        this.canales.rgb.b = b
        this.canales.alpha = a
        this.carpetas.alpha.actualizarEstado(a)
        this.carpetas.rgb.r.actualizarEstado(r)
        this.carpetas.rgb.g.actualizarEstado(g)
        this.carpetas.rgb.b.actualizarEstado(b)

        const nuevosCanales = selectorColor.colorRgbHvs(this.canales.rgb)
        this.canales.hsv.h = nuevosCanales.h
        this.canales.hsv.s = nuevosCanales.s
        this.canales.hsv.v = nuevosCanales.v
        this.carpetas.hsv.h.actualizarEstado(nuevosCanales.h)
        this.carpetas.hsv.s.actualizarEstado(nuevosCanales.s)
        this.carpetas.hsv.v.actualizarEstado(nuevosCanales.v)

        this.actualizarColoresCss()
        this.accionCambio(r, g, b, a)
        this.actualizarHexa()
    }
}

const selectoresColor = {
    colorPrincipal: new selectorColor({
        carpeta: document.getElementById('colorPrincipal').querySelector('.contenido').querySelector('.inputsColor'),
        nombre: 'colorPrincipal',
        rgbaOriginal: { r: 255, g: 162, b: 0, a: 1 },
        accionCambio: (r, g, b, a) => {
            document.getElementById('colorPrincipalBoton').querySelector('.color').style.backgroundColor = "rgba(" + r + "," + g + ", " + b + ", " + a + ")"
            document.getElementById(menu.nombreColorSeleccionado).querySelector('.color').style.backgroundColor = "rgba(" + r + "," + g + ", " + b + ", " + a + ")"
            valoresTrazoActual.rgba[menu.indiceColorSeleccionado].r = r
            valoresTrazoActual.rgba[menu.indiceColorSeleccionado].g = g
            valoresTrazoActual.rgba[menu.indiceColorSeleccionado].b = b
            valoresTrazoActual.rgba[menu.indiceColorSeleccionado].a = a
        }
    })
}

const paletasColorPrincipales = [
    [0, 0, 0, 1], [255, 255, 255, 0.5],
    [26, 26, 26, 1], [51, 51, 51, 1],
    [89, 89, 89, 1], [128, 128, 128, 1],
    [166, 166, 166, 1], [204, 204, 204, 1],
    [235, 235, 235, 1], [255, 255, 255, 1],
    [255, 0, 0, 1], [0, 255, 0, 1], [0, 0, 255, 1],
    [255, 255, 0, 1], [0, 255, 255, 1],
    [255, 0, 255, 1], [220, 20, 60, 1],
    [178, 34, 34, 1], [255, 69, 0, 1],
    [255, 99, 71, 1], [255, 127, 80, 1],
    [255, 140, 0, 1], [255, 162, 0, 1],
    [255, 191, 0, 1], [255, 215, 0, 1],
    [0, 100, 0, 1], [34, 139, 34, 1],
    [46, 204, 113, 1], [50, 205, 50, 1],
    [127, 255, 0, 1], [173, 255, 47, 1],
    [64, 224, 208, 1],
];


function agregarPaletaColor(r, g, b, a) {
    document.getElementById('colorPrincipal').querySelector('.listaColores').querySelector('.activo')?.classList.remove('activo');
    const lista = document.getElementById('colorPrincipal').querySelector('.listaColores')
    lista.insertAdjacentHTML('beforeend', `
        <button type="button" class="colorGuardado activo"  style="--color: rgba(${r}, ${g}, ${b}, ${a});"
            onclick="
            this.parentNode.querySelector('.activo')?.classList.remove('activo');
            this.classList.add('activo') 
            selectoresColor.colorPrincipal.setearColores({r: Number(${r}),g:Number(${g}),b:Number(${b}),a:Number(${a})})
        ">
        </button> 
       `
    );
}

for (const color of paletasColorPrincipales) {
    agregarPaletaColor(
        color[0],
        color[1],
        color[2],
        color[3],
    )
}