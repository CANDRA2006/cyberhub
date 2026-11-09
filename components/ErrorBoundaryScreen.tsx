import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '@/constants/Colors';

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
          <View style={styles.iconWrap}>
            <Feather name="alert-triangle" size={36} color={COLORS.warning} />
          </View>
          <Text style={styles.title}>{this.props.fallbackTitle ?? 'Terjadi Kesalahan'}</Text>
          <Text style={styles.message}>
            {this.props.fallbackMessage ?? 'Layanan belum merespons. Coba lagi sebentar.'}
          </Text>
          {__DEV__ && this.state.error ? (
            <Text style={styles.debug} numberOfLines={4}>
              {this.state.error.message}
            </Text>
          ) : null}
          <TouchableOpacity style={styles.retry} onPress={this.handleRetry} activeOpacity={0.75}>
            <Feather name="refresh-cw" size={16} color={COLORS.background} />
            <Text style={styles.retryText}>Coba lagi</Text>
          </TouchableOpacity>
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
    paddingHorizontal: 32,
    gap: 12,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#F59E0B14',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
  debug: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: 'SpaceMono',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    width: '100%',
    marginTop: 4,
  },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 11,
    backgroundColor: COLORS.cyan,
  },
  retryText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '700',
  },
});

