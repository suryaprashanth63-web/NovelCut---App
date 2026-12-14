import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { UpdateBanner } from './src/components/UpdateBanner';
import { LibraryProvider } from './src/context/LibraryContext';
import { AppNavigator } from './src/navigation/AppNavigator';

interface ErrorBoundaryState {
  errorMessage: string | null;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { errorMessage: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { errorMessage: error.message || 'Unknown error' };
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <View style={styles.errorWrap}>
          <Text style={styles.errorTitle}>NovelCut encountered an error</Text>
          <Text style={styles.errorBody}>{this.state.errorMessage}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
        <LibraryProvider>
          <StatusBar style="dark" />
          <UpdateBanner />
          <AppNavigator />
        </LibraryProvider>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  errorWrap: {
    flex: 1,
    backgroundColor: '#FAF8F4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#C4893B',
  },
  errorBody: {
    fontSize: 14,
    color: '#1E1E24',
    textAlign: 'center',
  },
});
