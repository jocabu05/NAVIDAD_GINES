# ⏱️ Control de Asistencia - App Móvil

Aplicación móvil desarrollada en **React Native (Expo)** para el control de asistencia de empleados, conectada con el ERP **Odoo**.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![Odoo](https://img.shields.io/badge/Odoo-714B67?style=for-the-badge&logo=odoo&logoColor=white)

## 📱 Características

- ✅ **Login** con autenticación Odoo
- ✅ **Fichar Entrada** - Registra la hora de entrada
- ✅ **Fichar Salida** - Registra la hora de salida
- ✅ **Historial** - Visualiza todos los fichajes con horas trabajadas
- ✅ **Reloj en tiempo real** en la pantalla principal
- ✅ **Diseño moderno** con tema oscuro

## 🛠️ Tecnologías

| Tecnología | Uso |
|------------|-----|
| React Native | Framework móvil |
| Expo | Plataforma de desarrollo |
| Odoo 17 | Backend ERP |
| PostgreSQL | Base de datos |
| Docker | Contenedores |

## 📋 Requisitos Previos

- Node.js 18+
- npm o yarn
- Docker Desktop
- Expo Go (en tu móvil)

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/attendance-app.git
cd attendance-app
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar Odoo con Docker

```bash
# Base de datos PostgreSQL
docker run -d --name odoo-db -e POSTGRES_USER=odoo -e POSTGRES_PASSWORD=odoo -e POSTGRES_DB=postgres postgres:15

# Servidor Odoo
docker run -d --name odoo -p 8069:8069 --link odoo-db:db -e HOST=db -e USER=odoo -e PASSWORD=odoo odoo:17
```

### 4. Configurar Odoo

1. Abre `http://localhost:8069` en el navegador
2. Crea la base de datos (anota el nombre)
3. Instala el módulo **"Asistencias"**
4. Crea un empleado y vincúlalo a tu usuario

### 5. Configurar la App

Edita `services/odooApi.js` con tu configuración:

```javascript
const ODOO_URL = 'http://TU_IP:8069/jsonrpc';
const DB = 'NOMBRE_DE_TU_BD';
```

### 6. Ejecutar la App

```bash
npx expo start
```

Escanea el código QR con **Expo Go** en tu móvil.

## 📂 Estructura del Proyecto

```
attendance-app/
├── App.js                    # Navegación principal
├── screens/
│   ├── LoginScreen.js        # Pantalla de login
│   ├── HomeScreen.js         # Fichaje entrada/salida
│   └── HistoryScreen.js      # Historial de asistencias
├── services/
│   ├── odooApi.js            # API JSON-RPC para Odoo
│   └── auth.js               # Gestión de sesión
├── components/
│   └── Loader.js             # Componente de carga
└── assets/                   # Recursos estáticos
```

## 🔌 API de Odoo

La app se comunica con Odoo mediante **JSON-RPC**:

| Función | Descripción |
|---------|-------------|
| `authenticate()` | Autenticación de usuario |
| `getEmployee()` | Obtiene datos del empleado |
| `getAttendanceState()` | Estado actual de fichaje |
| `checkIn()` | Registra entrada |
| `checkOut()` | Registra salida |
| `getAttendanceHistory()` | Historial de fichajes |

## 📸 Capturas de Pantalla

| Login | Dashboard | Historial |
|-------|-----------|-----------|
| Pantalla de inicio de sesión | Fichaje con reloj en tiempo real | Lista de asistencias |

## 👨‍💻 Autor

Desarrollado como proyecto de práctica.

## 📄 Licencia

Este proyecto es de uso educativo.
