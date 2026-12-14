# Configuración DNS de Correo Transaccional (SPF, DKIM y DMARC)

Para garantizar entregabilidad en producción y evitar que los correos enviados desde `@mialberdi.com.ar` (por ejemplo `no-reply@mialberdi.com.ar`) caigan en spam, el dominio de envío debe contar con registros **SPF**, **DKIM** y **DMARC** en el proveedor DNS.

## 1. Desarrollo Local (Mailpit)

En desarrollo local no se requieren registros DNS. Levantando Docker Compose (`pnpm dev:db`) se inicia **Mailpit**:

- **SMTP**: `localhost:1025` (`SMTP_HOST=localhost`, `SMTP_PORT=1025`, `SMTP_SECURE=false`, `SMTP_USER=` vacío, `SMTP_PASS=` vacío)
- **Web UI**: `http://localhost:8025`

## 2. MVP / QA (Gmail SMTP)

Para pruebas en QA/MVP usando una cuenta de Google con verificación en dos pasos y Contraseña de Aplicación:

- `SMTP_HOST=smtp.gmail.com`
- `SMTP_PORT=465`
- `SMTP_SECURE=true`
- `SMTP_USER=<cuenta>@gmail.com`
- `SMTP_PASS=<app-password>`

## 3. Producción (Dominio Propio: `mialberdi.com.ar`)

Al utilizar un proveedor transaccional con dominio verificado (Resend, Brevo o Amazon SES), configurar en la zona DNS del dominio:

### SPF (`TXT` en `@` o subdominio de envío)
Autoriza al proveedor SMTP a enviar correos en nombre del dominio:
```txt
v=spf1 include:_spf.<proveedor> ~all
```
*(Reemplazar `include:_spf.<proveedor>` por el valor exacto provisto por Resend/Brevo/SES; no tener más de un registro `v=spf1` por host).*

### DKIM (`TXT` o `CNAME` en `<selector>._domainkey`)
Firma criptográficamente cada correo saliente. Cargar los 1–3 registros `CNAME` o `TXT` generados por el panel del proveedor SMTP en el DNS del dominio y verificar su propagación.

### DMARC (`TXT` en `_dmarc`)
Define la política ante fallos de alineación SPF/DKIM y habilita reportes:
```txt
v=DMARC1; p=quarantine; rua=mailto:postmaster@mialberdi.com.ar; pct=100; adkim=r; aspf=r
```
*(Iniciar con `p=none` para monitorear reportes `rua`, luego pasar a `p=quarantine` y finalmente `p=reject`).*
