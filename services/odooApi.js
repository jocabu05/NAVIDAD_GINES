// CONFIGURACIÓN PARA ODOO LOCAL EN WINDOWS
// 1. Instala Odoo Community desde https://www.odoo.com/es_ES/page/download
// 2. Crea la base de datos (ejemplo: attendance_db) en http://localhost:8069
// 3. Instala el módulo "Control de asistencia (hr_attendance)"
// 4. Usa estos datos:
const ODOO_URL = 'http://192.168.0.13:8069/jsonrpc';
const DB = 'CONTROL_ACCESO';

async function jsonRpcCall(method, params) {
  const response = await fetch(ODOO_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'call',
      params,
      id: new Date().getTime(),
    }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.data.message);
  return data.result;
}

export async function authenticate(login, password) {
  const params = {
    service: 'common',
    method: 'authenticate',
    args: [DB, login, password, {}],
  };
  const uid = await jsonRpcCall('call', params);
  if (uid) {
    return { uid, password, login };
  }
  return null;
}

export async function getEmployee(session) {
  const params = {
    service: 'object',
    method: 'execute_kw',
    args: [DB, session.uid, session.password, 'hr.employee', 'search_read', [[['user_id', '=', session.uid]]], { limit: 1 }],
  };
  const result = await jsonRpcCall('call', params);
  return result[0];
}

export async function getAttendanceState(session, employee) {
  const params = {
    service: 'object',
    method: 'execute_kw',
    args: [DB, session.uid, session.password, 'hr.attendance', 'search_read', [[['employee_id', '=', employee.id], ['check_out', '=', false]]], { limit: 1, order: 'check_in desc' }],
  };
  const result = await jsonRpcCall('call', params);
  return result[0];
}

export async function checkIn(session, employee) {
  try {
    const params = {
      service: 'object',
      method: 'execute_kw',
      args: [DB, session.uid, session.password, 'hr.attendance', 'create', [{ employee_id: employee.id }]],
    };
    await jsonRpcCall('call', params);
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

export async function checkOut(session, attendance) {
  try {
    const params = {
      service: 'object',
      method: 'execute_kw',
      args: [DB, session.uid, session.password, 'hr.attendance', 'write', [[attendance.id], { check_out: new Date().toISOString().slice(0, 19).replace('T', ' ') }]],
    };
    await jsonRpcCall('call', params);
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

export async function getAttendanceHistory(session) {
  const employee = await getEmployee(session);
  const params = {
    service: 'object',
    method: 'execute_kw',
    args: [DB, session.uid, session.password, 'hr.attendance', 'search_read', [[['employee_id', '=', employee.id]]], { order: 'check_in desc', limit: 50 }],
  };
  const result = await jsonRpcCall('call', params);
  return result;
}

export function logout() {
  // Aquí podrías limpiar cookies o hacer logout en el backend si fuera necesario
}
