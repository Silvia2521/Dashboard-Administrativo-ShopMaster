const API = "https://dummyjson.com/products";

let skip = 0;
const limit = 10;
let total = 0;

let busqueda = "";
let categoria = "";
let orden = "";

const cuerpoTabla = document.getElementById("cuerpoTabla");
const selectCategoria = document.getElementById("selectCategoria");
const selectOrdenar = document.getElementById("selectOrdenar");
const inputBuscar = document.getElementById("inputBuscar");

const btnBuscar = document.getElementById("btnBuscar");
const btnAnterior = document.getElementById("btnAnterior");
const btnSiguiente = document.getElementById("btnSiguiente");
const btnLimpiar = document.getElementById("btnLimpiar");

const infoPagina = document.getElementById("infoPagina");
const txtTotal = document.getElementById("txtTotal");

const modalEditar = new bootstrap.Modal(document.getElementById("modalEditar"));
const modalEliminar = new bootstrap.Modal(document.getElementById("modalEliminar"));

const toast = new bootstrap.Toast(document.getElementById("toastMsg"));
const toastBody = document.getElementById("toastBody");

const editId = document.getElementById("editId");
const editTitulo = document.getElementById("editTitulo");
const editPrecio = document.getElementById("editPrecio");
const editStock = document.getElementById("editStock");
const editCategoria = document.getElementById("editCategoria");
const btnGuardarEdicion = document.getElementById("btnGuardarEdicion");
const editMsg = document.getElementById("editMsg");

const txtEliminar = document.getElementById("txtEliminar");
const btnConfirmarEliminar = document.getElementById("btnConfirmarEliminar");
let idParaBorrar = null;

document.addEventListener("DOMContentLoaded", () => {
  ponerEventos();
  cargarCategorias();
  cargarProductos();
});

function ponerEventos(){

  btnBuscar.addEventListener("click", () => {
    busqueda = inputBuscar.value.trim();
    skip = 0;
    cargarProductos();
  });

  inputBuscar.addEventListener("keydown", (e) => {
    if(e.key === "Enter"){
      busqueda = inputBuscar.value.trim();
      skip = 0;
      cargarProductos();
    }
  });

  selectCategoria.addEventListener("change", () => {
    categoria = selectCategoria.value;
    skip = 0;
    cargarProductos();
  });

  selectOrdenar.addEventListener("change", () => {
    orden = selectOrdenar.value;
    skip = 0;
    cargarProductos();
  });

  btnAnterior.addEventListener("click", () => {
    if(skip > 0){
      skip -= limit;
      cargarProductos();
    }
  });

  btnSiguiente.addEventListener("click", () => {
    if(skip + limit < total){
      skip += limit;
      cargarProductos();
    }
  });

  btnLimpiar.addEventListener("click", () => {
    busqueda = "";
    categoria = "";
    orden = "";
    skip = 0;

    inputBuscar.value = "";
    selectCategoria.value = "";
    selectOrdenar.value = "";

    cargarProductos();
  });

  btnGuardarEdicion.addEventListener("click", guardarEdicion);
  btnConfirmarEliminar.addEventListener("click", borrarProducto);
}

async function cargarCategorias(){
  try{
    const res = await fetch(`${API}/category-list`);
    const cats = await res.json();

    cats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      selectCategoria.appendChild(opt);
    });

  }catch(err){
    console.log("Error con categorias:", err);
  }
}

function armarURL(){
  let url = `${API}?limit=${limit}&skip=${skip}`;

  if(busqueda){
    url = `${API}/search?q=${encodeURIComponent(busqueda)}&limit=${limit}&skip=${skip}`;
  }

  if(!busqueda && categoria){
    url = `${API}/category/${encodeURIComponent(categoria)}?limit=${limit}&skip=${skip}`;
  }

  if(orden){
    const pedazos = orden.split("-");
    url += `&sortBy=${pedazos[0]}&order=${pedazos[1]}`;
  }

  return url;
}

async function cargarProductos(){

  cuerpoTabla.innerHTML = `
    <tr>
      <td colspan="6" class="text-center py-4 text-muted">
        Cargando productos...
      </td>
    </tr>
  `;

  try{
    const url = armarURL();
    const res = await fetch(url);
    const data = await res.json();

    total = data.total || 0;
    txtTotal.textContent = `Total: ${total}`;

    pintarTabla(data.products);
    actualizarPaginacion(total);

  }catch(err){
    console.log("Error cargando productos:", err);

    cuerpoTabla.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-danger">
          Error al cargar productos
        </td>
      </tr>
    `;
  }
}

function pintarTabla(productos){
  cuerpoTabla.innerHTML = "";

  if(!productos || productos.length === 0){
    cuerpoTabla.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-muted">
          No hay productos
        </td>
      </tr>
    `;
    return;
  }

  productos.forEach((p) => {

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${p.id}</td>
      <td><img src="${p.thumbnail}" alt="${escapeHTML(p.title)}"></td>
      <td class="fw-semibold">${escapeHTML(p.title)}</td>
      <td>$${p.price}</td>
      <td><span class="badge text-bg-light border">${escapeHTML(p.category)}</span></td>
      <td class="text-center">
        <div class="d-flex gap-2 justify-content-center flex-wrap">
          <button class="btn btn-warning btn-sm" data-id="${p.id}">Editar</button>
          <button class="btn btn-danger btn-sm" data-del="${p.id}" data-title="${escapeHTML(p.title)}">Eliminar</button>
        </div>
      </td>
    `;

    tr.querySelector("button[data-id]").addEventListener("click", () => {
      abrirEditar(p.id);
    });

    tr.querySelector("button[data-del]").addEventListener("click", (e) => {
      const id = e.target.getAttribute("data-del");
      const titulo = e.target.getAttribute("data-title");
      abrirEliminar(id, titulo);
    });

    cuerpoTabla.appendChild(tr);
  });
}

function actualizarPaginacion(t){

  const pagActual = Math.floor(skip / limit) + 1;
  const pagTotal = Math.ceil(t / limit) || 1;

  infoPagina.textContent = `Pagina ${pagActual} de ${pagTotal}`;

  btnAnterior.disabled = skip === 0;
  btnSiguiente.disabled = skip + limit >= t;
}

async function abrirEditar(id){

  editMsg.textContent = "Cargando...";
  btnGuardarEdicion.disabled = true;

  try{
    const res = await fetch(`${API}/${id}`);
    const p = await res.json();

    editId.value = p.id;
    editTitulo.value = p.title || "";
    editPrecio.value = p.price || 0;
    editStock.value = p.stock || 0;
    editCategoria.value = p.category || "";

    editMsg.textContent = "";
    btnGuardarEdicion.disabled = false;

    modalEditar.show();

  }catch(err){
    console.log("Error en editar:", err);
    editMsg.textContent = "No se pudo cargar";
  }
}

async function guardarEdicion(){

  const id = editId.value;

  const datos = {
    title: editTitulo.value.trim(),
    price: Number(editPrecio.value),
    stock: Number(editStock.value),
    category: editCategoria.value.trim()
  };

  if(!datos.title){
    editMsg.textContent = "Te falta el titulo";
    return;
  }

  btnGuardarEdicion.disabled = true;
  editMsg.textContent = "Guardando...";

  try{
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });

    const r = await res.json();

    if(res.ok){
      modalEditar.hide();
      mostrarToast("Producto editado (simulado).");
      cargarProductos();
    }else{
      console.log(r);
      editMsg.textContent = "No se pudo editar";
    }

  }catch(err){
    console.log("Error guardando:", err);
    editMsg.textContent = "Error guardando";
  }finally{
    btnGuardarEdicion.disabled = false;
  }
}

function abrirEliminar(id, titulo){
  idParaBorrar = id;
  txtEliminar.textContent = `Seguro que quieres eliminar "${titulo}"?`;
  modalEliminar.show();
}

async function borrarProducto(){

  if(!idParaBorrar) return;

  btnConfirmarEliminar.disabled = true;
  btnConfirmarEliminar.textContent = "Eliminando...";

  try{
    const res = await fetch(`${API}/${idParaBorrar}`, {
      method: "DELETE"
    });

    const r = await res.json();

    if(res.ok){
      modalEliminar.hide();
      mostrarToast("Producto eliminado (simulado).");
      cargarProductos();
      idParaBorrar = null;
    }else{
      console.log(r);
      mostrarToast("No se pudo eliminar");
    }

  }catch(err){
    console.log("Error eliminando:", err);
    mostrarToast("Error al eliminar");
  }finally{
    btnConfirmarEliminar.disabled = false;
    btnConfirmarEliminar.textContent = "Eliminar";
  }
}

function mostrarToast(msg){
  toastBody.textContent = msg;
  toast.show();
}

function escapeHTML(str){
  if(!str) return "";
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
