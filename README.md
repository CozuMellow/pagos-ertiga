# Pagos Suzuki Ertiga

Control de pagos del Suzuki Ertiga: saldo, avance, calendario mensual e historial de depósitos.

- **App:** https://cozumellow.github.io/pagos-ertiga/
- **Datos:** `data/pagos.json` (plan y lista de pagos).
- **Avisos:** cada pago nuevo manda una notificación al celular por [ntfy](https://ntfy.sh) (workflow `.github/workflows/aviso.yml`).

## Registrar pagos (administrador)

1. Crea un token en GitHub → Settings → Developer settings → Fine-grained tokens, con acceso solo a `pagos-ertiga` y permiso **Contents: Read and write**.
2. En la app, abre **Modo administrador** al final de la página y pega el token. Se guarda solo en ese dispositivo.

## Recibir avisos en el celular

1. Instala la app **ntfy** (Android o iPhone).
2. Toca **+** y suscríbete al canal que te pasó el administrador.

El nombre del canal se guarda en el secreto del repositorio `NTFY_TOPIC` (Settings → Secrets and variables → Actions).
