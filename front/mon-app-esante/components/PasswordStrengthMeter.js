import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PasswordStrengthMeter({ password }) {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
  const isLongEnough = password.length >= 8;

  return (
    <View style={styles.container}>
      <Text style={[styles.criteria, isLongEnough && styles.valid]}>
        {isLongEnough ? '✔' : '✖'} Au moins 8 caractères
      </Text>
      <Text style={[styles.criteria, hasUpperCase && styles.valid]}>
        {hasUpperCase ? '✔' : '✖'} 1 majuscule
      </Text>
      <Text style={[styles.criteria, hasLowerCase && styles.valid]}>
        {hasLowerCase ? '✔' : '✖'} 1 minuscule
      </Text>
      <Text style={[styles.criteria, hasNumber && styles.valid]}>
        {hasNumber ? '✔' : '✖'} 1 chiffre
      </Text>
      <Text style={[styles.criteria, hasSpecialChar && styles.valid]}>
        {hasSpecialChar ? '✔' : '✖'} 1 caractère spécial
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 10 },
  criteria: { fontSize: 14, color: '#888' },
  valid: { color: 'green' }
});
