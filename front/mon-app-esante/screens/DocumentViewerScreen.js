import React from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Linking, Alert } from 'react-native';
import { WebView } from 'react-native-webview';

export default function DocumentViewerScreen({ route }) {
  const { url } = route.params;

  const handleWebViewError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.warn("WebView error: ", nativeEvent);

    Alert.alert(
      "Erreur de chargement",
      "Impossible d'ouvrir le document dans l'application. Voulez-vous l'ouvrir dans le navigateur ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Ouvrir", onPress: () => Linking.openURL(url) }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: url }}
        startInLoadingState
        javaScriptEnabled={false} // 🔒 Désactive JavaScript pour plus de sécurité
        originWhitelist={['http://192.168.1.4']} // 🔒 Remplace par ton IP locale réelle
        allowsBackForwardNavigationGestures
        renderLoading={() => (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#29b667" />
            <Text style={styles.loadingText}>Chargement du document...</Text>
          </View>
        )}
        onError={handleWebViewError}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 10,
    color: '#555'
  }
});
