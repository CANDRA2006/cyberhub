import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '@/constants/Colors';
import BigTechErrorState from './BigTechErrorState';

type Props = { children: ReactNode; fallbackTitle?: string; fallbackMessage?: string };
type State = { hasError: boolean; error: Error | null };

export default class ErrorBoundaryScreen extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <BigTechErrorState
            error={this.state.error}
            title={this.props.fallbackTitle}
            message={this.props.fallbackMessage}
            onRetry={this.handleRetry}
          />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});
