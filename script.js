
        let currentChart = null;

        // SWITCH TABS
        function switchTab(tab) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

            // Show selected tab
            document.getElementById(tab).classList.add('active');
            event.target.classList.add('active');
        }

        // ============ RAÍCES DE ECUACIONES ============

        function loadExampleEcuaciones() {
            document.getElementById('ecuacion').value = 'x^3 - 6*x + 2';
            document.getElementById('rango-a').value = '0';
            document.getElementById('rango-b').value = '3';
            document.getElementById('metodo-ec').value = 'bisection';
            document.getElementById('tolerancia-ec').value = '0.0001';
        }

        function resolverEcuacion() {
            const ecuacion = document.getElementById('ecuacion').value;
            const a = parseFloat(document.getElementById('rango-a').value);
            const b = parseFloat(document.getElementById('rango-b').value);
            const metodo = document.getElementById('metodo-ec').value;
            const tolerancia = parseFloat(document.getElementById('tolerancia-ec').value);

            if (!ecuacion || isNaN(a) || isNaN(b)) {
                alert('Por favor completa todos los campos');
                return;
            }

            let resultado, pasos = [];

            if (metodo === 'bisection') {
                resultado = metodoBiseccion(ecuacion, a, b, tolerancia, pasos);
            } else if (metodo === 'newton') {
                resultado = metodoNewton(ecuacion, a, tolerancia, pasos);
            } else {
                resultado = metodoSecante(ecuacion, a, b, tolerancia, pasos);
            }

            mostrarResultadosEcuaciones(resultado, pasos, ecuacion, a, b);
        }

        function metodoBiseccion(ecuacion, a, b, tolerancia, pasos) {
            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Método de Bisección</strong> - Búsqueda entre [${a}, ${b}]</span>
            </div>`);

            let fa = evaluarEcuacion(ecuacion, a);
            let fb = evaluarEcuacion(ecuacion, b);

            pasos.push(`<div class="step">
                <span class="step-number">2</span>
                <span class="step-content"><strong>Verificación:</strong> f(a) = ${fa.toFixed(4)}, f(b) = ${fb.toFixed(4)}</span>
            </div>`);

            if (fa * fb > 0) {
                pasos.push(`<div class="step" style="border-left-color: #ef4444;">
                    <span class="step-number">✗</span>
                    <span class="step-content"><strong style="color: #ef4444;">Error:</strong> No existe cambio de signo en el rango</span>
                </div>`);
                return { raiz: null, iteraciones: 0, pasos };
            }

            let iteracion = 0;
            let c, fc, ancho;

            while (true) {
                iteracion++;
                c = (a + b) / 2;
                fc = evaluarEcuacion(ecuacion, c);
                ancho = Math.abs(b - a);

                pasos.push(`<div class="step">
                    <span class="step-number">${iteracion + 2}</span>
                    <span class="step-content"><strong>Iteración ${iteracion}:</strong> c = ${c.toFixed(6)}, f(c) = ${fc.toFixed(6)}, ancho = ${ancho.toFixed(6)}</span>
                </div>`);

                if (Math.abs(fc) < tolerancia || ancho < tolerancia) {
                    break;
                }

                if (fa * fc < 0) {
                    b = c;
                    fb = fc;
                } else {
                    a = c;
                    fa = fc;
                }

                if (iteracion > 100) break;
            }

            return { raiz: c, iteraciones, pasos };
        }

        function metodoNewton(ecuacion, x0, tolerancia, pasos) {
            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Método de Newton-Raphson</strong> - Punto inicial x₀ = ${x0}</span>
            </div>`);

            let x = x0;
            let iteracion = 0;

            while (iteracion < 100) {
                iteracion++;
                let fx = evaluarEcuacion(ecuacion, x);
                let fpx = (evaluarEcuacion(ecuacion, x + 0.0001) - fx) / 0.0001;

                if (Math.abs(fpx) < 1e-10) {
                    pasos.push(`<div class="step" style="border-left-color: #ef4444;">
                        <span class="step-number">✗</span>
                        <span class="step-content"><strong style="color: #ef4444;">Error:</strong> Derivada muy cercana a cero</span>
                    </div>`);
                    break;
                }

                let x_nuevo = x - fx / fpx;

                pasos.push(`<div class="step">
                    <span class="step-number">${iteracion + 1}</span>
                    <span class="step-content"><strong>Iteración ${iteracion}:</strong> x = ${x.toFixed(6)}, f(x) = ${fx.toFixed(6)}, x_nuevo = ${x_nuevo.toFixed(6)}</span>
                </div>`);

                if (Math.abs(x_nuevo - x) < 1e-10) {
                    x = x_nuevo;
                    break;
                }

                x = x_nuevo;
            }

            return { raiz: x, iteraciones, pasos };
        }

        function metodoSecante(ecuacion, x0, x1, tolerancia, pasos) {
            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Método de la Secante</strong> - Puntos iniciales x₀ = ${x0}, x₁ = ${x1}</span>
            </div>`);

            let iteracion = 0;
            let x_prev = x0;
            let x_curr = x1;

            while (iteracion < 100) {
                iteracion++;
                let f_prev = evaluarEcuacion(ecuacion, x_prev);
                let f_curr = evaluarEcuacion(ecuacion, x_curr);

                if (Math.abs(f_curr - f_prev) < 1e-10) break;

                let x_next = x_curr - (f_curr * (x_curr - x_prev)) / (f_curr - f_prev);

                pasos.push(`<div class="step">
                    <span class="step-number">${iteracion + 1}</span>
                    <span class="step-content"><strong>Iteración ${iteracion}:</strong> x_next = ${x_next.toFixed(6)}, f(x_next) = ${evaluarEcuacion(ecuacion, x_next).toFixed(6)}</span>
                </div>`);

                if (Math.abs(x_next - x_curr) < tolerancia) {
                    x_curr = x_next;
                    break;
                }

                x_prev = x_curr;
                x_curr = x_next;
            }

            return { raiz: x_curr, iteraciones, pasos };
        }

        function evaluarEcuacion(ecuacion, x) {
            try {
                let expr = ecuacion.replace(/x/g, `(${x})`);
                return math.evaluate(expr);
            } catch (e) {
                return NaN;
            }
        }

        function mostrarResultadosEcuaciones(resultado, pasos, ecuacion, a, b) {
            const div = document.getElementById('resultados-ecuaciones');

            if (resultado.raiz === null) {
                div.innerHTML = pasos.join('');
                div.classList.remove('hidden');
                return;
            }

            let html = '<h3><i class="fas fa-check-circle"></i> Solución Encontrada</h3>';
            html += pasos.join('');

            html += `
                <div class="result-box">
                    <h4>RAÍZ DE LA ECUACIÓN</h4>
                    <div class="result-value">x = ${resultado.raiz.toFixed(6)}</div>
                    <p style="margin-top: 10px;">Iteraciones: ${resultado.iteraciones}</p>
                </div>
            `;

            // Gráfico
            html += '<div class="chart-container"><canvas id="grafico-ecuaciones"></canvas></div>';

            div.innerHTML = html;
            div.classList.remove('hidden');

            setTimeout(() => {
                graficarEcuacion(ecuacion, a, b, resultado.raiz);
            }, 100);
        }

        function graficarEcuacion(ecuacion, a, b, raiz) {
            const canvas = document.getElementById('grafico-ecuaciones');
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            
            // Datos
            const puntos = [];
            const labels = [];
            const step = (b - a) / 100;

            for (let x = a; x <= b; x += step) {
                const y = evaluarEcuacion(ecuacion, x);
                if (!isNaN(y) && isFinite(y)) {
                    puntos.push(y);
                    labels.push(x.toFixed(2));
                }
            }

            if (currentChart) currentChart.destroy();

            currentChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: `Función: ${ecuacion}`,
                            data: puntos,
                            borderColor: '#1e40af',
                            backgroundColor: 'rgba(30, 64, 175, 0.1)',
                            borderWidth: 3,
                            pointRadius: 0,
                            tension: 0.4,
                            fill: true
                        },
                        {
                            label: `Raíz ≈ ${raiz.toFixed(4)}`,
                            data: [{x: raiz, y: 0}],
                            type: 'scatter',
                            pointRadius: 8,
                            pointBackgroundColor: '#10b981',
                            pointBorderColor: '#065f46',
                            pointBorderWidth: 2
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        // ============ ECUACIONES DIFERENCIALES ============

        function loadExampleDiferenciales() {
            document.getElementById('edo').value = '0.5*y';
            document.getElementById('cond-inicial').value = '1';
            document.getElementById('x-inicial').value = '0';
            document.getElementById('x-final').value = '5';
            document.getElementById('paso-h').value = '0.1';
        }

        function resolverDiferencial() {
            const edo = document.getElementById('edo').value;
            const y0 = parseFloat(document.getElementById('cond-inicial').value);
            const x0 = parseFloat(document.getElementById('x-inicial').value);
            const xf = parseFloat(document.getElementById('x-final').value);
            const h = parseFloat(document.getElementById('paso-h').value);

            if (!edo || isNaN(y0) || isNaN(x0) || isNaN(xf) || isNaN(h)) {
                alert('Por favor completa todos los campos');
                return;
            }

            const resultado = metodoRungeKutta4(edo, x0, y0, xf, h);
            mostrarResultadosDiferenciales(resultado, edo);
        }

        function metodoRungeKutta4(edo, x0, y0, xf, h) {
            let pasos = [];
            let datos = { x: [x0], y: [y0] };

            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Método Runge-Kutta 4to Orden</strong> - dy/dx = ${edo}</span>
            </div>`);

            pasos.push(`<div class="step">
                <span class="step-number">2</span>
                <span class="step-content"><strong>Condición inicial:</strong> y(${x0}) = ${y0}, Paso h = ${h}</span>
            </div>`);

            let x = x0;
            let y = y0;
            let paso_num = 0;

            while (x < xf) {
                paso_num++;
                let k1 = h * evaluarEdo(edo, x, y);
                let k2 = h * evaluarEdo(edo, x + h/2, y + k1/2);
                let k3 = h * evaluarEdo(edo, x + h/2, y + k2/2);
                let k4 = h * evaluarEdo(edo, x + h, y + k3);

                y = y + (k1 + 2*k2 + 2*k3 + k4) / 6;
                x = x + h;

                datos.x.push(x.toFixed(2));
                datos.y.push(y);

                if (paso_num <= 5) {
                    pasos.push(`<div class="step">
                        <span class="step-number">${paso_num + 2}</span>
                        <span class="step-content"><strong>Paso ${paso_num}:</strong> x = ${x.toFixed(2)}, y = ${y.toFixed(6)}</span>
                    </div>`);
                } else if (paso_num === 6) {
                    pasos.push(`<div class="step">
                        <span class="step-number">...</span>
                        <span class="step-content"><strong>Continuando iteraciones...</strong></span>
                    </div>`);
                }
            }

            return { datos, pasos, iteraciones: paso_num };
        }

        function evaluarEdo(edo, x, y) {
            try {
                let expr = edo.replace(/x/g, `(${x})`).replace(/y/g, `(${y})`);
                return math.evaluate(expr);
            } catch (e) {
                return 0;
            }
        }

        function mostrarResultadosDiferenciales(resultado, edo) {
            const div = document.getElementById('resultados-diferenciales');

            let html = '<h3><i class="fas fa-check-circle"></i> Solución de la EDO</h3>';
            html += resultado.pasos.join('');

            html += `
                <div class="result-box">
                    <h4>SOLUCIÓN COMPLETA</h4>
                    <div class="result-value">${resultado.iteraciones} puntos calculados</div>
                    <p style="margin-top: 10px;">Última aproximación: y(${Math.max(...resultado.datos.x)}) ≈ ${Math.max(...resultado.datos.y).toFixed(6)}</p>
                </div>
            `;

            html += '<div class="chart-container"><canvas id="grafico-diferencial"></canvas></div>';

            div.innerHTML = html;
            div.classList.remove('hidden');

            setTimeout(() => {
                graficarDiferencial(resultado.datos);
            }, 100);
        }

        function graficarDiferencial(datos) {
            const canvas = document.getElementById('grafico-diferencial');
            if (!canvas) return;

            const ctx = canvas.getContext('2d');

            if (currentChart) currentChart.destroy();

            currentChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: datos.x,
                    datasets: [{
                        label: 'Solución y(x)',
                        data: datos.y,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        pointRadius: 3,
                        pointBackgroundColor: '#059669',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    }
                }
            });
        }

        // ============ INTERPOLACIÓN ============

        function loadExampleInterpolacion() {
            document.getElementById('puntos-data').value = '0,15 2,18 4,22 6,25 8,27';
            document.getElementById('x-interpolar').value = '5';
            document.getElementById('metodo-int').value = 'lagrange';
        }

        function resolverInterpolacion() {
            const puntos_texto = document.getElementById('puntos-data').value;
            const x_interp = parseFloat(document.getElementById('x-interpolar').value);
            const metodo = document.getElementById('metodo-int').value;

            if (!puntos_texto || isNaN(x_interp)) {
                alert('Por favor completa todos los campos');
                return;
            }

            const puntos = parsearPuntos(puntos_texto);
            if (puntos.length < 2) {
                alert('Se requieren al menos 2 puntos');
                return;
            }

            let resultado;
            if (metodo === 'lagrange') {
                resultado = interpolacionLagrange(puntos, x_interp);
            } else if (metodo === 'newton') {
                resultado = interpolacionNewton(puntos, x_interp);
            } else {
                resultado = interpolacionLineal(puntos, x_interp);
            }

            mostrarResultadosInterpolacion(resultado, puntos, x_interp, metodo);
        }

        function parsearPuntos(texto) {
            const puntos = [];
            const items = texto.trim().split(/\s+/);
            
            for (let item of items) {
                const [x, y] = item.split(',').map(Number);
                if (!isNaN(x) && !isNaN(y)) {
                    puntos.push({x, y});
                }
            }
            return puntos;
        }

        function interpolacionLagrange(puntos, x) {
            let pasos = [];
            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Interpolación de Lagrange</strong> con ${puntos.length} puntos</span>
            </div>`);

            pasos.push(`<div class="step">
                <span class="step-number">2</span>
                <span class="step-content"><strong>Puntos:</strong> ${puntos.map(p => `(${p.x}, ${p.y})`).join(', ')}</span>
            </div>`);

            let resultado = 0;
            let detalles = [];

            for (let i = 0; i < puntos.length; i++) {
                let L = 1;
                let formula = '';

                for (let j = 0; j < puntos.length; j++) {
                    if (i !== j) {
                        L *= (x - puntos[j].x) / (puntos[i].x - puntos[j].x);
                        formula += `((${x}) - ${puntos[j].x}) / (${puntos[i].x} - ${puntos[j].x}) × `;
                    }
                }

                resultado += puntos[i].y * L;
                detalles.push(`L${i}(${x}) = ${L.toFixed(6)}`);
            }

            pasos.push(`<div class="step">
                <span class="step-number">3</span>
                <span class="step-content"><strong>Cálculo de polinomios base:</strong><br>${detalles.join('<br>')}</span>
            </div>`);

            pasos.push(`<div class="step">
                <span class="step-number">4</span>
                <span class="step-content"><strong>Fórmula:</strong> P(x) = ${puntos.map((p, i) => `${p.y}×L${i}(x)`).join(' + ')}</span>
            </div>`);

            return { resultado, pasos, puntos, x };
        }

        function interpolacionNewton(puntos, x) {
            let pasos = [];
            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Polinomio de Newton</strong> con ${puntos.length} puntos</span>
            </div>`);

            // Tabla de diferencias divididas
            let tabla = puntos.map(p => [p.y]);

            for (let i = 1; i < puntos.length; i++) {
                for (let j = 0; j < puntos.length - i; j++) {
                    tabla[j][i] = (tabla[j][i-1] - tabla[j+1][i-1]) / (puntos[j].x - puntos[j+i].x);
                }
            }

            pasos.push(`<div class="step">
                <span class="step-number">2</span>
                <span class="step-content"><strong>Tabla de diferencias divididas calculada</strong></span>
            </div>`);

            let resultado = tabla[0][0];
            let termino = 1;

            for (let i = 1; i < puntos.length; i++) {
                termino *= (x - puntos[i-1].x);
                resultado += tabla[0][i] * termino;
            }

            pasos.push(`<div class="step">
                <span class="step-number">3</span>
                <span class="step-content"><strong>Evaluación en x = ${x}:</strong> P(${x}) = ${resultado.toFixed(6)}</span>
            </div>`);

            return { resultado, pasos, puntos, x };
        }

        function interpolacionLineal(puntos, x) {
            let pasos = [];
            
            // Encontrar intervalo
            let i = 0;
            while (i < puntos.length - 1 && puntos[i+1].x < x) i++;

            let x0 = puntos[i].x, y0 = puntos[i].y;
            let x1 = puntos[i+1].x, y1 = puntos[i+1].y;

            pasos.push(`<div class="step">
                <span class="step-number">1</span>
                <span class="step-content"><strong>Interpolación Lineal</strong> entre puntos (${x0}, ${y0}) y (${x1}, ${y1})</span>
            </div>`);

            let m = (y1 - y0) / (x1 - x0);
            pasos.push(`<div class="step">
                <span class="step-number">2</span>
                <span class="step-content"><strong>Pendiente:</strong> m = (${y1} - ${y0}) / (${x1} - ${x0}) = ${m.toFixed(6)}</span>
            </div>`);

            let resultado = y0 + m * (x - x0);
            pasos.push(`<div class="step">
                <span class="step-number">3</span>
                <span class="step-content"><strong>Ecuación:</strong> y = ${y0} + ${m.toFixed(6)} × (${x} - ${x0})<br><strong>Resultado:</strong> y = ${resultado.toFixed(6)}</span>
            </div>`);

            return { resultado, pasos, puntos, x };
        }

        function mostrarResultadosInterpolacion(resultado, puntos, x_interp, metodo) {
            const div = document.getElementById('resultados-interpolacion');

            let html = '<h3><i class="fas fa-check-circle"></i> Interpolación Completada</h3>';
            html += resultado.pasos.join('');

            html += `
                <div class="result-box">
                    <h4>VALOR INTERPOLADO</h4>
                    <div class="result-value">f(${x_interp}) ≈ ${resultado.resultado.toFixed(6)}</div>
                    <p style="margin-top: 10px;">Método: ${metodo === 'lagrange' ? 'Lagrange' : metodo === 'newton' ? 'Newton' : 'Lineal'}</p>
                </div>
            `;

            html += '<div class="chart-container"><canvas id="grafico-interpolacion"></canvas></div>';

            div.innerHTML = html;
            div.classList.remove('hidden');

            setTimeout(() => {
                graficarInterpolacion(puntos, resultado.resultado, x_interp);
            }, 100);
        }

        function graficarInterpolacion(puntos, y_interp, x_interp) {
            const canvas = document.getElementById('grafico-interpolacion');
            if (!canvas) return;

            const ctx = canvas.getContext('2d');

            if (currentChart) currentChart.destroy();

            // Ordenar puntos por x
            const puntos_ordenados = [...puntos].sort((a, b) => a.x - b.x);

            currentChart = new Chart(ctx, {
                type: 'scatter',
                data: {
                    datasets: [
                        {
                            label: 'Puntos dados',
                            data: puntos_ordenados,
                            pointRadius: 6,
                            pointBackgroundColor: '#1e40af',
                            pointBorderColor: '#1e3a8a',
                            pointBorderWidth: 2,
                            showLine: true,
                            borderColor: '#1e40af',
                            borderWidth: 2,
                            fill: false,
                            tension: 0.4
                        },
                        {
                            label: `Valor interpolado`,
                            data: [{x: x_interp, y: y_interp}],
                            pointRadius: 10,
                            pointBackgroundColor: '#10b981',
                            pointBorderColor: '#065f46',
                            pointBorderWidth: 3
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        x: {
                            type: 'linear',
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Cargar ejemplo al iniciar
        window.addEventListener('load', () => {
            console.log('Calculadora cargada correctamente');
        });