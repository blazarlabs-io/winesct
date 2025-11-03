# Wine Traceability Platform

Plataforma completa de trazabilidad de vinos para bodegas, cumpliendo con normativas EU. Permite a las bodegas registrar, gestionar y mostrar públicamente sus colecciones de vinos con trazabilidad completa, códigos QR y datos geográficos.

## 🚀 Características

- ✅ Autenticación con Firebase (email/password)
- ✅ Gestión de información de bodegas
- ✅ Formulario multi-paso para registro de vinos
- ✅ Generación automática de códigos QR
- ✅ Integración con Google Maps para ubicaciones
- ✅ Explorador público de vinos con filtros
- ✅ Páginas públicas de detalles de vinos
- ✅ Carga de imágenes a Firebase Storage
- ✅ Validación de formularios con Zod
- ✅ Interfaz oscura moderna con shadcn/ui

## 📋 Requisitos Previos

- Node.js 20.9.0 o superior (recomendado)
- Cuenta de Firebase (para Auth, Firestore, Storage)
- API Key de Google Maps
- npm, yarn, pnpm o bun

## 🛠️ Configuración

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto (usa `.env.example` como referencia):

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_proyecto_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id

# Application Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=tu_google_maps_api_key
```

### 3. Configurar Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com)
2. Habilita Authentication (Email/Password)
3. Crea una base de datos Firestore en modo "Production"
4. **Configura las reglas de seguridad de Firestore:**
   - Ve a Firestore Database → Rules
   - Copia el contenido del archivo `firestore.rules` en este proyecto
   - Pega las reglas en la consola de Firebase y publica
5. Configura Firebase Storage
6. Copia las credenciales a `.env.local`

### 4. Configurar Google Maps

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Crea un proyecto o selecciona uno existente
3. Habilita la API de Google Maps JavaScript
4. Crea una API Key y agrégala a `.env.local`

### 5. Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📁 Estructura del Proyecto

```
winesct/
├── app/
│   ├── (public)/          # Rutas públicas
│   │   ├── auth/          # Login/Signup
│   │   ├── explorer/      # Explorador de vinos
│   │   └── wine/[id]/     # Detalles de vino
│   ├── (private)/         # Rutas protegidas
│   │   ├── home/          # Dashboard
│   │   ├── winery-form/   # Formulario de bodega
│   │   └── wine-form/     # Formulario de vino
│   ├── api/               # API routes
│   └── layout.tsx         # Layout principal
├── components/
│   ├── auth/              # Componentes de autenticación
│   ├── wine/              # Componentes de vinos
│   ├── shared/            # Componentes compartidos
│   └── ui/                # Componentes UI (shadcn/ui)
├── lib/
│   ├── firebase/          # Configuración Firebase
│   ├── types/             # TypeScript types
│   ├── validations/       # Esquemas Zod
│   └── utils/             # Utilidades
└── contexts/              # React Contexts
```

## 🎯 Flujo de Uso

1. **Registro/Conexión**: Los usuarios se registran o inician sesión
2. **Configurar Bodega**: Completan la información de su bodega (ubicación con mapa)
3. **Registrar Vinos**: Crean vinos usando el formulario paso a paso
4. **QR Codes**: Se generan automáticamente códigos QR para cada vino
5. **Explorador Público**: Los vinos publicados aparecen en el explorador público

## 🔧 Scripts Disponibles

```bash
npm run dev      # Inicia servidor de desarrollo
npm run build    # Construye para producción
npm run start    # Inicia servidor de producción
npm run lint     # Ejecuta el linter
```

## 🧪 Testing

El proyecto incluye validación de formularios con Zod y manejo de errores. Para testing completo, se recomienda:

- Tests unitarios con Jest
- Tests de integración con React Testing Library
- Tests E2E con Playwright o Cypress

## 🚀 Despliegue

### Vercel (Recomendado)

1. Conecta tu repositorio a Vercel
2. Agrega las variables de entorno en la configuración
3. Despliega automáticamente

### Otros Proveedores

El proyecto es compatible con cualquier plataforma que soporte Next.js:

- Netlify
- AWS Amplify
- Digital Ocean App Platform
- Railway

## 📝 Licencia

Este proyecto es privado y está bajo licencia propietaria.

## 🤝 Contribuir

Este es un proyecto privado. Para sugerencias o mejoras, contacta al equipo de desarrollo.

---

**Desarrollado con Next.js 16, React 19, TypeScript, Firebase y Tailwind CSS**
