
const display = document.getElementById("display");
const listaHistorial = document.getElementById("listaHistorial");
const limpiarHistorial = document.getElementById("limpiarHistorial");

let historial = [];
let hayError = false;
let resultadoMostrado = false;

try {
    const datos = JSON.parse(localStorage.getItem("historialCalculadora"));
    if (Array.isArray(datos))
        historial = datos.filter(item => typeof item === "string");
} catch {
    historial = [];
}

function appendToDisplay(input) {
    if (hayError || (resultadoMostrado && (!isNaN(input) || input === ".")))
        display.value = "";

    hayError = false;
    resultadoMostrado = false;

    const operadores = ["+", "-", "*", "/", "%"];
    const ultimo = display.value.slice(-1);

    if (operadores.includes(input)) {
        if (!display.value && input !== "-") return;

        if (operadores.includes(ultimo)) {
            display.value = display.value.slice(0, -1) + input;
            return;
        }
    }

    display.value += input;
}

function clearDisplay() {
    display.value = "";
    hayError = resultadoMostrado = false;
}

function delLast() {
    if (hayError) return clearDisplay();

    display.value = display.value.slice(0, -1);
    resultadoMostrado = false;
}

function calculate() {
    const operacion = display.value.replace(/[+\-*/%]+$/, "");

    if (!operacion.trim() || hayError) return;

    try {
        if (!/^[0-9.+*/%-]+$/.test(operacion) ||
            /(\*\*|\/\/|\/\*|\+\+|--)/.test(operacion))
            throw new Error();

        const resultado = eval(operacion);

        if (!Number.isFinite(resultado)) {
            display.value = "Error: división por cero";
            hayError = true;
            return;
        }

        display.value = Number(resultado.toPrecision(12));
        resultadoMostrado = true;
        guardarHistorial(operacion, display.value);

    } catch {
        display.value = "Operación inválida";
        hayError = true;
    }
}

function guardarHistorial(operacion, resultado) {
    historial.unshift(`${operacion} = ${resultado}`);
    historial = historial.slice(0, 20);
    guardarDatos();
    mostrarHistorial();
}

function guardarDatos() {
    try {
        localStorage.setItem("historialCalculadora", JSON.stringify(historial));
    } catch {}
}

function mostrarHistorial() {
    listaHistorial.textContent = "";

    if (!historial.length) {
        const mensaje = document.createElement("li");
        mensaje.textContent = "No hay operaciones registradas.";
        mensaje.className = "vacio";
        listaHistorial.appendChild(mensaje);
        return;
    }

    historial.forEach(operacion => {
        const elemento = document.createElement("li");
        elemento.textContent = operacion.replaceAll("*", "×").replaceAll("/", "÷");
        listaHistorial.appendChild(elemento);
    });
}

limpiarHistorial.addEventListener("click", () => {
    if (historial.length && confirm("¿Deseas eliminar todo el historial?")) {
        historial = [];
        guardarDatos();
        mostrarHistorial();
    }
});

mostrarHistorial();
