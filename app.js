async function obtenerCoordenadas(ciudad) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${ciudad}`;
    const response = await fetch(url, { 
        headers: { 'User-Agent': 'WebApp (ejemplo@example.com)' } 
    });
    const datos = await response.json();
    if (datos.length > 0) {
        return [parseFloat(datos[0].lat), parseFloat(datos[0].lon)];
    } else {
        alert(`No se encontraron coordenadas para ${ciudad}`);
        return null;
    }
}

async function obtenerDistanciaOSRM(origen, destino) {
    const coordOrigen = await obtenerCoordenadas(origen);
    const coordDestino = await obtenerCoordenadas(destino);

    if (!coordOrigen || !coordDestino) return [null, null];

    const url = `https://router.project-osrm.org/route/v1/driving/${coordOrigen[1]},${coordOrigen[0]};${coordDestino[1]},${coordDestino[0]}?overview=false`;
    const response = await fetch(url);
    const datos = await response.json();

    if (datos.routes && datos.routes.length > 0) {
        const distanciaKm = datos.routes[0].distance / 1000;
        const duracionMin = datos.routes[0].duration / 60;
        return [distanciaKm, duracionMin];
    } else {
        alert(`No se pudo calcular la ruta entre ${origen} y ${destino}`);
        return [null, null];
    }
}

document.getElementById('calcular').addEventListener('click', async () => {
    const origen = document.getElementById('origen').value.trim();
    const destinos = document.getElementById('destinos').value.split(',').map(d => d.trim());

    if (!origen || destinos.length === 0) {
        alert('Ingresa origen y al menos un destino');
        return;
    }

    let distanciaTotal = 0;
    let tiempoTotal = 0;
    let resultadosHTML = '<h2>Resultados de rutas:</h2><ul>';

    let ciudadActual = origen;
    for (let destino of destinos) {
        const [distancia, tiempo] = await obtenerDistanciaOSRM(ciudadActual, destino);
        if (distancia && tiempo) {
            resultadosHTML += `<li>De ${ciudadActual} a ${destino}: ${distancia.toFixed(2)} km, ${tiempo.toFixed(1)} min</li>`;
            distanciaTotal += distancia;
            tiempoTotal += tiempo;
            ciudadActual = destino;
        }
    }
    resultadosHTML += `</ul><h3>Resumen final:</h3>`;
    resultadosHTML += `<p>Distancia total: ${distanciaTotal.toFixed(2)} km</p>`;
    resultadosHTML += `<p>Tiempo total estimado: ${tiempoTotal.toFixed(1)} minutos</p>`;

    document.getElementById('resultados').innerHTML = resultadosHTML;
});
