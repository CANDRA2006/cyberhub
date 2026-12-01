import React, { useContext } from 'react';
import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ICONS = { index: 'home', roadmap: 'map', chatbot: 'cpu', profile: 'user' } as const;
const TITLE_KEYS = { index: 'home', roadmap: 'roadmap', chatbot: 'chatbot', profile: 'profile' } as const;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;

  const tabBarStyle = Platform.OS === 'web'
    ? {
        position: 'fixed' as const,
        bottom: 14,
        left: '50%' as any,
        transform: 'translateX(-50%)' as any,
        width: 'calc(100% - 32px)' as any,
        maxWidth: 580,
        height: 60,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        backgroundColor: isDark ? 'rgba(22, 27, 34, 0.94)' : 'rgba(255, 255, 255, 0.96)',
        boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.08)',
        elevation: 10,
        paddingTop: 6,
        paddingBottom: 6,
        overflow: 'hidden' as const,
      }
    : {
        position: 'absolute' as const,
        left: 0,
        right: 0,
        bottom: 0,
        height: 58 + insets.bottom,
        paddingTop: 7,
        paddingBottom: Math.max(insets.bottom, 8),
        backgroundColor: colors.tabBarBackground,
        borderTopColor: colors.tabBarBorder,
        borderTopWidth: 1,
        elevation: 0,
      };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.cyan,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: tabBarStyle as any,
        tabBarBackground: () =>
          isDark ? (
            <BlurView intensity={35} tint="dark" style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBarBackground }]} />
          ),
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarItemStyle: Platform.OS === 'web' ? ({ cursor: 'pointer', transition: 'all 0.15s ease' } as any) : undefined,
      }}
    >
      {(['index', 'roadmap', 'chatbot', 'profile'] as const).map((name) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: translate(language, TITLE_KEYS[name]),
            tabBarIcon: ({ focused, color }) => (
              <View style={{ alignItems: 'center', justifyContent: 'center', height: 26 }}>
                <Feather
                  name={ICONS[name]}
                  size={19}
                  color={focused ? COLORS.cyan : String(color ?? colors.tabIconDefault)}
                />
                {focused && (
                  <View
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: COLORS.cyan,
                      marginTop: 2,
                      ...(Platform.OS === 'web'
                        ? ({
                            boxShadow: '0 0 8px #00E5FF',
                          } as any)
                        : {}),
                    }}
                  />
                )}
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
