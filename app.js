// Activar soporte offline para la PWA de forma automática
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(reg => console.log('¡Service Worker registrado con éxito!', reg))
    .catch(err => console.warn('Error al registrar el service worker:', err));
}

// Variable global para rastrear qué día tenemos cargado en pantalla
let diaActualCargado = null;
let miGraficoProgreso = null; // Almacena la instancia del gráfico para poder destruirla y recrearla

function verHistorial() {
    document.getElementById('pantalla-entreno').style.display = 'none';
    document.getElementById('pantalla-historial').style.display = 'block';
    
    document.querySelectorAll('.selector-dias button').forEach(btn => btn.classList.remove('activo'));
    document.getElementById('btn-historial').classList.add('activo');
    
    // Llena el selector dinámico de ejercicios
    actualizarSelectorEjercicios();
    
    mostrarHistorial();
}

// (Acá abajo continúa tu código viejo de const rutina = { ... })
// Base de datos de la rutina adaptada
const rutina = {
    "Lunes": {
        enfoque: "Piernas (Foco Isquiotibiales)",
        ejercicios: [
            { id: 1, nombre: "Peso Muerto Rumano", series: 4, repes: "8-10", nota: "Peso pesado. Controlá la bajada (3s). Sentir estiramiento." },
            { id: 2, nombre: "Prensa de Piernas (Pies Altos)", series: 4, repes: "10-12", nota: "Empujá con talones. No trabes rodillas arriba." },
            { id: 3, nombre: "Camilla de Isquios (Sentado/Acostado)", series: 4, repes: "12", nota: "Sostené 1 segundo la contracción máxima." },
            { id: 4, nombre: "Sillón de Extensiones de Cuádriceps", series: 4, repes: "12-15", nota: "Remate y quemazón local en cuádriceps." }
        ]
    },
    "Martes": {
        enfoque: "Pecho (Masa), Hombros y Tríceps",
        ejercicios: [
            { id: 5, nombre: "Press Inclinado con Mancuernas", series: 4, repes: "8-10", nota: "Foco pecho superior. Bajá controlado abriendo." },
            { id: 6, nombre: "Press de Banca Plano", series: 4, repes: "8-10", nota: "Porción media. Carga estable las 4 series." },
            { id: 7, nombre: "Press Militar con Mancuernas", series: 4, repes: "10", nota: "Kine: Codos a 30/45° (plano escapular). Altura orejas." },
            { id: 8, nombre: "Vuelos Laterales a un brazo (Polea)", series: 4, repes: "12", nota: "Polea a la altura de la mano. Alejar mano del cuerpo." },
            { id: 9, nombre: "Rompe-cráneos con Mancuernas", series: 4, repes: "10-12", nota: "Codos fijos al techo. Pasando la cabeza." },
            { id: 10, nombre: "Jalón de Tríceps en Polea Alta", series: 4, repes: "12", nota: "Bloqueá codos a los costados del torso." }
        ]
    },
    "Miércoles": {
        enfoque: "Espalda y Bíceps",
        ejercicios: [
            { id: 11, nombre: "Jalón al Frente con Polea (Barra)", series: 4, repes: "8-10", nota: "Barra ancha al pecho. Empujá codos abajo." },
            { id: 12, nombre: "Remo con Barra en Banco Apoyado", series: 4, repes: "10", nota: "Soporte completo. Cero carga lumbar. Codos a la cadera." },
            { id: 13, nombre: "Pullover con Polea o Mancuerna", series: 4, repes: "12", nota: "Brazos casi rectos. Estiramiento dorsal puro." },
            { id: 14, nombre: "Curl en Banco Inclinado", series: 4, repes: "10-12", nota: "Máximo estiramiento abajo. Hombros fijos atrás." },
            { id: 15, nombre: "Curl de Bíceps Martillo", series: 4, repes: "10-12", nota: "Mancuernas. Clave para el grosor del brazo." }
        ]
    },
    "Jueves": { enfoque: "DESCANSO TOTAL", ejercicios: [] },
    "Viernes": {
        enfoque: "Piernas (Foco Cuádriceps) - Variante A",
        ejercicios: [
            { id: 16, nombre: "Sentadilla Libre con Barra", series: 4, repes: "6-8", nota: "Fuerza pura. Máxima profundidad segura. (Alternar con Hack quincenal)." },
            { id: 17, nombre: "Prensa de Piernas (Pies Bajos)", series: 4, repes: "10-12", nota: "Énfasis cuádriceps. Controlá la negativa." },
            { id: 18, nombre: "Sillón de Extensiones de Cuádriceps", series: 4, repes: "12-15", nota: "Bombeo metabólico. Sostené 1s arriba." },
            { id: 19, nombre: "Gemelos en Máquina o Prensa", series: 4, repes: "15-20", nota: "Ir al fallo real. Estiramiento completo abajo." }
        ]
    },
    "Sábado": {
        enfoque: "Torso Completo (Prioridad Estímulo Central)",
        ejercicios: [
            { id: 20, nombre: "Press Plano con Mancuernas", series: 4, repes: "8-10", nota: "Trayectoria en parábola, juntando arriba sutilmente." },
            { id: 21, nombre: "Pec Deck (Contractor) o Cruces en Polea", series: 4, repes: "12", nota: "ZONA DÉBIL. Sostené 1s en el medio apretando el pecho." },
            { id: 22, nombre: "Remo con Polea a un Brazo", series: 4, repes: "10-12", nota: "Tracción limpia sin fatiga lumbar." },
            { id: 23, nombre: "Face Pulls (Jalón a la cara)", series: 4, repes: "15", nota: "Salud de hombro. Codos altos, peso moderado." },
            { id: 24, nombre: "Extensión sobre la Cabeza (Polea)", series: 4, repes: "12", nota: "Estira la cabeza larga del tríceps." },
            { id: 25, nombre: "Curl en Polea a una mano", series: 4, repes: "12", nota: "Polea a la altura de la mano. Tensión constante." }
        ]
    },
    "Domingo": { enfoque: "DESCANSO TOTAL", ejercicios: [] }
};

function cargarDia(dia) {
    diaActualCargado = dia; // Guardamos el día activo
    
    // Asegurar que estamos en la pantalla de entrenamiento y ocultar historial
    document.getElementById('pantalla-entreno').style.display = 'block';
    document.getElementById('pantalla-historial').style.display = 'none';
    document.getElementById('btn-historial').classList.remove('activo');

    // Marcar botón activo de forma exacta
    document.querySelectorAll('.selector-dias button').forEach(btn => {
        if (btn.getAttribute('data-dia') === dia) {
            btn.classList.add('activo');
        } else {
            btn.classList.remove('activo');
        }
    });

    const contenedor = document.getElementById('contenedor-rutina');
    const datosDia = rutina[dia];

    if (!datosDia) {
        contenedor.innerHTML = `<p style="color: var(--texto-mutado); text-align: center;">No hay rutina programada para el ${dia}. ¡Día de descanso!</p>`;
        document.getElementById('bloque-finalizar').style.display = 'none';
        return;
    }

    // Mostrar el botón de finalizar entrenamiento solo si hay ejercicios
    document.getElementById('bloque-finalizar').style.display = 'block';

   // ... (arriba queda igual)
    let html = `<h2 style="color: var(--azul-brillante); margin-bottom: 5px;">Rutina del ${dia}</h2>`;
    // CORRECCIÓN: Si dice undefined, probamos con .grupo o .musculo según tu objeto original
    const enfoque = datosDia.grupo || datosDia.musculo || "Entrenamiento del día";
    html += `<p style="color: var(--texto-mutado); font-size: 0.9rem; margin-bottom: 20px;">${enfoque}</p>`;

    datosDia.ejercicios.forEach((ejercicio, indexEj) => {
        html += `
            <div class="tarjeta-ejercicio">
                <h3>${ejercicio.nombre}</h3>
                <div class="info-series">📋 ${ejercicio.series} | ${ejercicio.repes}</div>
                ${ejercicio.nota ? `<div class="nota-tecnica">💡 ${ejercicio.nota}</div>` : ''}
                
                <table>
                    <thead>
                        <tr>
                            <th>SERIE</th>
                            <th>PESO (KG)</th>
                            <th>OK</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        const totalSeries = parseInt(ejercicio.series);
        for (let i = 1; i <= totalSeries; i++) {
            const key = `${dia}-${indexEj}-${i}`;
            html += `
                <tr id="fila-${key}">
                    <td>${i}</td>
                    <td>
                        <input type="number" id="input-${key}" class="input-peso" placeholder="--" onchange="guardarPeso('${key}')">
                    </td>
                    <td>
                        <!-- CORRECCIÓN: Arranca vacío y cambia con el click -->
                        <button class="btn-check" onclick="marcarOk('${key}')">✓</button>
                    </td>
                </tr>
            `;
        }
// ... (el resto de la función hacia abajo sigue exactamente igual)

        html += `
                    </tbody>
                </table>
            </div>
        `;
    });

    contenedor.innerHTML = html;
    restaurarPesos(dia, datosDia.ejercicios);
}

// Guarda el peso de forma inmediata en la libreta del día actual
function guardarPeso(key) {
    const valor = document.getElementById(`input-${key}`).value;
    localStorage.setItem(`peso-${key}`, valor);
}

// Restaura los últimos pesos anotados para el día consultado
function restaurarPesos(dia, ejercicios) {
    ejercicios.forEach((ejercicio, indexEj) => {
        const totalSeries = parseInt(ejercicio.series);
        for (let i = 1; i <= totalSeries; i++) {
            const key = `${dia}-${indexEj}-${i}`;
            const pesoGuardado = localStorage.getItem(`peso-${key}`);
            if (pesoGuardado) {
                const input = document.getElementById(`input-${key}`);
                if (input) input.value = pesoGuardado;
            }
        }
    });
}

function marcarOk(key) {
    // Buscamos la fila por su ID y luego el botón interno
    const fila = document.getElementById(`fila-${key}`);
    const boton = fila.querySelector('.btn-check');
    
    // Alternamos la clase 'activado' directamente en el botón
    boton.classList.toggle('activado');
}

// ==========================================
// MOTOR DE HISTORIAL CRONOLÓGICO
// ==========================================

function finalizarEntrenamiento() {
    if (!diaActualCargado || !rutina[diaActualCargado]) return;

    // Obtener la fecha de hoy formateada (Ej: "Viernes, 5/6/2026")
    const opcionesFecha = { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric' };
    const fechaHoy = new Date().toLocaleDateString('es-AR', opcionesFecha);
    
    const datosDia = rutina[diaActualCargado];
    let registroDelDia = {
        fecha: fechaHoy,
        diaSemana: diaActualCargado,
        grupo: datosDia.grupo || datosDia.enfoque || "Entrenamiento del día",
        ejercicios: []
    };

    let tieneDatos = false;

    // Recorrer los inputs de la pantalla para extraer lo que levantaste HOY
    datosDia.ejercicios.forEach((ejercicio, indexEj) => {
        let datosEjercicio = {
            nombre: ejercicio.nombre,
            series: []
        };

        const totalSeries = parseInt(ejercicio.series);
        for (let i = 1; i <= totalSeries; i++) {
            const key = `${diaActualCargado}-${indexEj}-${i}`;
            const input = document.getElementById(`input-${key}`);
            const fila = document.getElementById(`fila-${key}`);
            
            // CORRECCIÓN CLAVE: Buscamos el botón dentro de la fila para ver si está 'activado'
            let boton = null;
            if (fila) {
                boton = fila.querySelector('.btn-check');
            }
            
            const peso = input ? input.value : '';
            // Verificamos si el botón tiene la clase 'activado'
            const completada = boton ? boton.classList.contains('activado') : false;

            if (peso || completada) {
                tieneDatos = true;
            }

            datosEjercicio.series.push({
                numero: i,
                peso: peso || '--',
                completada: completada
            });
        }

        registroDelDia.ejercicios.push(datosEjercicio);
    });

    if (!tieneDatos) {
        alert("⚠️ No registraste ningún peso ni marcaste series completadas hoy. ¡Anotá algo antes de finalizar!");
        return;
    }

    // Recuperar el historial preexistente de LocalStorage o crear uno vacío
    let historial = JSON.parse(localStorage.getItem('historial_entrenamientos')) || [];
    
    // Guardar el nuevo registro al principio de la lista para ver lo último primero
    historial.unshift(registroDelDia);
    localStorage.setItem('historial_entrenamientos', JSON.stringify(historial));

    alert(`💪 ¡Entrenamiento del ${diaActualCargado} guardado en tu bitácora histórica!`);
    
    // Dirigir al usuario automáticamente a la pantalla de historial para ver el resumen
    verHistorial();
}

function mostrarHistorial() {
    const contenedor = document.getElementById('registro-historial');
    const historial = JSON.parse(localStorage.getItem('historial_entrenamientos')) || [];

    if (historial.length === 0) {
        contenedor.innerHTML = `<p style="color: var(--texto-mutado); text-align: center; margin-top: 20px;">No hay entrenamientos registrados en tu bitácora todavía. ¡Aparecerán acá cuando finalices tus rutinas!</p>`;
        return;
    }

    let html = '';
    historial.forEach((registro) => {
        html += `
            <div style="background: #1e1e1e; border: 1px solid #333; border-radius: 8px; padding: 15px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.2);">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #444; padding-bottom: 8px; margin-bottom: 12px;">
                    <span style="color: #5dade2; font-weight: bold; text-transform: capitalize;">📅 ${registro.fecha}</span>
                    <span style="background: #1f4e78; color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">${registro.diaSemana}</span>
                </div>
                <p style="color: #e0e0e0; font-size: 0.95rem; margin-bottom: 10px; font-style: italic;">Enfoque: ${registro.grupo}</p>
        `;

        registro.ejercicios.forEach(ej => {
            // Verificar si el ejercicio tuvo actividad en alguna serie
            const tieneActividad = ej.series.some(s => s.peso !== '--' || s.completada);
            
            if (tieneActividad) {
                html += `<p style="color: #f39c12; font-weight: bold; margin-top: 8px; margin-bottom: 4px; font-size: 0.9rem;">🏋️ ${ej.nombre}</p>`;
                html += `<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">`;
                
                ej.series.forEach(s => {
                    const estiloBadge = s.completada 
                        ? 'background: rgba(39, 174, 96, 0.2); border: 1px solid #27ae60; color: #2ecc71;' 
                        : 'background: #2a2a2a; border: 1px solid #444; color: #aaa;';
                    
                    html += `
                        <span style="font-size: 0.8rem; padding: 4px 8px; border-radius: 4px; ${estiloBadge}">
                            S${s.numero}: <strong>${s.peso} kg</strong> ${s.completada ? '✓' : ''}
                        </span>
                    `;
                });
                
                html += `</div>`;
            }
        });

        html += `</div>`;
    });

    contenedor.innerHTML = html;
}

// Llena el menú desplegable con los ejercicios que realmente existen en tu rutina
function actualizarSelectorEjercicios() {
    const select = document.getElementById('selector-ejercicio-filtro');
    if (!select) return;

    // Limpiar opciones viejas dejando solo la inicial
    select.innerHTML = '<option value="">-- Seleccionar un ejercicio --</option>';

    // Recorremos tu objeto 'rutina' para extraer los nombres únicos de los ejercicios
    let nombresEjercicios = [];
    Object.keys(rutina).forEach(dia => {
        rutina[dia].ejercicios.forEach(ej => {
            if (!nombresEjercicios.includes(ej.nombre)) {
                nombresEjercicios.push(ej.nombre);
            }
        });
    });

    // Ordenar alfabéticamente para que sea cómodo de buscar
    nombresEjercicios.sort().forEach(nombre => {
        const option = document.createElement('option');
        option.value = nombre;
        option.textContent = nombre;
        select.appendChild(option);
    });
}

function analizarProgresoEjercicio() {
    const ejercicioSeleccionado = document.getElementById('selector-ejercicio-filtro').value;
    const contenedorMetricas = document.getElementById('metricas-progreso');
    const contenedorTexto = document.getElementById('lista-metricas-texto');

    if (!ejercicioSeleccionado) {
        contenedorMetricas.style.display = 'none';
        contenedorTexto.innerHTML = '';
        if (miGraficoProgreso) miGraficoProgreso.destroy();
        return;
    }

    const historial = JSON.parse(localStorage.getItem('historial_entrenamientos')) || [];
    contenedorMetricas.style.display = 'block';

    let registrosData = [];

    // 1. Recorrer el historial al revés (de más viejo a más nuevo) para que el gráfico fluya hacia adelante en el tiempo
    [...historial].reverse().forEach(entreno => {
        const ejData = entreno.ejercicios.find(e => e.nombre === ejercicioSeleccionado);

        if (ejData) {
            const pesosValidos = ejData.series
                .map(s => parseFloat(s.peso))
                .filter(p => !isNaN(p) && p > 0);

            if (pesosValidos.length > 0) {
                const pesoMaximo = Math.max(...pesosValidos);
                const sumaPesos = pesosValidos.reduce((total, p) => total + p, 0);
                const promedio = parseFloat((sumaPesos / pesosValidos.length).toFixed(1));

                // Limpiar la fecha para dejar solo día y mes (Ej: "15/10") y que entre bien en el celu
                const fechaCorta = entreno.fecha.split(',')[1] || entreno.fecha;

                registrosData.push({
                    fecha: fechaCorta.trim(),
                    maximo: pesoMaximo,
                    promedio: promedio
                });
            }
        }
    });

    // Si ya existía un gráfico en pantalla, lo destruimos para que no se superpongan datos de ejercicios distintos
    if (miGraficoProgreso) {
        miGraficoProgreso.destroy();
    }

    if (registrosData.length === 0) {
        contenedorTexto.innerHTML = `<p style="color: var(--texto-mutado); font-size: 0.9rem; text-align: center; margin-top: 10px;">Aún no hay registros de peso guardados para este ejercicio en tu bitácora.</p>`;
        if(miGraficoProgreso) miGraficoProgreso.destroy();
        return;
    }

    // Separar los datos agrupados en arrays independientes para los ejes de Chart.js
    const etiquetasFechas = registrosData.map(r => r.fecha);
    const datosMaximos = registrosData.map(r => r.maximo);
    const datosPromedios = registrosData.map(r => r.promedio);

    // 2. CONFIGURACIÓN Y RENDERIZADO DEL GRÁFICO (Chart.js)
    const ctx = document.getElementById('graficoProgreso').getContext('2d');
    miGraficoProgreso = new Chart(ctx, {
        type: 'line', // Tipo de gráfico: Línea de progresión
        data: {
            labels: etiquetasFechas,
            datasets: [
                {
                    label: 'Peso Máximo (kg)',
                    data: datosMaximos,
                    borderColor: '#f39c12', // Línea Naranja para el Récord
                    backgroundColor: 'rgba(243, 156, 18, 0.1)',
                    borderWidth: 3,
                    tension: 0.2, // Curvatura sutil estética en los nodos
                    fill: true
                },
                {
                    label: 'Promedio Serie (kg)',
                    data: datosPromedios,
                    borderColor: '#5dade2', // Línea Azul punteada para el promedio
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5], // Formato punteado
                    tension: 0.2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#e0e0e0', font: { size: 10 } }
                }
            },
            scales: {
                x: {
                    grid: { color: '#333' },
                    ticks: { color: '#aaa', font: { size: 9 } }
                },
                y: {
                    grid: { color: '#333' },
                    ticks: { color: '#aaa', font: { size: 10 } }
                }
            }
        }
    });

    // 3. Renderizar el desglose de texto clásico abajo del gráfico (ordenado de nuevo a viejo para lectura cómoda)
    let htmlTexto = `<h3 style="color: #f39c12; font-size: 1rem; margin-top: 15px; margin-bottom: 12px; border-bottom: 1px dashed #555; padding-bottom: 5px;">Desglose Cronológico:</h3>`;

    registrosData.reverse().forEach(r => {
        htmlTexto += `
            <div style="display: flex; justify-content: space-between; align-items: center; background: #262626; padding: 8px 12px; border-radius: 6px; margin-bottom: 8px; font-size: 0.9rem; border-left: 3px solid #f39c12;">
                <span style="color: #aaa; font-size: 0.85rem;">📅 ${r.fecha}</span>
                <div>
                    <span style="margin-right: 15px;">🔥 Máx: <strong style="color: white;">${r.maximo} kg</strong></span>
                    <span>📊 Prom: <strong style="color: #5dade2;">${r.promedio} kg</strong></span>
                </div>
            </div>
        `;
    });

    contenedorTexto.innerHTML = htmlTexto;
}