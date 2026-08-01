import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons as Icon } from '@expo/vector-icons';

type Message = {
  id: string;
  text: string;
  isUser: boolean;
};

const suggestedPrompts = [
  'Best coffee places in Addis',
  '7-day cultural trip plan',
  'Cheapest hotels in Lalibela',
  'Local food recommendations',
];

export default function AIChatScreen({ navigation }: any) {
  const scheme = useColorScheme();
  const isDark = true; // Force dark as per Figma (or use scheme === 'dark')

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi 👋 I can plan your trip to Ethiopia.\nTell me your budget and days",
      isUser: false,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const bg = '#0B1C14';
  const cardBg = '#142A20';
  const textColor = '#FFFFFF';
  const subText = '#A0A0A0';

  // ======================
  // PLACE FOR YOUR AI API
  // ======================
  const sendToAI = async (userMessage: string) => {
    setLoading(true);

    try {
      // 👉 REPLACE THIS PART WITH YOUR REAL API CALL LATER
      // Example:
      // const response = await fetch('YOUR_AI_API_URL', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ message: userMessage }),
      // });
      // const data = await response.json();
      // const aiReply = data.reply;

      // Temporary hardcoded replies
      await new Promise((r) => setTimeout(r, 1000));

      let aiReply = '';

      if (userMessage.toLowerCase().includes('5 days')) {
        aiReply =
          'Perfect! I recommend:\n\n• Addis Ababa (culture & coffee)\n• Lalibela (heritage experience)\n\nWould you like a detailed itinerary?';
      } else if (userMessage.toLowerCase().includes('coffee')) {
        aiReply =
          'Here are the best coffee places in Addis:\n\n1. Tomoca Coffee\n2. Kaldi\'s Coffee\n3. Habesha Coffee\n4. Mokarar';
      } else {
        aiReply =
          'I can help you with trip planning, hotels, food, and more!\n\nTry asking me about a destination or budget.';
      }

      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), text: aiReply, isUser: false },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          text: 'Sorry, something went wrong. Please try again.',
          isUser: false,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), text: userMsg, isUser: true },
    ]);
    setInput('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    sendToAI(userMsg);
  };

  const handleSuggested = (prompt: string) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), text: prompt, isUser: true },
    ]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    sendToAI(prompt);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>EthioXplore AI Chat</Text>
        <TouchableOpacity>
          <Icon name="notifications-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={10}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* AI Assistant Card */}
          <View style={styles.assistantCard}>
            <View style={styles.assistantIcon}>
              <Icon name="sparkles" size={20} color="#D9A32A" />
            </View>
            <View>
              <Text style={styles.assistantTitle}>Your AI Travel Assistant</Text>
              <Text style={styles.assistantSub}>
                Ask anything about Ethiopia travel{'\n'}
                Try: "5 days in Lalibela under budget"
              </Text>
            </View>
          </View>

          {/* Messages */}
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.isUser ? styles.userBubble : styles.aiBubble,
              ]}
            >
              <Text style={styles.messageText}>{msg.text}</Text>
            </View>
          ))}

          {loading && (
            <View style={[styles.messageBubble, styles.aiBubble]}>
              <Text style={styles.messageText}>Thinking...</Text>
            </View>
          )}

          {/* Suggested Prompts */}
          {messages.length <= 2 && (
            <View style={styles.suggestedSection}>
              <Text style={styles.suggestedTitle}>Suggested prompts</Text>
              <View style={styles.suggestedGrid}>
                {suggestedPrompts.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.suggestedChip}
                    onPress={() => handleSuggested(item)}
                  >
                    <Text style={styles.suggestedText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask EthioXplore AI..."
            placeholderTextColor="#888"
            value={input}
            onChangeText={setInput}
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <Icon name="arrow-up" size={20} color="#000" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  chatContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  assistantCard: {
    flexDirection: 'row',
    backgroundColor: '#142A20',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  assistantIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1E3A2E',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  assistantTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  assistantSub: {
    color: '#A0A0A0',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },

  messageBubble: {
    maxWidth: '80%',
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
  },
  aiBubble: {
    backgroundColor: '#1A2F25',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: '#0A3D2B',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },

  suggestedSection: {
    marginTop: 10,
  },
  suggestedTitle: {
    color: '#A0A0A0',
    fontSize: 13,
    marginBottom: 12,
  },
  suggestedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  suggestedChip: {
    backgroundColor: '#1A2F25',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  suggestedText: {
    color: '#FFFFFF',
    fontSize: 13,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1A2F25',
  },
  input: {
    flex: 1,
    backgroundColor: '#142A20',
    borderRadius: 25,
    paddingHorizontal: 18,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#D9A32A',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});