import db from './db.js';

const insert = db.prepare('INSERT INTO intents (pregunta, respuesta, tags) VALUES (?, ?, ?)');
const countStmt = db.prepare('SELECT COUNT(*) as c FROM intents');
const { c } = countStmt.get();

if (c > 0) {
  console.log('Intents already seeded.');
  process.exit(0);
}

const data = [
  ['¿Cuál es tu nombre?', 'Soy MiniBot, ¡mucho gusto!', 'bot,intro'],
  ['¿Qué puedes hacer?', 'Respondo preguntas frecuentes y doy sugerencias si no entiendo.', 'bot,capabilities'],
  ['¿Cómo agrego nuevas preguntas?', 'Usa POST /api/intents o la página #/admin para entrenarme.', 'admin,train'],
  ['¿Tienes documentación?', 'Sí, visita /docs para ver el OpenAPI.', 'docs,swagger'],
  ['¿Cuál es tu estado?', 'Estoy funcionando correctamente. Revisa /health.', 'health'],
  ['¿Cómo proteges mis datos?', 'Uso HTTPS (en despliegue), Helmet y buenas prácticas básicas.', 'security'],
  ['¿Tienes límite de tiempo de respuesta?', 'Sí, apunto a <5s. El backend tiene un guard de timeout.', 'sla'],
  ['¿Cómo te despliego?', 'Puedes usar Docker o un servicio en la nube.', 'deploy'],
  ['¿Dónde guardas la información?', 'Persisto intenciones en SQLite; en producción migraría a PostgreSQL.', 'db'],
  ['¿Qué pasa si no entiendes?', 'Te ofrezco sugerencias similares: hasta 3 opciones.', 'fallback']
];

db.transaction(() => {
  for (const [p, r, t] of data) insert.run(p, r, t);
})();

console.log('Seed complete: inserted', data.length, 'intents.');
process.exit(0);
