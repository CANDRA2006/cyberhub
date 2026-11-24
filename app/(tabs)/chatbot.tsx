import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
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
import { CyberMascot } from '@/components/CyberMascot';
import MicroPressable from '@/components/MicroPressable';

const HEADER_HEIGHT = 72;
const MAX_HISTORY = 6;
const SUGGESTIONS = ['suggestionSql', 'suggestionXss', 'suggestionForensics'] as const;

type ChatConversation = {
  id: string;
  title: string;
  updated_at: string;
};

type ChatMessageRow = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};

class ChatHistoryError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

function getHistoryErrorKey(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String(error.code)
    : undefined;
  if (code === 'PGRST205' || code === '42P01' || code === 'PGRST204') return 'chatSchemaError';
  if (code === '42501') return 'chatAccessError';
  return 'historyError';
}

function localeForLanguage(language: string) {
  return language === 'ID' ? 'id-ID' : language === 'ZH' ? 'zh-CN' : 'en-US';
}

function toChatMessage(row: ChatMessageRow, locale: string): ChatMessage {
  return {
    id: row.id,
    role: row.role === 'assistant' ? 'bot' : 'user',
    text: row.content,
    time: new Date(row.created_at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
  };
}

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
  const userId = user?.id;
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const insets = useSafeAreaInsets();
  const t = (key: string) => chatbotCopy[language][key as keyof typeof chatbotCopy.ID];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const sendingRef = useRef(false);
  const languageRef = useRef(language);
  const userKey = userId ?? null;
  const loadedForCurrentUser = loadedUserId === userKey;
  const currentMessages = loadedForCurrentUser ? messages : [];
  const currentConversations = loadedForCurrentUser ? conversations : [];
  const currentConversationId = loadedForCurrentUser ? activeConversationId : null;
  const isHistoryBusy = historyLoading || Boolean(userId && !loadedForCurrentUser);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    let isCurrent = true;
    if (!userId) return () => { isCurrent = false; };

    const restoreLatestConversation = async () => {
      try {
        const { data, error } = await supabase
          .from('chat_conversations')
          .select('id, title, updated_at')
          .eq('user_id', userId)
          .order('updated_at', { ascending: false })
          .limit(50);
        if (error) throw error;
        if (!isCurrent) return;
        const savedConversations = (data ?? []) as ChatConversation[];
        const latest = savedConversations[0];
        let restoredMessages: ChatMessage[] = [];
        if (latest) {
          const { data: rows, error: messagesError } = await supabase
            .from('chat_messages')
            .select('id, role, content, created_at')
            .eq('conversation_id', latest.id)
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(500);
          if (messagesError) throw messagesError;
          restoredMessages = ((rows ?? []) as ChatMessageRow[])
            .reverse()
            .map((row) => toChatMessage(row, localeForLanguage(languageRef.current)));
        }
        if (!isCurrent) return;
        setConversations(savedConversations);
        setActiveConversationId(latest?.id ?? null);
        setMessages(restoredMessages);
        setInput('');
        setConnectionError(null);
        setLoadedUserId(userId);
      } catch (error) {
        if (isCurrent) {
          setConversations([]);
          setActiveConversationId(null);
          setMessages([]);
          setLoadedUserId(userId);
          setConnectionError(getHistoryErrorKey(error));
        }
      } finally {
        if (isCurrent) setHistoryLoading(false);
      }
    };

    void restoreLatestConversation();
    return () => { isCurrent = false; };
  }, [userId]);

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
    if (currentMessages.length || isTyping) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }, [currentMessages.length, isTyping]);

  const handleNewChat = () => {
    if (isTyping || isHistoryBusy) return;
    setActiveConversationId(null);
    setMessages([]);
    setInput('');
    setConnectionError(null);
    setHistoryVisible(false);
  };

  const handleSelectConversation = async (conversation: ChatConversation) => {
    if (!userId || isTyping || isHistoryBusy) return;
    setHistoryLoading(true);
    setConnectionError(null);
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('id, role, content, created_at')
        .eq('conversation_id', conversation.id)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      const locale = localeForLanguage(language);
      setActiveConversationId(conversation.id);
      setMessages(((data ?? []) as ChatMessageRow[]).reverse().map((row) => toChatMessage(row, locale)));
      setHistoryVisible(false);
    } catch (error) {
      setConnectionError(getHistoryErrorKey(error));
    } finally {
      setHistoryLoading(false);
    }
  };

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
    if (!text || isTyping || isHistoryBusy || sendingRef.current) return;
    if (!user || !userId) {
      setConnectionError('loginRequired');
      return;
    }

    sendingRef.current = true;
    setConnectionError(null);
    setIsTyping(true);
    const requestController = new AbortController();
    const requestTimeout = setTimeout(() => requestController.abort(), 35_000);

    const messageId = `${Date.now()}`;
    const locale = localeForLanguage(language);
    const title = text.replace(/\s+/g, ' ').slice(0, 56);
    const userMessage: ChatMessage = {
      id: messageId,
      role: 'user',
      text,
      time: new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((current) => [...current, userMessage]);
    let createdConversationId: string | null = null;
    let promptSaved = false;

    try {
      let conversationId = currentConversationId;
      let conversation = currentConversations.find((item) => item.id === conversationId);
      if (!conversationId) {
        const { data: created, error: createError } = await supabase
          .from('chat_conversations')
          .insert({ user_id: user.id, title })
          .select('id, title, updated_at')
          .single();
        if (createError || !created) throw new ChatHistoryError('Failed to create chat session', createError?.code);
        conversation = created as ChatConversation;
        conversationId = conversation.id;
        createdConversationId = conversationId;
        setActiveConversationId(conversationId);
      }

      const { error: saveUserError } = await supabase.from('chat_messages').insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: 'user',
        content: text,
      });
      if (saveUserError) {
        if (createdConversationId) {
          await supabase
            .from('chat_conversations')
            .delete()
            .eq('id', createdConversationId)
            .eq('user_id', user.id);
        }
        throw new ChatHistoryError('Failed to save user message', saveUserError.code);
      }
      promptSaved = true;
      setInput('');

      const updatedAt = new Date().toISOString();
      const conversationTitle = conversation?.title || title;
      const { error: updateError } = await supabase
        .from('chat_conversations')
        .update({ title: conversationTitle, updated_at: updatedAt })
        .eq('id', conversationId)
        .eq('user_id', user.id);
      if (updateError) setConnectionError(getHistoryErrorKey(updateError));
      const updatedConversation: ChatConversation = {
        id: conversationId,
        title: conversationTitle,
        updated_at: updateError ? conversation?.updated_at ?? updatedAt : updatedAt,
      };
      setConversations((current) => [updatedConversation, ...current.filter((item) => item.id !== conversationId)]);

      const history = [...currentMessages, userMessage].slice(-MAX_HISTORY).map((message) => ({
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
      const { error: saveReplyError } = await supabase.from('chat_messages').insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: 'assistant',
        content: botMessage.text,
      });
      if (saveReplyError) {
        setConnectionError(getHistoryErrorKey(saveReplyError));
        return;
      }
      const replySavedAt = new Date().toISOString();
      const { error: updateReplyError } = await supabase
        .from('chat_conversations')
        .update({ updated_at: replySavedAt })
        .eq('id', conversationId)
        .eq('user_id', user.id);
      if (updateReplyError) {
        setConnectionError(getHistoryErrorKey(updateReplyError));
        return;
      }
      setConversations((current) => [
        { id: conversationId, title: conversationTitle, updated_at: replySavedAt },
        ...current.filter((item) => item.id !== conversationId),
      ]);
    } catch (error) {
      if (!promptSaved) {
        setMessages((current) => current.filter((message) => message.id !== messageId));
        if (createdConversationId) setActiveConversationId(null);
      }
      setConnectionError(error instanceof ChatHistoryError ? getHistoryErrorKey(error) : await getChatErrorKey(error));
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
          <CyberMascot size={38} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>{t('title')}</Text>
          <Text style={[styles.subheading, { color: colors.textMuted }]}>{t('subtitle')}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            onPress={() => setHistoryVisible(true)}
            disabled={isTyping || isHistoryBusy}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('historyButton')}
          >
            <Feather name="clock" size={16} color={COLORS.cyan} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButtonPrimary}
            onPress={handleNewChat}
            disabled={isTyping || isHistoryBusy}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('newChat')}
          >
            <Feather name="plus" size={18} color={COLORS.background} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
        keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
      >
        <FlatList
          ref={listRef}
          data={currentMessages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.chatContent, currentMessages.length === 0 && styles.emptyChatContent]}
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
                    <CyberMascot size={27} animated={false} />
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
              <CyberMascot size={96} />
              <Text style={[styles.welcomeTitle, { color: colors.textPrimary }]}>{t('welcomeTitle')}</Text>
              <Text style={[styles.welcomeMessage, { color: colors.textSecondary }]}>{t('welcomeMessage')}</Text>
              <Text style={[styles.safetyNote, { color: colors.textMuted }]}>{t('safetyNote')}</Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map((key) => (
                  <MicroPressable
                    key={key}
                    haptic
                    hapticType="selection"
                    style={[styles.suggestion, { borderColor: colors.cardBorder, backgroundColor: colors.surface }]}
                    hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF10' : '#00E5FF08' } : undefined}
                    onPress={() => handleSuggestion(key)}
                  >
                    <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>{t(key)}</Text>
                  </MicroPressable>
                ))}
              </View>
            </Animated.View>
          )}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.messageRow}>
                <View style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                  <CyberMascot size={27} animated={false} />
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
          <View style={[styles.errorBanner, { backgroundColor: colors.surface, borderColor: '#F59E0B66' }]}>
            <View style={styles.errorMascotCol}>
              <CyberMascot size={46} status="sleeping" animated />
            </View>
            <View style={styles.errorContentCol}>
              <View style={styles.errorCodeRow}>
                <View style={[styles.errorDot, { backgroundColor: COLORS.warning }]} />
                <Text style={styles.errorCodeTag}>
                  {connectionError === 'loginRequired'
                    ? 'AUTH_REQUIRED'
                    : connectionError === 'rateLimitError'
                    ? 'ERR_RATE_LIMITED'
                    : connectionError === 'configurationError'
                    ? 'AI_CONFIG_ERROR'
                    : 'ERR_SERVICE_OFFLINE'}
                </Text>
              </View>
              <Text style={[styles.errorText, { color: colors.textSecondary }]}>
                {t(connectionError)}
              </Text>
              {!user ? (
                <Link href="/(auth)/login" asChild>
                  <TouchableOpacity style={styles.loginButton} activeOpacity={0.75}>
                    <Text style={styles.loginText}>{t('loginAction')}</Text>
                  </TouchableOpacity>
                </Link>
              ) : null}
            </View>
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
            editable={!isTyping && !isHistoryBusy}
            onSubmitEditing={() => void handleSend()}
            returnKeyType="send"
            accessibilityLabel={t('questionPlaceholder')}
          />
          <TouchableOpacity
            style={[styles.send, (!input.trim() || isTyping || isHistoryBusy) && styles.sendDisabled]}
            onPress={() => void handleSend()}
            disabled={!input.trim() || isTyping || isHistoryBusy}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('send')}
          >
            <Ionicons name="arrow-up" size={20} color={COLORS.background} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={historyVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHistoryVisible(false)}
      >
        <View style={styles.historyOverlay}>
          <TouchableOpacity
            style={styles.historyBackdrop}
            activeOpacity={1}
            onPress={() => setHistoryVisible(false)}
            accessibilityRole="button"
            accessibilityLabel={t('closeHistory')}
          />
          <View style={[styles.historyPanel, { backgroundColor: colors.surface, borderColor: colors.cardBorder, paddingBottom: Math.max(insets.bottom, 14) }]}>
            <View style={styles.historyHeader}>
              <View style={styles.historyTitleWrap}>
                <Text style={[styles.historyTitle, { color: colors.textPrimary }]}>{t('historyTitle')}</Text>
                <Text style={[styles.historySubtitle, { color: colors.textMuted }]}>{t('historySubtitle')}</Text>
              </View>
              <TouchableOpacity
                style={[styles.historyClose, { backgroundColor: colors.background, borderColor: colors.cardBorder }]}
                onPress={() => setHistoryVisible(false)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('closeHistory')}
              >
                <Feather name="x" size={17} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {isHistoryBusy ? (
              <View style={styles.historyLoading}>
                <ActivityIndicator size="small" color={COLORS.cyan} />
                <Text style={[styles.historyEmptyText, { color: colors.textMuted }]}>{t('historyLoading')}</Text>
              </View>
            ) : (
              <FlatList
                data={currentConversations}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.historyListContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={(
                  <View style={styles.historyEmpty}>
                    <View style={styles.historyEmptyIcon}><Feather name="message-circle" size={20} color={COLORS.cyan} /></View>
                    <Text style={[styles.historyEmptyText, { color: colors.textSecondary }]}>{t('emptyHistory')}</Text>
                  </View>
                )}
                renderItem={({ item }) => (
                  <Animated.View entering={FadeInDown.duration(180)}>
                    <TouchableOpacity
                      style={[styles.historyItem, { backgroundColor: colors.background, borderColor: item.id === currentConversationId ? '#00E5FF77' : colors.cardBorder }]}
                      onPress={() => void handleSelectConversation(item)}
                      activeOpacity={0.72}
                      accessibilityRole="button"
                      accessibilityState={{ selected: item.id === currentConversationId }}
                    >
                      <View style={[styles.historyItemIcon, { backgroundColor: isDark ? '#00E5FF12' : '#00B8CC14' }]}>
                        <Feather name="message-square" size={15} color={COLORS.cyan} />
                      </View>
                      <View style={styles.historyItemCopy}>
                        <Text style={[styles.historyItemTitle, { color: colors.textPrimary }]} numberOfLines={1}>{item.title || t('newChat')}</Text>
                        <Text style={[styles.historyItemDate, { color: colors.textMuted }]}>{new Date(item.updated_at).toLocaleDateString(localeForLanguage(language), { month: 'short', day: 'numeric' })}</Text>
                      </View>
                      {item.id === currentConversationId && <View style={styles.activeChatDot} />}
                    </TouchableOpacity>
                  </Animated.View>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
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
  },
  headerText: { flex: 1 },
  heading: { fontSize: 16, fontWeight: '700' },
  subheading: { fontSize: 11, marginTop: 3 },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  headerButton: { width: 36, height: 36, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerButtonPrimary: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.cyan },
  chatContent: { paddingHorizontal: 15, paddingVertical: 18, gap: 14, flexGrow: 1, justifyContent: 'flex-end' },
  emptyChatContent: { justifyContent: 'center' },
  welcome: { alignItems: 'center', paddingHorizontal: 9, paddingVertical: 18 },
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 13,
    marginBottom: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  errorMascotCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContentCol: {
    flex: 1,
  },
  errorCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  errorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  errorCodeTag: {
    fontFamily: 'SpaceMono',
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.warning,
    letterSpacing: 0.5,
  },
  errorText: { fontSize: 11, lineHeight: 16 },
  loginButton: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#00E5FF18',
  },
  loginText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, marginHorizontal: 13, padding: 7, borderRadius: 15, borderWidth: 1 },
  input: { flex: 1, minHeight: 40, maxHeight: 110, fontSize: 13, paddingHorizontal: 10, paddingVertical: 8 },
  send: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.cyan },
  sendDisabled: { opacity: 0.45 },
  historyOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0009' },
  historyBackdrop: { ...StyleSheet.absoluteFill },
  historyPanel: { maxHeight: '78%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, paddingTop: 18, paddingHorizontal: 18 },
  historyHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 14 },
  historyTitleWrap: { flex: 1 },
  historyTitle: { fontSize: 18, fontWeight: '800' },
  historySubtitle: { fontSize: 11, marginTop: 4 },
  historyClose: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  historyListContent: { paddingBottom: 10, gap: 8 },
  historyItem: { minHeight: 62, borderWidth: 1, borderRadius: 14, paddingHorizontal: 11, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 11 },
  historyItemIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  historyItemCopy: { flex: 1 },
  historyItemTitle: { fontSize: 12, fontWeight: '700' },
  historyItemDate: { fontSize: 10, marginTop: 4 },
  activeChatDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.cyan },
  historyEmpty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 36 },
  historyEmptyIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#00E5FF14', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  historyEmptyText: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  historyLoading: { minHeight: 120, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
