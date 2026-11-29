agregarValoresTrazo()
actualizarValoresHtml()
renderizar(categoriaPresets.todos[menu.idPresetActivo])
acomodarNombrePreset()
acomodarDisplaysNone()

cambiarHerramientaActiva('pinceles')
const ultimaFigura = pintor.obtenerCategoria('figurasSello').herramientas

//cambiarSubCategoriaHerramientaActiva(ultimaFigura[ultimaFigura.length - 1].nombre)
cambiarSubCategoriaHerramientaActiva('todos')

listas.listaCategoriasValores.onscroll()
