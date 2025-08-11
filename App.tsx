// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { LoadingScreen } from './src/screens/LoadingScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { SignUpScreen } from './src/screens/SignUpScreen';
import { ArticlesListScreen } from './src/screens/ArticlesListScreen';
import { ArticleDetailScreen } from './src/screens/ArticleDetailScreen';
import 'react-native-get-random-values';


export type RootStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
  ArticlesList: undefined;
  ArticleDetail: { articleId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2196F3',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {user ? (
          // Screens pour utilisateur connecté
          <>
            <Stack.Screen
              name="ArticlesList"
              component={ArticlesListScreen}
              options={{ title: 'Articles' }}
            />
            <Stack.Screen
              name="ArticleDetail"
              component={ArticleDetailScreen}
              options={{ title: 'Détail Article' }}
            />
          </>
        ) : (
          // Screens d'authentification
          <>
            <Stack.Screen
              name="SignIn"
              component={SignInScreen}
              options={{ title: 'Connexion' }}
            />
            <Stack.Screen
              name="SignUp"
              component={SignUpScreen}
              options={{ title: 'Inscription' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}