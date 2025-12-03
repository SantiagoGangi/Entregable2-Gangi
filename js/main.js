// VARIABLES GLOBALES Y SELECTORES DEL DOM

let proyectos = []; // Array principal (guardado de objetos)
let filtroActual = "todos"; // Estado del filtro actual

// Selectores

const formProyecto = document.getElementById("formProyecto");
const inputNombre = document.getElementById("nombre");
const inputTarifa = document.getElementById("tarifa");
const inputDescripcion = document.getElementById("descripcion");
const contenedorProyectos = document.getElementById("contenedorProyectos");
const spanGananciaTotal = document.getElementById("gananciaTotal");
const btnBorrarTodo = document.getElementById("btnBorrarTodo");
const mensajeVacio = document.getElementById("mensajeVacio");

// Botones de filtro

const btnFiltroTodos = document.getElementById("filtroTodos");
const btnFiltroActivos = document.getElementById("filtroActivos");
const btnFiltroFinalizados = document.getElementById("filtroFinalizados");

// INICIO

// Evento que se activa cuando el HTML termina de cargar

document.addEventListener("DOMContentLoaded", () => {

    // Recuperar datos del Storage

    const proyectosGuardados = localStorage.getItem("proyectos_taskmaster");
    
    if (proyectosGuardados) {

        // Si hay datos, se convierten de JSON a Array

        proyectos = JSON.parse(proyectosGuardados);
        renderizarProyectos(proyectos);
        actualizarTablero();
    }
});

// FUNCIONES LOGICAS

// Función para agregar un nuevo proyecto

function agregarProyecto(e) {
    e.preventDefault(); // Se evita que el formulario recargue la página

    // Valores de los inputs

    const nombre = inputNombre.value;
    const tarifa = inputTarifa.value;
    const descripcion = inputDescripcion.value;

    // Se crea la instancia de la clase (Clases.js)

    const nuevoProyecto = new Proyecto(nombre, tarifa, descripcion);

    // Array

    proyectos.push(nuevoProyecto);

    // Se guarda en Storage

    guardarEnStorage();
    renderizarProyectos(proyectos);
    actualizarTablero();

    // Limpieza del formulario

    formProyecto.reset();
}

// Función para cambiar el estado (Activo a Finalizado)

function alternarEstadoProyecto(id) {

    // Se busca el proyecto por su ID

    const proyectoEncontrado = proyectos.find((proyecto) => proyecto.id === id);

    if (proyectoEncontrado) {

        // Si estaba activo pasa a finalizado, y viceversa

        proyectoEncontrado.estado = proyectoEncontrado.estado === "activo" ? "finalizado" : "activo";
        
        guardarEnStorage();
        // Se vuelve a renderizar pero con el filtro que esté siendo seleccionado actualmente
        aplicarFiltros(); 
        actualizarTablero();
    }
}

// Eliminar un proyecto

function eliminarProyecto(id) {
    if(confirm("¿Estás seguro de eliminar este proyecto?")) {
        // Filtra el array, dejando afuera el ID que se quiere borrar
        proyectos = proyectos.filter((proyecto) => proyecto.id !== id);
        
        guardarEnStorage();
        aplicarFiltros();
        actualizarTablero();
    }
}

// Eliminar TODO (Reset)
function borrarTodo() {
    if(confirm("¡Cuidado! Esto borrará todos tus datos.")) {
        proyectos = [];
        localStorage.removeItem("proyectos_taskmaster");
        renderizarProyectos(proyectos);
        actualizarTablero();
    }
}

// FUNCIONES DE INTERFAZ (DOM)

// Renderiza las tarjetas en el HTML
function renderizarProyectos(listaProyectos) {
    contenedorProyectos.innerHTML = ""; // Limpieza de contenedor

    // Valida si hay proyectos para mostrar
    if (listaProyectos.length === 0) {
        contenedorProyectos.appendChild(mensajeVacio);
        mensajeVacio.style.display = "block"; 
        return;
    } else {
        mensajeVacio.style.display = "none"; 
    }

    // Usa la lista recibida para crear el HTML
    listaProyectos.forEach((proyecto) => {
        // Crea el div de la columna
        const col = document.createElement("div");
        col.classList.add("col-md-6", "col-lg-4");

        // Lógica visual para los estados (Badges)
        const claseBadge = proyecto.estado === "activo" ? "activo" : "finalizado";
        const bordeCard = proyecto.estado === "finalizado" ? "border-success" : "";
        
        // Iconos para el Badge
        const htmlBadge = proyecto.estado === "activo" 
            ? '<i class="fa-solid fa-spinner fa-spin-pulse"></i> En Proceso' 
            : '<i class="fa-solid fa-check-circle"></i> Finalizado';

        // Lógica visual para el boton de accion

        const htmlBotonAccion = proyecto.estado === "activo"
            ? '<i class="fa-solid fa-check me-2"></i>Finalizar'   // Si está activo
            : '<i class="fa-solid fa-rotate-left me-2"></i>Reactivar'; // Si está finalizado

        // Inserta el HTML usando Template Strings

        col.innerHTML = `
            <div class="proyecto-card ${bordeCard}">
                <div class="card-header-flex">
                    <h4>${proyecto.nombre}</h4>
                    <span class="badge-estado ${claseBadge}">${htmlBadge}</span>
                </div>
                
                <p class="text-white-50 small mb-2"><i class="fa-regular fa-calendar me-2"></i>${proyecto.fecha}</p>
                <p class="mb-4 text-secondary">${proyecto.descripcion}</p>
                
                <div class="d-flex justify-content-between align-items-end mt-3">
                    <div>
                        <small class="text-muted d-block">Honorarios</small>
                        <h5 class="m-0 text-white">$${parseInt(proyecto.tarifa).toLocaleString()}</h5>
                    </div>
                    <div>
                        <button class="btn btn-sm btn-outline-light me-2 btn-estado" data-id="${proyecto.id}">
                             ${htmlBotonAccion}
                        </button>
                        
                        <button class="btn btn-sm btn-danger btn-eliminar" data-id="${proyecto.id}" title="Eliminar">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        contenedorProyectos.appendChild(col);
    });

    // Eventos a los botones generados
    document.querySelectorAll(".btn-estado").forEach(boton => {
        boton.addEventListener("click", (e) => {
            const id = parseInt(e.target.closest("button").dataset.id); 
            alternarEstadoProyecto(id);
        });
    });

    document.querySelectorAll(".btn-eliminar").forEach(boton => {
        boton.addEventListener("click", (e) => {
            const id = parseInt(e.target.closest("button").dataset.id);
            eliminarProyecto(id);
        });
    });
}

// Calcula totales

function actualizarTablero() {
    const total = proyectos.reduce((acc, proyecto) => acc + proyecto.tarifa, 0);
    spanGananciaTotal.innerText = `$${total.toLocaleString()}`; 
}

// STORAGE
function guardarEnStorage() {
    localStorage.setItem("proyectos_taskmaster", JSON.stringify(proyectos));
}

// FILTROS

function aplicarFiltros() {
    if (filtroActual === "todos") {
        renderizarProyectos(proyectos);
    } else {
        const filtrados = proyectos.filter(p => p.estado === filtroActual);
        renderizarProyectos(filtrados);
    }
}

// Eventos filtros
btnFiltroTodos.addEventListener("click", () => {
    filtroActual = "todos";
    actualizarBotonesFiltro(btnFiltroTodos);
    aplicarFiltros();
});

btnFiltroActivos.addEventListener("click", () => {
    filtroActual = "activo";
    actualizarBotonesFiltro(btnFiltroActivos);
    aplicarFiltros();
});

btnFiltroFinalizados.addEventListener("click", () => {
    filtroActual = "finalizado";
    actualizarBotonesFiltro(btnFiltroFinalizados);
    aplicarFiltros();
});

function actualizarBotonesFiltro(botonActivo) {
    document.querySelectorAll(".btn-group .btn").forEach(b => b.classList.remove("active"));
    botonActivo.classList.add("active");
}

// EVENT LISTENERS PRINCIPALES
formProyecto.addEventListener("submit", agregarProyecto);
btnBorrarTodo.addEventListener("click", borrarTodo);