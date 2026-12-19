// Compara data/pagos.json con la versión anterior y manda un aviso por cada pago nuevo.
const { execSync } = require('child_process');
const fs = require('fs');

// Si falta una versión, nunca tomar todo el historial como pagos nuevos.
function payments(src) {
  const rows = JSON.parse(src).pagos;
  if (!Array.isArray(rows) || rows.some(p => typeof p?.id !== 'string' || !p.id.trim())) throw Error();
  const ids = new Set(rows.map(p => p.id));
  if (ids.size !== rows.length) throw Error();
  return ids;
}
let nuevos;
try {
  const before = payments(execSync('git show HEAD~1:data/pagos.json', { encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }));
  const now = payments(fs.readFileSync('data/pagos.json', 'utf8'));
  nuevos = [...now].filter(id => !before.has(id));
} catch {
  console.error('::error::No se pudo comparar el historial. Se omitieron los avisos para evitar duplicados.');
  process.exit(1);
}
if (!nuevos.length) { console.log('Sin pagos nuevos.'); process.exit(0); }
const topic = process.env.NTFY_TOPIC;
if (!topic || !/^[a-zA-Z0-9_-]{1,64}$/.test(topic)) {
  console.error('::error::Se necesita configurar NTFY_TOPIC. No se envió ningún aviso.');
  process.exit(1);
}
(async () => {
  for (let i = 0; i < nuevos.length; i++) {
    const body = 'Hay un registro nuevo. Abre la app para consultar los detalles.';
    const r = await fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: { Title: 'Pagos Ertiga', Tags: 'moneybag', Click: process.env.APP_URL },
      body,
    });
    console.log('Aviso', r.status);
    if (!r.ok) process.exitCode = 1;
  }
})().catch(() => { console.error('Error de envío.'); process.exitCode = 1; });
