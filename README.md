# Estudiar en China

Web estática, sin compilación. `iniciar-estudiar-china.bat` la abre en http://localhost:3140.

- `config.js`: WhatsApp, oficina, horario, cambio yuan/FCFA, seguro médico (800 ¥ para todas) y, por ciudad, gastos y alquiler al mes (estimaciones).
- `data/universidades.js`: residencia, tasa, plazo e idioma de cada universidad.
- `data/carreras.js`: se genera. Para cambiarlo: `_raw/extraer.py` (7 de Harbin y Changchun), `_raw/nuevas.txt` (las otras 11 y los cursos de chino añadidos) y `_raw/generar.py`.

Pendiente: precio de la Universidad Médica de Harbin (añadirlo en `_raw/extraer.py`) y tarifas 2027/28 de Jilin.


La página separa dos etapas: primero el año de chino (`#idioma`), después la carrera (`#carreras`). Alojamiento y gastos se calculan siempre a 12 meses.
