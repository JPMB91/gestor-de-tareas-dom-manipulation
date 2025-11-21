// Elementos del DOM
const inputTarea = document.getElementById("input-tarea");
const btnAgregar = document.getElementById("btn-agregar");
const btnLimpiar = document.getElementById("btn-limpiar-completadas");
const listaTareas = document.getElementById("lista-tareas");
const emptyState = document.querySelector(".empty-state");
const filtroBtns = document.querySelectorAll(".filtro-btn");
const stats = {
  total: document.getElementById("total-tareas"),
  completadas: document.getElementById("tareas-completadas"),
  pendientes: document.getElementById("tareas-pendientes"),
};

const categoriaSelect = document.getElementById("categoria-selector");

let tareas = JSON.parse(localStorage.getItem("tareas")) || [];
let categorias = JSON.parse(localStorage.getItem("categorias")) || [];
let filtroActual = "todas";

// Funciones de utilidad
function guardarTareas() {
  localStorage.setItem("tareas", JSON.stringify(tareas));
  categoriaSelect.value = "";
}

function actualizarEstadisticas() {
  const total = tareas.length;
  const completadas = tareas.filter((t) => t.completada).length;
  const pendientes = total - completadas;

  stats.total.textContent = total;
  stats.completadas.textContent = completadas;
  stats.pendientes.textContent = pendientes;

  btnLimpiar.style.display = completadas > 0 ? "block" : "none";
}

function crearElementoTarea(tarea) {
  const div = document.createElement("div");
  div.className = `tarea ${tarea.completada ? "completed" : ""}`;
  div.dataset.id = tarea.id;
  div.draggable = true;
  div.innerHTML = `
  <input type="checkbox" class="checkbox" ${tarea.completada ? "checked" : ""}>
  
  <div class="contenido-tarea drag-item">
    <span class="texto-tarea">${tarea.texto}</span>
    ${
      tarea.categoria ? `<span class="categoria">${tarea.categoria}</span>` : ""
    }
  </div>
  
  <input type="text" class="editor" value="${tarea.texto}" maxlength="100">
  
  <div class="acciones">
    <button class="btn btn-small btn-primary btn-editar">Editar</button>
    <button class="btn btn-small btn-danger btn-eliminar">Eliminar</button>
  </div>
`;

  // Event listeners para la tarea
  const checkbox = div.querySelector(".checkbox");
  const btnEditar = div.querySelector(".btn-editar");
  const btnEliminar = div.querySelector(".btn-eliminar");
  const editor = div.querySelector(".editor");

  checkbox.addEventListener("change", () => {
    tarea.completada = checkbox.checked;
    div.classList.toggle("completed", tarea.completada);
    guardarTareas();
    actualizarEstadisticas();
    filtrarTareas();
  });

  btnEditar.addEventListener("click", () => {
    if (div.classList.contains("editando")) {
      // Guardar cambios
      const nuevoTexto = editor.value.trim();
      if (nuevoTexto) {
        tarea.texto = nuevoTexto;
        div.querySelector(".texto-tarea").textContent = nuevoTexto;
        guardarTareas();
      }
      div.classList.remove("editando");
      btnEditar.textContent = "Editar";
    } else {
      // Entrar en modo edición
      div.classList.add("editando");
      editor.focus();
      editor.select();
      btnEditar.textContent = "Guardar";
    }
  });

  btnEliminar.addEventListener("click", () => {
    if (confirm("¿Estás seguro de que quieres eliminar esta tarea?")) {
      div.classList.add("removing");
      setTimeout(() => {
        tareas = tareas.filter((t) => t.id !== tarea.id);
        div.remove();
        guardarTareas();
        actualizarEstadisticas();
        mostrarEmptyState();
      }, 300);
    }
  });

  // Guardar al presionar Enter en el editor
  editor.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      btnEditar.click();
    } else if (e.key === "Escape") {
      div.classList.remove("editando");
      editor.value = tarea.texto;
      btnEditar.textContent = "Editar";
    }
  });

  return div;
}

function mostrarTareas() {
  listaTareas.innerHTML = "";
  let tareasFiltradas = tareas;

  switch (filtroActual) {
    case "pendientes":
      tareasFiltradas = tareas.filter((t) => !t.completada);
      break;
    case "completadas":
      tareasFiltradas = tareas.filter((t) => t.completada);
      break;
  }

  if (tareasFiltradas.length === 0) {
    mostrarEmptyState();
    return;
  }

  tareasFiltradas.forEach((tarea) => {
    const elementoTarea = crearElementoTarea(tarea);
    listaTareas.appendChild(elementoTarea);
  });
}

function mostrarEmptyState() {
  if (tareas.length === 0) {
    listaTareas.innerHTML = "";
    listaTareas.appendChild(emptyState);
  }
}

function filtrarTareas() {
  mostrarTareas();
}

// Event listeners principales
btnAgregar.addEventListener("click", (e) => {
  e.preventDefault();
  const texto = inputTarea.value.trim();
  const categoriaSeleccionada = categoriaSelect.value;

  if (texto) {
    const nuevaTarea = {
      id: Date.now(),
      texto: texto,
      completada: false,
      categoria: categoriaSeleccionada || "Sin categoría",
      fechaCreacion: new Date().toISOString(),
    };

    tareas.push(nuevaTarea);
    inputTarea.value = "";
    categoriaSelect.value = "";
    guardarTareas();
    actualizarEstadisticas();

    if (filtroActual === "todas" || filtroActual === "pendientes") {
      const elementoTarea = crearElementoTarea(nuevaTarea);
      if (listaTareas.contains(emptyState)) {
        listaTareas.innerHTML = "";
      }
      listaTareas.appendChild(elementoTarea);
    }
  }
});

// Agregar tarea al presionar Enter
inputTarea.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    btnAgregar.click();
  }
});

// Filtros
filtroBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filtroBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filtroActual = btn.dataset.filtro;
    filtrarTareas();
  });
});

// Limpiar tareas completadas
btnLimpiar.addEventListener("click", () => {
  if (
    confirm(
      "¿Estás seguro de que quieres eliminar todas las tareas completadas?"
    )
  ) {
    tareas = tareas.filter((t) => !t.completada);
    guardarTareas();
    actualizarEstadisticas();
    filtrarTareas();
  }
});

// Inicialización
actualizarEstadisticas();
mostrarTareas();

// Extiende la aplicación de lista de tareas agregando: sistema de categorías/etiquetas, búsqueda en tiempo real, funcionalidad de arrastrar y soltar para reordenar tareas, modo oscuro/claro, y persistencia en diferentes formatos (JSON, CSV). Usa event delegation para todos los eventos y optimiza el rendimiento evitando manipulaciones innecesarias del DOM.

// Crear categoría
const botonCrearCategoria = document.getElementById("nueva-categoria-btn");
const modalCategoria = document.querySelector(".nueva-categoria-modal");
const inputCategoria = document.getElementById("crear-categoria-input");

botonCrearCategoria.addEventListener("click", () => {
  modalCategoria.classList.toggle("visible");
});

modalCategoria.addEventListener("click", (e) => {
  if (e.target === modalCategoria) {
    modalCategoria.classList.toggle("visible");
    return;
  }

  if (e.target.id === "btn-guardar-categoria") {
    const nombreNuevaCategoria = inputCategoria.value.trim();
    if (nombreNuevaCategoria === "") {
      alert("Asigne un nombre a la nueva categoría");
    } else {
      guardarCategoria(nombreNuevaCategoria);
      inputCategoria.value = "";
      modalCategoria.classList.remove("visible");
    }
  }

  if (e.target.id === "btn-cancelar-categoria") {
    inputCategoria.value = "";
    modalCategoria.classList.remove("visible");
    return;
  }
});

const guardarCategoria = (nombreCategoria) => {
  const categoriaExiste = Array.from(categoriaSelect.options).some(
    (c) => c.textContent.toLowerCase() === nombreCategoria.toLowerCase()
  );

  if (categoriaExiste) {
    alert("Esta categoria ya existe");
    return;
  }

  const opcionNueva = document.createElement("option");
  opcionNueva.value = nombreCategoria;
  opcionNueva.textContent = nombreCategoria;
  categoriaSelect.insertBefore(opcionNueva, categoriaSelect.lastElementChild);

  categoriaSelect.value = opcionNueva.value;

  guardarCategoriaLocalStorage(nombreCategoria);
};

const guardarCategoriaLocalStorage = (nombreCategoria) => {
  categorias.push(nombreCategoria);
  localStorage.setItem("categorias", JSON.stringify(categorias));
};

const cargarCategoriasSelect = () => {
  categorias.forEach((c) => {
    const opcion = document.createElement("option");
    opcion.value = c;
    opcion.textContent = opcion.value;
    categoriaSelect.insertBefore(opcion, categoriaSelect.lastElementChild);
  });
};

cargarCategoriasSelect();

// tareas dragueables
let draggedItem = null;

listaTareas.addEventListener("dragstart", (e) => {
  if (e.target.classList.contains("tarea")) {
    draggedItem = e.target;
    e.target.style.opacity = "0.5";
    e.target.classList.add("dragging");
  }
});

listaTareas.addEventListener("dragend", (e) => {
  if (e.target.classList.contains("tarea")) {
    e.target.style.opacity = "1";
    e.target.classList.remove("dragging");
    draggedItem = null;
  }
});

listaTareas.addEventListener("dragover", (e) => {
  e.preventDefault();

  const tareaDestino = e.target.closest(".tarea");

  if (tareaDestino && tareaDestino !== draggedItem) {
    const rect = tareaDestino.getBoundingClientRect();
    const mitad = (rect.top = rect.height / 2);

    if (e.clientY < mitad) {
      listaTareas.insertBefore(draggedItem, tareaDestino);
    } else {
      listaTareas.insertBefore(draggedItem, tareaDestino.nextSibling);
    }
  }
});

listaTareas.addEventListener("drop", (e) => {
  e.preventDefault();
  const nuevoOrdenTareas = [];
  listaTareas.querySelectorAll(".tarea").forEach((el) => {
    const id = parseInt(el.dataset.id);
    const tarea = tareas.find((t) => t.id === id);
    if (tarea) {
      nuevoOrdenTareas.push(tarea);
    }
  });
  tareas = nuevoOrdenTareas;
  guardarTareas();
});

// tema dark

const themeToggle = document.getElementById("theme-toggle");
html = document.documentElement;
const currentTheme = localStorage.getItem("theme") || "light";

html.setAttribute("data-theme", currentTheme);

themeToggle.textContent = currentTheme === "dark" ? "☀️" : "🌙";

themeToggle.addEventListener("click", () => {
  const currentTheme = html.getAttribute("data-theme");
  const toggle = currentTheme === "dark" ? "light" : "dark";

  html.setAttribute("data-theme", toggle);
  localStorage.setItem("theme", toggle);
  themeToggle.textContent = toggle === "dark" ? "☀️" : "🌙";
});
