import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { StyleSheet } from 'react-native';

import PatientTreatmentTab from './PatientTreatmentTab';
import PatientAppointmentTab from './PatientAppointmentTab';
import PatientDocumentsTab from './PatientDocumentsTab';

const Tab = createMaterialTopTabNavigator();

export default function PatientDashboardScreen({ route }) {
  const { patientId } = route.params;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarLabelStyle: styles.tabLabel,
        tabBarIndicatorStyle: styles.tabIndicator,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen name="Traitements">
        {() => <PatientTreatmentTab route={{ params: { patientId } }} />}
      </Tab.Screen>

      <Tab.Screen name="Rendez-vous">
        {() => <PatientAppointmentTab route={{ params: { patientId } }} />}
      </Tab.Screen>

      <Tab.Screen name="Documents">
        {() => <PatientDocumentsTab route={{ params: { patientId } }} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  // Style inspiré de la charte graphique fournie (sans le vert !)
  container: {
    backgroundColor: '#E6F3F8',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'none',
    color: '#333', // cohérence avec la charte
  },
  tabIndicator: {
    backgroundColor: '#2ba5dc', // couleur bleue de la charte
    height: 3,
  },
  tabBar: {
    backgroundColor: '#e6f3f8', // couleur du container
    borderBottomWidth: 1,
    borderBottomColor: '#2ba5dc', // cohérence sans le vert
  },
});
