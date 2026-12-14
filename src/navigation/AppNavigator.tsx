import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useLibrary } from '../context/LibraryContext';
import { AuthorDetailScreen } from '../screens/AuthorDetailScreen';
import { BookDetailScreen } from '../screens/BookDetailScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { MovieDetailScreen } from '../screens/MovieDetailScreen';
import { MyShelfScreen } from '../screens/MyShelfScreen';
import { ReaderScreen } from '../screens/ReaderScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { APP_COLORS } from '../theme/tokens';
import type { RootStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: APP_COLORS.accent,
        tabBarInactiveTintColor: APP_COLORS.inkSubtle,
        tabBarStyle: {
          backgroundColor: APP_COLORS.surface,
          borderTopColor: APP_COLORS.border,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let name: React.ComponentProps<typeof Ionicons>['name'] = 'home-outline';
          if (route.name === 'Discover') {
            name = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Search') {
            name = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Shelf') {
            name = focused ? 'bookmarks' : 'bookmarks-outline';
          }
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: 'Explore' }}
      />
      <Tab.Screen
        name="Shelf"
        component={MyShelfScreen}
        options={{ title: 'My Shelf' }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isHydrated, hasSeenWelcome } = useLibrary();

  if (!isHydrated) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={hasSeenWelcome ? 'MainTabs' : 'Welcome'}
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen name="BookDetail" component={BookDetailScreen} />
        <Stack.Screen name="MovieDetail" component={MovieDetailScreen} />
        <Stack.Screen name="AuthorDetail" component={AuthorDetailScreen} />
        <Stack.Screen
          name="Reader"
          component={ReaderScreen}
          options={{ animation: 'fade_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
