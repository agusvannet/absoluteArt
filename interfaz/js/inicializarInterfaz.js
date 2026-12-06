agregarValoresTrazo()
actualizarValoresHtml()
renderizar(categoriaPresets.todos[menu.idPresetActivo])
acomodarNombrePreset()
acomodarDisplaysNone()

cambiarHerramientaActiva('pinceles')
const ultimaFigura = pintor.obtenerCategoria('figurasSello').herramientas

//cambiarSubCategoriaHerramientaActiva(ultimaFigura[ultimaFigura.length - 1].nombre)
cambiarSubCategoriaHerramientaActiva('todos')
mostrarCategoriaValorCorrecta(menu.categoriaValorSeleccionada)
listas.listaCategoriasValores.onscroll()

document.getElementById('categoriasHerramienta').querySelector('.boton').click()
plegar('configuracionGeneral');
plegar('seleccionHerramientas');
plegar('configuracionPreset');

/*
carpetasValoresTrazo['grosor'].range.value = this.value;
carpetasValoresTrazo['grosor'].valorActual.innerHTML = this.value;
*/