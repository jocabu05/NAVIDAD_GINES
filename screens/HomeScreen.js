import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import Loader from '../components/Loader';
import { getEmployee, getAttendanceState, checkIn, checkOut, logout } from '../services/odooApi';
import { getSession, clearSession } from '../services/auth';

export default function HomeScreen({ navigation }) {
  const [employee, setEmployee] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const session = await getSession();
      if (!session) {
        navigation.replace('Login');
        return;
      }
      const emp = await getEmployee(session);
      if (!emp) {
        setError('No se encontró un empleado vinculado a tu usuario.');
        setLoading(false);
        return;
      }
      setEmployee(emp);
      const att = await getAttendanceState(session, emp);
      setAttendance(att);
      setLoading(false);
    } catch (e) {
      setError(e.message || 'Error al cargar datos');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckIn = async () => {
    setLoading(true);
    const session = await getSession();
    const result = await checkIn(session, employee);
    if (result.success) {
      Alert.alert('✅ Entrada registrada', 'Has fichado correctamente');
      fetchData();
    } else {
      Alert.alert('Error', result.message || 'No se pudo fichar entrada');
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    const session = await getSession();
    const result = await checkOut(session, attendance);
    if (result.success) {
      Alert.alert('✅ Salida registrada', 'Has fichado la salida');
      fetchData();
    } else {
      Alert.alert('Error', result.message || 'No se pudo fichar salida');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Cerrar sesión', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: async () => {
          await clearSession();
          logout();
          navigation.replace('Login');
        }
      },
    ]);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  const isCheckedIn = attendance && !attendance.check_out;

  if (loading) return <Loader />;

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorCard}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola,</Text>
          <Text style={styles.employeeName}>{employee?.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Time Card */}
      <View style={styles.timeCard}>
        <Text style={styles.currentDate}>{formatDate(currentTime)}</Text>
        <Text style={styles.currentTime}>{formatTime(currentTime)}</Text>
      </View>

      {/* Status Card */}
      <View style={[styles.statusCard, isCheckedIn && styles.statusCardActive]}>
        <Text style={styles.statusEmoji}>{isCheckedIn ? '🟢' : '⚪'}</Text>
        <Text style={styles.statusText}>
          {isCheckedIn ? 'Trabajando' : 'No fichado'}
        </Text>
        {isCheckedIn && attendance?.check_in && (
          <Text style={styles.checkInTime}>
            Entrada: {new Date(attendance.check_in).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        )}
      </View>

      {/* Main Action Button */}
      <TouchableOpacity
        style={[styles.actionButton, isCheckedIn ? styles.checkOutButton : styles.checkInButton]}
        onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
      >
        <Text style={styles.actionEmoji}>{isCheckedIn ? '📍' : '🚀'}</Text>
        <Text style={styles.actionText}>
          {isCheckedIn ? 'Fichar Salida' : 'Fichar Entrada'}
        </Text>
      </TouchableOpacity>

      {/* History Button */}
      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => navigation.navigate('History')}
      >
        <Text style={styles.historyEmoji}>📋</Text>
        <Text style={styles.historyText}>Ver Historial de Asistencias</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  greeting: {
    fontSize: 16,
    color: '#94A3B8',
  },
  employeeName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  logoutButton: {
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#F8FAFC',
    fontWeight: '600',
  },
  timeCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  currentDate: {
    fontSize: 16,
    color: '#94A3B8',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  currentTime: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  statusCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2,
    borderColor: '#334155',
  },
  statusCardActive: {
    borderColor: '#10B981',
    backgroundColor: '#1E293B',
  },
  statusEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  checkInTime: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  checkInButton: {
    backgroundColor: '#10B981',
  },
  checkOutButton: {
    backgroundColor: '#EF4444',
  },
  actionEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  actionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#334155',
    paddingVertical: 18,
    borderRadius: 16,
  },
  historyEmoji: {
    fontSize: 20,
    marginRight: 10,
  },
  historyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  errorCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 24,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
});
