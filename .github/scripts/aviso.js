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

const money = n => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0);
const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fdate = s => { const [y, m, d] = String(s).split('-'); return Number(d) + ' ' + MESES[Number(m) - 1] + ' ' + y; };
const plan = now.plan || {};
const pagado = (plan.enganche || 0) + (now.pagos || []).reduce((a, p) => a + (+p.monto || 0), 0);
const saldo = Math.max(0, (plan.precio || 0) - pagado);

(async () => {
  for (const p of nuevos) {
    const body = 'Monto: ' + money(p.monto) + '\nFecha: ' + fdate(p.fecha) + '\nForma de pago: ' + (p.nota || '—') + '\nSaldo restante: ' + money(saldo);
    const r = await fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
      method: 'POST',
      headers: { Title: 'Pago Suzuki Ertiga: ' + money(p.monto), Tags: 'moneybag', Click: process.env.APP_URL },
      body,
    });
    console.log('Aviso', p.id, r.status);
    if (!r.ok) process.exitCode = 1;
  }
})();
