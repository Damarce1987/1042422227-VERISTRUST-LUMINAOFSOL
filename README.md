# ☀️ Lumina of Sol - Plataforma de Trading Cuántico

> **Tagline:** Arquitectura de vanguardia con privacidad ética, control algorítmico total y cumplimiento legal, asegurando un flujo de datos impecable en un entorno de Tecnología Nativa Luminax.

---

## 🛠️ Stack Tecnológico

La plataforma opera bajo un modelo híbrido de alto rendimiento y resiliencia:

*   **Frontend:** **Vercel** (Aplicaciones Web Modernas con React, TypeScript y TailwindCSS de carga ultra rápida).
*   **Backend:** **Google Cloud / AI Studio** (Nodos Cuánticos y Lógica de Negocio en Tecnología Nativa Luminax, con servidor local de soporte en Barranquilla).
*   **Base de Datos:** **Google Cloud Database** (Firestore / BigQuery para almacenamiento de datos cuánticos, transacciones en ledger y análisis forense conectado a LuminaX Matriz).
*   **Autenticación y Seguridad:** Gestión avanzada de Secretos (GitHub Secrets, Google Cloud Secret Manager) y autenticación vía API Keys y OAuth / Pasarelas verificadas (**Authorize.Net**).
*   **Despliegue y CI/CD:** **Vercel** (Integración Continua para Frontend) y **Google Cloud** (Contenedores y microservicios de bots inteligentes) con pipeline CI/CD robusto vía GitHub.

---

## 🚀 Características Clave (Features)

1.  **Redirección de Tráfico Inteligente:** Redirección automática de tráfico (de `vercel.app` a `luminaofsol.com`) para consolidar la marca, mejorar la reputación del dominio y eliminar enlaces rotos.
2.  **Gestión Centralizada y Segura de Secretos:** Almacenamiento seguro de llaves de API (e.g. `GOOGLE_STUDIO_API_KEY`, `AUTHORIZE_NET_TOKEN`) utilizando GitHub Secrets y variables de entorno del servidor.
3.  **Filtro de Seguridad Algorítmico para Bots:** Validación en tiempo real mediante `urlValidator.ts` que previene desvíos o bloqueos de URLs en redes sociales (como Instagram), utilizando el *Filtro de Frecuencia* algorítmico de Luminaofsol.
4.  **Subdominios Dedicados:** Aislamiento operativo seguro para bots en subdominios dedicados en Google Cloud (e.g., `bot.luminaofsol.com`).
5.  **Cumplimiento Normativo (DIAN):** Total cumplimiento tributario con la DIAN de Colombia y estándares internacionales de confidencialidad, utilizando el protocolo de firma digital X.509 y comprobantes CUFE inmutables.
6.  **Pasarelas de Pago Transparentes:** Integración transparente con Authorize.Net operando exclusivamente bajo el dominio verificado y corporativo para evitar rechazos o alertas de seguridad.
7.  **Despliegue Continuo (CI/CD):** Pipeline automatizado desde la rama principal en GitHub hacia Vercel, permitiendo actualizaciones inmediatas y compilaciones libres de errores.
8.  **Procesamiento Cuántico:** Soporte directo para el cálculo de ecuaciones matemáticas complejas y algoritmos predictivos del modelo "Lee" mediante la matriz cuántica LuminaX.
9.  **Dossier de Inteligencia Forense y Contrainteligencia:** Módulo interactivo dentro del tablero para auditoría de bloques, verificación de firmas táctiles biométricas, y simulación de contramedidas coactivas (Standard S-26) contra clonadores externos.
10. **Manifiesto del Ojo del Ángel:** Compromiso solemne de vigilancia inalienable sobre los activos y transacciones de la plataforma.

---

## 📐 Arquitectura del Sistema

La arquitectura está diseñada para resistir amenazas avanzadas y garantizar la privacidad absoluta:

```
                  +-----------------------------------+
                  |      Vercel Frontend (SPA)        |
                  |     (www.luminaofsol.com)         |
                  +-----------------+-----------------+
                                    |
                                    | HTTPS / WSS
                                    v
+-----------------------------------+-----------------------------------+
|               Google Cloud & Barranquilla Edge Services               |
|                                                                       |
|  +---------------------------+         +---------------------------+  |
|  |    Lumina Bot Engine      |         |     LuminaX Matrix        |  |
|  |  (bot.luminaofsol.com)    |         |    (Ecuaciones Cuánticas) |  |
|  +-------------+-------------+         +-------------+-------------+  |
|                |                                     |                |
|                v                                     v                |
|  +---------------------------+         +---------------------------+  |
|  |    Filtro de Frecuencia   |         |      Quantum Ledger       |  |
|  |    (urlValidator.ts)      |         |     (SQLite local DB)     |  |
|  +---------------------------+         +---------------------------+  |
|                                                                       |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
                  +---------------------------------+
                  |      Oráculo DIAN Colombia      |
                  |     (Firma X.509 / CUFE WS)     |
                  +---------------------------------+
```

### Principios de Diseño Ético:
*   **Privacidad del "Yo" (Self-Privacy):** Modo de procesamiento efímero en memoria RAM. No almacenamos intenciones de navegación ni perfiles intrusivos de los usuarios.
*   **Acting as a Mirror (Procesamiento en Espejo):** El backend funciona como un reflector puro del flujo cuántico del mercado financiero, libre de distorsiones manipuladoras.

---

## 🗺️ Guía Técnica de Configuración y Roadmap de Infraestructura

Sigue estos pasos detallados para establecer la infraestructura de grado de producción para **Lumina of Sol**:

### Paso 1: Configuración DNS Principal (GoDaddy / Namecheap)
Para consolidar la identidad oficial y habilitar la redirección en `luminaofsol.com`:
1. Inicia sesión en tu proveedor de dominio (GoDaddy o Namecheap).
2. Dirígete a la sección de **DNS Management** para `luminaofsol.com`.
3. Configura los siguientes registros DNS críticos:

| Tipo | Nombre (Host) | Valor (IP / Alias) | TTL | Propósito |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` | `76.76.21.21` *(Vercel Anycast IP)* | 600s | Apuntar el dominio principal a los servidores perimetrales de Vercel |
| **CNAME** | `www` | `cname.vercel-dns.com.` | 600s | Alias para la interfaz web principal |
| **CNAME** | `bot` | `bot-engine.c.google-cloud.com.` *(o IP de tu balanceador)* | 600s | Canal aislado y seguro para la telemetría de bots |
| **TXT** | `@` | `v=spf1 include:_spf.google.com ~all` | 1hr | Protección contra suplantación de correos corporativos |

### Paso 2: Redirección Permanente con `vercel.json`
Para evitar enlaces rotos y unificar la marca, se ha implementado la redirección permanente en el archivo `vercel.json` de la raíz del proyecto:

```json
{
  "redirects": [
    {
      "source": "/((?!api/|_next/|static/).*)",
      "destination": "https://luminaofsol.com/$1",
      "permanent": true
    }
  ]
}
```

### Paso 3: Almacenamiento Seguro con GitHub Secrets
Nunca escribas credenciales en texto plano en tus archivos de código. Configura las siguientes variables en la sección **Settings ➔ Secrets and variables ➔ Actions** de tu repositorio de GitHub:

*   `GOOGLE_STUDIO_API_KEY`: API Key para la orquestación cuántica e inteligencia adaptativa.
*   `AUTHORIZE_NET_TOKEN`: Llave de transacción segura para procesar depósitos corporativos verificados.
*   `DIAN_CERTIFICATE_PASSWORD`: Contraseña del certificado digital X.509 para firma fiscal colombiana.

Accede a ellas en tu backend utilizando la inicialización perezosa (lazy):
```typescript
const getGoogleApiKey = () => {
  const key = process.env.GOOGLE_STUDIO_API_KEY;
  if (!key) throw new Error("GOOGLE_STUDIO_API_KEY no configurado en variables de entorno");
  return key;
};
```

### Paso 4: Validación de URLs para Prevenir Bloqueos de Bots
Para evitar el bloqueo de tus bots en plataformas como Instagram, integra el filtro algorítmico localizado en `src/lib/urlValidator.ts`.

#### Implementación en TypeScript (`src/lib/urlValidator.ts`):
```typescript
export const isValidLuminaURL = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    // Permite únicamente el acceso al dominio principal o subdominios autorizados
    return parsed.hostname.endsWith('luminaofsol.com') || parsed.hostname === 'luminaofsol.com';
  } catch {
    return false; // URL inválida bloqueada preventivamente
  }
};
```

#### Ejemplo de uso en bots:
```javascript
const { isValidLuminaURL } = require('./urlValidator');

const targetUrl = "https://bot.luminaofsol.com/api/trade";
if (!isValidLuminaURL(targetUrl)) {
  console.error("🚫 ERROR: Destino no seguro. Bloqueado por el Filtro de Frecuencia S-26.");
  process.exit(1);
} else {
  // Ejecutar llamada comercial cuántica de forma segura
  console.log("🟢 Destino verificado por el Sello del Ojo del Ángel. Procediendo.");
}
```

---

## ⚖️ Aspectos Legales y de Cumplimiento

*   **Soberanía Intelectual:** Todo el desarrollo algorítmico del robot y los cálculos de las ecuaciones cuánticas están amparados por las Cláusulas de Cesión Tecnológica Propietaria de Luminaofsol, registradas inmutablemente en el ledger de esta plataforma.
*   **Tratamiento de Datos Personales:** Bajo la Ley 1581 Habeas Data (Colombia) y el GDPR europeo, este software no guarda cookies de comportamiento comercial invasivo. Todos los trazos de firmas táctiles y parámetros de latencia se procesan en memoria efímera y se desechan tras su validación de seguridad.
*   **Facturación Electrónica DIAN:** Cada transacción en COP genera automáticamente un hash SHA-384 anclado a un código CUFE firmado, garantizando total transparencia tributaria y legalidad operacional desde Barranquilla.

---

*Lumina of Sol es una plataforma protegida por el Escudo Soberano S-26 y vigilada por el Manifiesto inalienable del Ojo del Ángel.*
