import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { FunctionsHttpError, type FunctionsError } from '@supabase/supabase-js';
import { Link } from 'expo-router';
import Markdown from 'react-native-markdown-display';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import type { ChatMessage } from '@/constants/dummyData';
import { ThemeContext } from '../_layout';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { chatbotCopy } from '@/constants/chatbotCopy';

const HEADER_HEIGHT = 72;
const MAX_HISTORY = 6;
const SUGGESTIONS = ['suggestionSql', 'suggestionXss', 'suggestionForensics'] as const;

async function getChatErrorKey(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    const payload = await error.context.json().catch(() => null) as { code?: string } | null;
    if (payload?.code === 'AI_NOT_CONFIGURED') return 'configurationError';
    if (payload?.code === 'CHAT_AUTH_REQUIRED') return 'loginRequired';
    if (payload?.code === 'AI_RATE_LIMITED') return 'rateLimitError';
    if (payload?.code === 'AI_CONFIGURATION_ERROR') return 'configurationError';
    return 'providerError';
  }
  return 'networkError';
}

export default function ChatbotScreen() {
  const { isDark, language } = useContext(ThemeContext);
  const { user } = useAuth();
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const insets = useSafeAreaInsets();
  const t = (key: string) => chatbotCopy[language][key as keyof typeof chatbotCopy.ID];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSubscription = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (messages.length || isTyping) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }, [messages.length, isTyping]);

  const markdownStyles = useMemo(() => ({
    body: { color: colors.textPrimary, fontSize: 13, lineHeight: 20 },
    heading1: { color: colors.textPrimary, fontWeight: '700' as const, marginTop: 8, marginBottom: 4, fontSize: 16 },
    heading2: { color: colors.textPrimary, fontWeight: '700' as const, marginTop: 8, marginBottom: 4, fontSize: 15 },
    heading3: { color: colors.textPrimary, fontWeight: '700' as const, marginTop: 6, marginBottom: 3, fontSize: 14 },
    code_inline: {
      color: COLORS.cyan,
      backgroundColor: isDark ? '#0D1117' : '#E9EEF3',
      fontFamily: 'SpaceMono',
      fontSize: 12,
      paddingHorizontal: 5,
      paddingVertical: 2,
      borderRadius: 4,
    },
    code_block: {
      color: '#E6EDE2',
      backgroundColor: '#0D1117',
      borderColor: colors.cardBorder,
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      fontFamily: 'SpaceMono',
      fontSize: 12,
      marginVertical: 6,
    },
    fence: {
      color: '#E6EDE2',
      backgroundColor: '#0D1117',
      borderColor: colors.cardBorder,
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      fontFamily: 'SpaceMono',
      fontSize: 12,
      marginVertical: 6,
    },
    link: { color: '#58A6FF' },
    blockquote: {
      borderLeftColor: COLORS.cyan,
      borderLeftWidth: 3,
      backgroundColor: isDark ? '#00E5FF08' : '#00E5FF12',
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginVertical: 4,
      borderRadius: 4,
    },
    bullet_list: { color: colors.textPrimary, marginVertical: 4 },
    ordered_list: { color: colors.textPrimary, marginVertical: 4 },
    list_item: { marginVertical: 2 },
  }), [colors, isDark]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isTyping || sendingRef.current) return;
    if (!user) {
      setConnectionError('loginRequired');
      return;
    }

    sendingRef.current = true;
    setConnectionError(null);
    setIsTyping(true);
    const requestController = new AbortController();
    const requestTimeout = setTimeout(() => requestController.abort(), 35_000);

    const messageId = `${Date.now()}`;
    const locale = language === 'ID' ? 'id-ID' : language === 'ZH' ? 'zh-CN' : 'en-US';
    const userMessage: ChatMessage = {
      id: messageId,
      role: 'user',
      text,
      time: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((current) => [...current, userMessage]);

    try {
      const history = [...messages, userMessage].slice(-MAX_HISTORY).map((message) => ({
        role: message.role === 'bot' ? 'assistant' : 'user',
        content: message.text,
      }));
      const { data, error } = await supabase.functions.invoke<{ reply?: string }>('chatbot', {
        body: { messages: history },
        signal: requestController.signal,
      });
      if (error) throw error as FunctionsError;
      if (typeof data?.reply !== 'string' || !data.reply.trim()) throw new Error('Empty chatbot response');

      const botMessage: ChatMessage = {
        id: `${messageId}-reply`,
        role: 'bot',
        text: data.reply.trim(),
        time: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((current) => [...current, botMessage]);
      setInput('');
    } catch (error) {
      setMessages((current) => current.filter((message) => message.id !== messageId));
      setConnectionError(await getChatErrorKey(error));
    } finally {
      clearTimeout(requestTimeout);
      sendingRef.current = false;
      setIsTyping(false);
    }
  };

  const handleSuggestion = (key: (typeof SUGGESTIONS)[number]) => {
    setInput(t(key));
    setConnectionError(null);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <Animated.View entering={FadeInDown.duration(280)} style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <View style={styles.botMark}>
          <Feather name="cpu" size={20} color={COLORS.cyan} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>{t('title')}</Text>
          <Text style={[styles.subheading, { color: colors.textMuted }]}>{t('subtitle')}</Text>
        </View>
        <View style={[styles.aiBadge, { borderColor: isDark ? '#00E5FF44' : '#00B8CC55' }]}>
          <View style={styles.aiDot} />
          <Text style={styles.aiText}>{t('aiBadge')}</Text>
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
        keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.chatContent, messages.length === 0 && styles.emptyChatContent]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={10}
          windowSize={7}
          renderItem={({ item }) => {
            const isUser = item.role === 'user';
            return (
              <Animated.View entering={FadeInDown.duration(220)} style={[styles.messageRow, isUser && styles.userRow]}>
                {!isUser && (
                  <View style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                    <Feather name="cpu" size={14} color={COLORS.cyan} />
                  </View>
                )}
                <View style={[styles.messageWrap, isUser && styles.userWrap]}>
                  <View
                    style={[
                      styles.bubble,
                      isUser
                        ? styles.userBubble
                        : [styles.botBubble, { backgroundColor: colors.surface, borderColor: colors.cardBorder }],
                    ]}
                  >
                    {isUser ? (
                      <Text style={styles.userText}>{item.text}</Text>
                    ) : (
                      <Markdown style={markdownStyles}>{item.text}</Markdown>
                    )}
                  </View>
                  <Text style={[styles.time, { color: colors.textMuted }, isUser && styles.userTime]}>
                    {item.time}
                  </Text>
                </View>
              </Animated.View>
            );
          }}
          ListEmptyComponent={(
            <Animated.View entering={FadeInDown.duration(320)} style={styles.welcome}>
              <View style={[styles.welcomeIcon, { backgroundColor: isDark ? '#00E5FF12' : '#00E5FF1A' }]}>
                <Feather name="shield" size={24} color={COLORS.cyan} />
              </View>
              <Text style={[styles.welcomeTitle, { color: colors.textPrimary }]}>{t('welcomeTitle')}</Text>
              <Text style={[styles.welcomeMessage, { color: colors.textSecondary }]}>{t('welcomeMessage')}</Text>
              <Text style={[styles.safetyNote, { color: colors.textMuted }]}>{t('safetyNote')}</Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={[styles.suggestion, { borderColor: colors.cardBorder, backgroundColor: colors.surface }]}
                    onPress={() => handleSuggestion(key)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>{t(key)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          )}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.messageRow}>
                <View style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                  <Feather name="cpu" size={14} color={COLORS.cyan} />
                </View>
                <View style={[styles.bubble, styles.botBubble, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                  <View style={styles.typingContainer}>
                    <ActivityIndicator size="small" color={COLORS.cyan} />
                    <Text style={[styles.typingText, { color: colors.textMuted }]}>{t('typingIndicator')}</Text>
                  </View>
                </View>
              </View>
            ) : undefined
          }
        />

        {connectionError ? (
          <View style={[styles.errorNotice, { backgroundColor: isDark ? '#F59E0B14' : '#F59E0B1A', borderColor: '#F59E0B55' }]}>
            <Feather name="alert-circle" size={15} color={COLORS.warning} />
            <Text style={[styles.errorText, { color: colors.textSecondary }]}>{t(connectionError)}</Text>
            {!user ? (
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity style={styles.loginButton} activeOpacity={0.75}>
                  <Text style={styles.loginText}>{t('loginAction')}</Text>
                </TouchableOpacity>
              </Link>
            ) : null}
          </View>
        ) : null}

        <View
          style={[
            styles.composer,
            {
              backgroundColor: colors.surface,
              borderColor: colors.cardBorder,
              marginBottom: keyboardVisible ? 8 : insets.bottom + 66,
            },
          ]}
        >
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            value={input}
            onChangeText={(value) => {
              setInput(value);
              if (connectionError) setConnectionError(null);
            }}
            placeholder={t('questionPlaceholder')}
            placeholderTextColor={colors.placeholder}
            multiline
            maxLength={2000}
            editable={!isTyping}
            onSubmitEditing={() => void handleSend()}
            returnKeyType="send"
            accessibilityLabel={t('questionPlaceholder')}
          />
          <TouchableOpacity
            style={[styles.send, (!input.trim() || isTyping) && styles.sendDisabled]}
            onPress={() => void handleSend()}
            disabled={!input.trim() || isTyping}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('send')}
          >
            <Ionicons name="arrow-up" size={20} color={COLORS.background} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: {
    minHeight: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    gap: 11,
    borderBottomWidth: 1,
  },
  botMark: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#00E5FF14',
    borderWidth: 1,
    borderColor: '#00E5FF35',
  },
  headerText: { flex: 1 },
  heading: { fontSize: 16, fontWeight: '700' },
  subheading: { fontSize: 11, marginTop: 3 },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  aiDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.cyan },
  aiText: { color: COLORS.cyan, fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  chatContent: { paddingHorizontal: 15, paddingVertical: 18, gap: 14, flexGrow: 1, justifyContent: 'flex-end' },
  emptyChatContent: { justifyContent: 'center' },
  welcome: { alignItems: 'center', paddingHorizontal: 9, paddingVertical: 18 },
  welcomeIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  welcomeTitle: { fontSize: 19, fontWeight: '800', textAlign: 'center' },
  welcomeMessage: { fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 7, maxWidth: 310 },
  safetyNote: { fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 11, maxWidth: 320 },
  suggestions: { width: '100%', gap: 8, marginTop: 20 },
  suggestion: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11 },
  suggestionText: { fontSize: 12, lineHeight: 17 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 9 },
  userRow: { justifyContent: 'flex-end' },
  avatar: { width: 30, height: 30, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  messageWrap: { maxWidth: '84%' },
  userWrap: { alignItems: 'flex-end' },
  bubble: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  botBubble: { borderWidth: 1, borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: COLORS.cyan, borderBottomRightRadius: 4 },
  userText: { color: COLORS.background, fontSize: 13, lineHeight: 19, fontWeight: '500' },
  time: { fontSize: 10, marginTop: 4, marginHorizontal: 4 },
  userTime: { textAlign: 'right' },
  typingContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  typingText: { fontSize: 12 },
  errorNotice: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 13, marginBottom: 8, padding: 10, borderRadius: 11, borderWidth: 1 },
  errorText: { flex: 1, fontSize: 11, lineHeight: 16 },
  loginButton: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, backgroundColor: '#00E5FF18' },
  loginText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, marginHorizontal: 13, padding: 7, borderRadius: 15, borderWidth: 1 },
  input: { flex: 1, minHeight: 40, maxHeight: 110, fontSize: 13, paddingHorizontal: 10, paddingVertical: 8 },
  send: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.cyan },
  sendDisabled: { opacity: 0.45 },
});
