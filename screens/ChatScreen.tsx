import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  NativeEventEmitter,
  NativeModules,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import Markdown from 'react-native-markdown-display';

import { AudioVisualizer } from '../components/AudioVisualizer';
import ScheduleMessage from '../components/ScheduleMessage';

import { useChatStore } from '../stores/chat.store';
import { streamAskResponse } from '../utils/streamAskResponse';

const { STTModule } = NativeModules;
const SERVER_URL = 'https://moralless-marylee-fully.ngrok-free.dev';

const MIN_REQUEST_INTERVAL = 500;

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  data?: any;
}

export default function ChatScreen() {
  const sessionId = useChatStore(state => state.sessionId);
  const navigation = useNavigation();
  const [isListening, setIsListening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [botThinking, setBotThinking] = useState<string | null>(null);
  const [currentBotMessageId, setCurrentBotMessageId] = useState<string | null>(
    null,
  );
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Xin chào! Mình là Nomado. Hôm nay bạn muốn khám phá địa điểm nào?',
      sender: 'bot',
    },
  ]);

  const lastUpdateRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestTimeRef = useRef<number>(0);

  const handleSpeakingStatus = (newValue: boolean) => {
    const now = Date.now();
    if (now - lastUpdateRef.current > 100) {
      lastUpdateRef.current = now;
      setIsListening(prev => (prev !== newValue ? newValue : prev));
    }
  };

  const markLastMessageAsStopped = () => {
    setMessages(prev => {
      if (prev.length === 0) return prev;

      const lastIndex = prev.length - 1;
      const lastMsg = prev[lastIndex];

      if (lastMsg.sender === 'bot') {
        return prev.map((msg, index) => {
          if (index === lastIndex) {
            const newText =
              msg.text === '...' ? '(Đã hủy)' : msg.text.trim() + ' ⏹️';
            return { ...msg, text: newText };
          }
          return msg;
        });
      }
      return prev;
    });
  };

  const processUserMessage = async (text: string) => {
    const now = Date.now();
    if (now - lastRequestTimeRef.current < MIN_REQUEST_INTERVAL) {
      console.log('Skipping request (debounce):', text);
      return;
    }
    lastRequestTimeRef.current = now;

    if (abortControllerRef.current) {
      console.log('Aborting previous request...');
      abortControllerRef.current.abort();
      markLastMessageAsStopped();
    }

    const newController = new AbortController();
    abortControllerRef.current = newController;
    const signal = newController.signal;

    setMessages(prev => [...prev, { id: String(now), text, sender: 'user' }]);

    try {
      const jsonValue = await AsyncStorage.getItem('auth-storage');
      let token = null;
      if (jsonValue) {
        const parsedData = JSON.parse(jsonValue);
        token = parsedData?.state?.accessToken;
      }

      if (signal.aborted) return;
      setIsGenerating(true);
      const topicRes = await fetch(`${SERVER_URL}/detect-topic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
        signal: signal,
      });

      const topicData = await topicRes.json();
      const isPlanningRequest = topicData.topic === 'Plan';
      const endpoint = isPlanningRequest
        ? `${SERVER_URL}/create-schedule`
        : `${SERVER_URL}/ask`;

      if (signal.aborted) return;

      const botMsgId = String(now + 1);
      setCurrentBotMessageId(botMsgId);
      setMessages(prev => [
        ...prev,
        { id: botMsgId, text: '...', sender: 'bot' },
      ]);

      await streamAskResponse(
        endpoint,
        { message: text, session_id: sessionId },
        token,
        signal,
        event => {
          console.log('Dữ liệu nhận được:', event);
          if (event.type === 'thought') {
            setBotThinking(event.data || 'Đang xử lý...');
          } else if (event.type === 'content') {
            setBotThinking(null);
            setMessages(prev => {
              return prev.map(msg => {
                if (msg.id === botMsgId) {
                  const currentText = msg.text === '...' ? '' : msg.text;
                  return {
                    ...msg,
                    text: currentText + (event.data || ''),
                  };
                }
                return msg;
              });
            });
          } else if (event.type === 'answer' && event.data) {
            setBotThinking(null);
            setMessages(prev => {
              return prev.map(msg => {
                if (msg.id === botMsgId) {
                  return { ...msg, data: event.data?.data };
                }
                return msg;
              });
            });
          } else if (event.type === 'error') {
            setBotThinking(null);
            // Hiển thị lỗi...
          }
        },
        () => {
          console.log('Stream finished for:', text);
          setIsGenerating(false);
          setBotThinking(null);
          setCurrentBotMessageId(null);
          if (abortControllerRef.current === newController) {
            abortControllerRef.current = null;
          }
        },
        err => {
          console.error('Stream error:', err);
          setIsGenerating(false);
          setBotThinking(null);
          setCurrentBotMessageId(null);
          setMessages(prev =>
            prev.map(msg =>
              msg.id === botMsgId
                ? {
                    ...msg,
                    text: 'Xin lỗi, có lỗi kết nối hoặc server quá tải.',
                  }
                : msg,
            ),
          );
        },
      );
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Flow aborted by user');
      } else {
        console.error('Error in chat flow:', err);
        setMessages(prev => [
          ...prev,
          {
            id: String(Date.now() + 2),
            text: 'Xin lỗi, có lỗi xảy ra.',
            sender: 'bot',
          },
        ]);
      }
    }
  };

  const handleManualStop = () => {
    if (abortControllerRef.current) {
      console.log('User manually stopped generation');
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      markLastMessageAsStopped();
    }
    setIsGenerating(false);
    setBotThinking(null);
    setCurrentBotMessageId(null);
  };

  useFocusEffect(
    useCallback(() => {
      const emitter = new NativeEventEmitter(STTModule);
      const subscription = emitter.addListener('STTResult', data => {
        const text = data.text;
        if (!text || text.trim() === '') return;

        console.log('Received STT:', text);
        processUserMessage(text);
      });

      const speakingEventSub = emitter.addListener(
        'isSpeakingEvent',
        (data: { isSpeaking: boolean }) => {
          handleSpeakingStatus(data.isSpeaking);
        },
      );

      return () => {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        subscription.remove();
        speakingEventSub.remove();
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.visualizerContainer}>
        <AudioVisualizer isListening={isListening} color="#2563eb" />
        {isGenerating && (
          <TouchableOpacity
            onPress={handleManualStop}
            style={{
              marginTop: 10,
              backgroundColor: '#fee2e2',
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 20,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#ef4444', fontWeight: '600' }}>
              ⏹️ Dừng trả lời
            </Text>
          </TouchableOpacity>
        )}
        <Text style={styles.listeningText}>
          {isListening ? 'Đang lắng nghe...' : 'Xin chào, bạn muốn đi đâu?'}
        </Text>
      </View>

      <ScrollView
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
        ref={ref => {
          ref?.scrollToEnd({ animated: true });
        }}
      >
        {messages.map(message => {
          if (message.data) {
            return (
              <View key={message.id} style={styles.messageWrapper}>
                <ScheduleMessage data={message.data} />
              </View>
            );
          }
          return (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                message.sender === 'user'
                  ? styles.userWrapper
                  : styles.botWrapper,
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  message.sender === 'user'
                    ? styles.userMessage
                    : styles.botMessage,
                ]}
              >
                <Markdown
                  style={{
                    body: {
                      color: message.sender === 'user' ? '#ffffff' : '#111827',
                      fontSize: 16,
                      lineHeight: 24,
                    },
                  }}
                >
                  {message.text}
                </Markdown>
                {message.id === currentBotMessageId && botThinking && (
                  <View
                    style={{
                      marginTop: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <ActivityIndicator size="small" color="#6b7280" />
                    <Text
                      style={{
                        marginLeft: 6,
                        color: '#6b7280',
                        fontSize: 12,
                        fontStyle: 'italic',
                      }}
                    >
                      {botThinking}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  visualizerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#ffffff',
    marginBottom: 20,
  },
  listeningText: {
    fontSize: 16,
    color: '#2563eb',
    marginTop: 20,
    fontWeight: '600',
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  messageWrapper: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  userWrapper: {
    justifyContent: 'flex-end',
  },
  botWrapper: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  userMessage: {
    backgroundColor: '#2563eb',
    borderBottomRightRadius: 4,
  },
  botMessage: {
    backgroundColor: '#e5e7eb',
    borderBottomLeftRadius: 4,
    maxWidth: '95%',
  },
});
