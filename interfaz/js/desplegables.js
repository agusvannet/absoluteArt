class desplegable {
    constructor({
        nombre,
        carpeta,
        fugaz = false,
        accionEspecialPlegado = () => { },
        accionEspecialDeslegado = () => { },
    }) {
        this.nombre = nombre;
        this.carpeta = carpeta;
        this.fugaz = fugaz;
        this.accionEspecialPlegado = accionEspecialPlegado;
        this.accionEspecialDeslegado = accionEspecialDeslegado;
    }

    static desplegadosFugazes = [];
    static desplegadosNormales = [];
    static plegarFugazes(datosClick = document.querySelector('body')) {
        const elementoClickeado = datosClick.target
        for (let i = desplegable.desplegadosFugazes.length - 1; i >= 0; i--) {
            const actual = desplegable.desplegadosFugazes[i]
            const esHijo = desplegables[actual].carpeta.contains(elementoClickeado)
            if (!esHijo) {
                desplegables[actual].plegar()
            }
        }

    }
    static plegarNormales() {
        for (let i = desplegable.desplegadosNormales.length - 1; i >= 0; i--) {
            desplegables[desplegable.desplegadosNormales[i]].plegar()
        }

    }

    cambiarEstado() {
        if (this.carpeta.classList.contains('desplegado'))
            this.plegar();
        else
            this.desplegar();
    }
    plegar() {
        let indice = undefined
        if (this.fugaz) {
            indice = desplegable.desplegadosFugazes.indexOf(this.nombre)
            if (indice > -1)
                desplegable.desplegadosFugazes.splice(indice, 1)
        } else {
            indice = desplegable.desplegadosNormales.indexOf(this.nombre)
            if (indice > -1)
                desplegable.desplegadosNormales.splice(indice, 1)
        }
        this.carpeta.classList.remove('desplegado')
        this.carpeta.classList.add('plegado')
        this.accionEspecialPlegado()
    }
    desplegar() {
        if (this.fugaz) {
            desplegable.desplegadosFugazes.push(this.nombre)
        } else {
            desplegable.desplegadosNormales.push(this.nombre)
        }
        this.carpeta.classList.remove('plegado')
        this.carpeta.classList.add('desplegado')
        this.accionEspecialDeslegado()
    }
}

const desplegables = {
    configuracionPreset: new desplegable({
        nombre: 'configuracionPreset',
        carpeta: document.getElementById('configuracionPreset'),
    }),
    categoriasHerramienta: new desplegable({
        nombre: 'categoriasHerramienta',
        carpeta: document.getElementById('categoriasHerramienta'),
        accionEspecialPlegado: () => {
            document.getElementById('configuracionPreset').classList.remove('alejado')
        },
        accionEspecialDeslegado: () => {
            document.getElementById('configuracionPreset').classList.add('alejado')
            listas.listaPresets.onscroll()
            listas.listaSubCategPreset.onscroll()
        },
    }),
    configuracionGeneral: new desplegable({
        fugaz: true,
        nombre: 'configuracionGeneral',
        carpeta: document.getElementById('configuracionGeneral'),
    }),
    seleccionHerramientas: new desplegable({
        nombre: 'seleccionHerramientas',
        carpeta: document.getElementById('seleccionHerramientas'),
    }),
    colorPrincipal: new desplegable({
        fugaz: true,
        nombre: 'colorPrincipal',
        carpeta: document.getElementById('colorPrincipal'),
    }),
    seleccionRapida: new desplegable({
        nombre: 'seleccionRapida',
        carpeta: document.getElementById('seleccionRapida'),
    }),
    grosorPrincipal: new desplegable({
        fugaz: true,
        nombre: 'grosorPrincipal',
        carpeta: document.getElementById('grosorPrincipal'),
        accionEspecialDeslegado: () => { desplegables.configuracionPreset.plegar() },

    }),
    gestionCapas: new desplegable({
        nombre: 'gestionCapas',
        carpeta: document.getElementById('gestionCapas'),
    }),
}
