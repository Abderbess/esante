import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator
} from 'react-native';

export default function AdminScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${global.jwtToken}`
        }
      });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      alert("Erreur lors du chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  const openUserDetails = (user) => {
    navigation.navigate('UserDetails', { user });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.item} onPress={() => openUserDetails(item)}>
      <Text style={styles.name}>{item.first_name} {item.last_name}</Text>
      <Text style={styles.email}>{item.email}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Liste des utilisateurs</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#199bd8" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id_user.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60, 
    paddingHorizontal: 20,
    backgroundColor: '#E6F3F8'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
    color: '#222'
  },
  item: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000'
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  }
});

