import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import TodayScreen from '../screens/TodayScreen';
import AppointmentScreen from '../screens/AppointmentScreen';
import TreatmentScreen from '../screens/TreatmentScreen';
import MedicalRecordScreen from '../screens/MedicalRecordScreen';
import CaregiverManagementScreen from '../screens/CaregiverManagementScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Today"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#4ea3f5' },
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Today') iconName = 'home-outline';
          else if (route.name === 'Appointment') iconName = 'calendar-outline';
          else if (route.name === 'Treatment') iconName = 'medkit-outline';
          else if (route.name === 'MedicalRecord') iconName = 'folder-open-outline';
          else if (route.name === 'CaregiverManagement') iconName = 'people-outline';
          else if (route.name === 'Settings') iconName = 'settings-outline';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: '#d0e8ff',
        tabBarLabelStyle: { fontSize: 12 }
      })}
    >
      <Tab.Screen name="Today" component={TodayScreen} options={{ tabBarLabel: 'Aujourd\'hui' }} />
      <Tab.Screen name="Appointment" component={AppointmentScreen} options={{ tabBarLabel: 'Rendez-vous' }} />
      <Tab.Screen name="Treatment" component={TreatmentScreen} options={{ tabBarLabel: 'Médicaments' }} />
      <Tab.Screen name="MedicalRecord" component={MedicalRecordScreen} options={{ tabBarLabel: 'Dossier' }} />
      <Tab.Screen name="CaregiverManagement" component={CaregiverManagementScreen} options={{ tabBarLabel: 'Aidant' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Paramètres' }} />
    </Tab.Navigator>
  );
}
