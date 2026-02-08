const API = "https://dummyjson.com/products";

const formNuevo = document.getElementById("formNuevo");
const btnCrear = document.getElementById("btnCrear");
const msgNuevo = document.getElementById("msgNuevo");

const nuevoTitulo = document.getElementById("nuevoTitulo");
const nuevoPrecio = document.getElementById("nuevoPrecio");
const nuevoDesc = document.getElementById("nuevoDesc");
const nuevoCategoria = document.getElementById("nuevoCategoria");
const nuevoStock = document.getElementById("nuevoStock");

formNuevo.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    title: nuevoTitulo.value.trim(),
    price: Number(nuevoPrecio.value),
    description: nuevoDesc.value.trim(),
    category: nuevoCategoria.value.trim(),
    stock: Number(nuevoStock.value) || 0
  };

  if(!datos.title){
    msgNuevo.textContent = "Te falta el titulo";
    return;
  }

  btnCrear.disabled = true;
  btnCrear.textContent = "Creando...";
  msgNuevo.textContent = "Enviando a la API...";

  try{
    const res = await fetch(`${API}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });

    const r = await res.json();

    if(res.ok){
      msgNuevo.textContent = `Producto agregado correctamente. ID: ${r.id}`;
      msgNuevo.classList.remove("text-muted");
      msgNuevo.classList.add("text-success");
      formNuevo.reset();

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1500);

    }else{
      console.log(r);
      msgNuevo.textContent = "No se pudo crear";
      msgNuevo.classList.add("text-danger");
    }

  }catch(err){
    console.log("Error creando:", err);
    msgNuevo.textContent = "Error al crear el producto";
    msgNuevo.classList.add("text-danger");
  }finally{
    btnCrear.disabled = false;
    btnCrear.textContent = "Crear";
  }
});