// Datos que puede cambiar la agencia sin tocar nada más
window.CONFIG = {
  whatsapp: '905466175501',
  telefono: '+90 546 617 55 01',
  oficina: 'Cruce de los semáforos de Banapá, junto al Ministerio de Hacienda · Malabo',
  horario: 'Lunes a viernes, de 8:00 a 13:00',
  cambio: 100,         // 1 yuan (¥) = 100 FCFA. Cambio fijo con margen: el real sube y baja, pero no suele pasar de 100
  seguro: 800,         // seguro médico al año, en yuanes: el mismo en todas las universidades (80.000 FCFA)
  // Por ciudad, en yuanes al mes: [comida y otros gastos, alquiler de una habitación en piso compartido]. Son estimaciones
  vida: {Beijing: [1000, 2200], Shanghai: [1000, 2400], Guangzhou: [900, 1200], Hangzhou: [900, 1300], Nanjing: [800, 1100], Wuhan: [800, 700], Wuxi: [800, 900], Jinhua: [700, 700], Harbin: [700, 700], Changchun: [700, 700], Yichun: [700, 600]},
  redondeo: 5000       // los precios en FCFA se redondean a este múltiplo
};
