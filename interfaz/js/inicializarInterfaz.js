agregarValoresTrazo()
actualizarValoresHtml()
renderizar(categoriaPresets.todos[menu.idPresetActivo])
acomodarNombrePreset()
acomodarDisplaysNone()

cambiarHerramientaActiva('pinceles' , false)
const ultimaFigura = pintor.obtenerCategoria('figurasSello').herramientas

mostrarCategoriaValorCorrecta(menu.categoriaValorSeleccionada)
listas.listaCategoriasValores.onscroll()

//  desplegables.gestionCapas.cambiarEstado()