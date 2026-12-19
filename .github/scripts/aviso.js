// Compara data/pagos.json con la versión anterior y manda un aviso por cada pago nuevo.
const { execSync } = require('child_process');
const fs = require('fs');

const topic = process.env.NTFY_TOPIC;
if (!topic) { console.log('Falta el secreto NTFY_TOPIC; no se envía aviso.'); process.exit(0); }

const now = JSON.parse(fs.readFileSync('data/pagos.json', 'utf8'));
let before = { pagos: [] };
try { before = JSON.parse(execSync('git show HEAD~1:data/pagos.json', { encoding: 'utf8' })); } catch (e) {}

const prev = new Set((before.pagos || []).map(p => p.id));
const nuevos = (now.pagos || []).filter(p => !prev.has(p.id));
if (!nuevos.length) { console.log('Sin pagos nuevos.'); process.exit(0); }

(async () => {
  for (const p of nuevos) {
    const body = 'Hay un registro nuevo. Abre la app para consultar los detalles.';
    const r = await fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
      method: 'POST',
      headers: { Title: 'Pagos Ertiga', Tags: 'moneybag', Click: process.env.APP_URL },
      body,
    });
    console.log('Aviso', r.status);
    if (!r.ok) process.exitCode = 1;
  }
})().catch(() => { console.error('Error de envío.'); process.exitCode = 1; });
