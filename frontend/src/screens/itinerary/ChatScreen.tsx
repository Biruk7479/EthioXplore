import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView, StatusBar, TextInput } from 'react-native';
import Colors from '../../constants/ItineraryColors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Chat'>;
};

const BotBubble = ({ text }: { text: string }) => (
  <View style={styles.botBubble}>
    <Text style={styles.botText}>{text}</Text>
  </View>
);

const UserBubble = ({ text }: { text: string }) => (
  <View style={styles.userBubbleContainer}>
    <View style={styles.userBubble}>
      <Text style={styles.userText}>{text}</Text>
    </View>
  </View>
);

const PromptPill = ({ text }: { text: string }) => (
  <TouchableOpacity style={styles.promptPill}>
    <Text style={styles.promptText}>{text}</Text>
  </TouchableOpacity>
);

export default function ChatScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0B130E" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Welcome')} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>EthioXplore AI Chat</Text>
        <TouchableOpacity style={styles.bellButton}>
          <Text style={styles.bellIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Intro Banner */}
        <View style={styles.introBanner}>
          <View style={styles.starIconContainer}>
             {/* Simple star shape using CSS or text for now */}
             <Text style={styles.starIconText}>✦</Text>
          </View>
          <View style={styles.introContent}>
            <Text style={styles.introTitle}>Your AI Travel Assistant</Text>
            <Text style={styles.introSubtitle}>Ask anything about Ethiopia travel</Text>
            <Text style={styles.introHint}>Try: "3 days in Lalibela under budget"</Text>
          </View>
        </View>

        {/* Chat History */}
        <BotBubble text="Hi! 👋 I can plan your trip to Ethiopia\nTell me your budget and days" />
        <UserBubble text="I have 5 days in Ethiopia" />
        <BotBubble text="Perfect! I recommend:\n• Addis Ababa (culture & coffee)\n• Lalibela (heritage experience)" />

        {/* Suggested Prompts */}
        <Text style={styles.suggestedTitle}>Suggested prompts</Text>
        <View style={styles.promptsContainer}>
          <View style={styles.promptsRow}>
            <PromptPill text="Best coffee places in Addis" />
            <PromptPill text="7-day cultural trip plan" />
          </View>
          <View style={styles.promptsRow}>
            <PromptPill text="Cheapest hotels in Lalibela" />
            <PromptPill text="Local food recommendations" />
          </View>
        </View>

      </ScrollView>

      {/* Footer Input */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput 
            style={styles.textInput}
            placeholder="Ask EthioXplore AI..."
            placeholderTextColor="#888888"
          />
          <TouchableOpacity style={styles.plusButton}>
            <Text style={styles.plusButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendButton}>
            <Text style={styles.sendButtonText}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B130E', // Very dark green/black
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 24,
    color: '#B8860B',
  },
  title: {
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
  },
  bellButton: {
    backgroundColor: '#1E2C22',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellIcon: {
    fontSize: 16,
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  introBanner: {
    backgroundColor: '#16281B',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  starIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8B923',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  starIconText: {
    fontSize: 30,
    color: '#16281B',
  },
  introContent: {
    flex: 1,
  },
  introTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  introSubtitle: {
    color: '#AAAAAA',
    fontSize: 12,
    marginBottom: 4,
  },
  introHint: {
    color: Colors.primary,
    fontSize: 12,
  },
  botBubble: {
    backgroundColor: '#16281B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  botText: {
    color: '#DDDDDD',
    fontSize: 14,
    lineHeight: 22,
  },
  userBubbleContainer: {
    width: '100%',
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  userBubble: {
    backgroundColor: '#1E7C3A',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  userText: {
    color: 'white',
    fontSize: 14,
  },
  suggestedTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 16,
  },
  promptsContainer: {
    marginBottom: 20,
  },
  promptsRow: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 10,
  },
  promptPill: {
    backgroundColor: '#16281B',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  promptText: {
    color: '#AAAAAA',
    fontSize: 13,
  },
  inputContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#0B130E',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16281B',
    borderRadius: 30,
    paddingLeft: 20,
    paddingRight: 10,
    height: 60,
  },
  textInput: {
    flex: 1,
    color: 'white',
    fontSize: 15,
  },
  plusButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8B923',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  plusButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16281B',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E7C3A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    fontSize: 18,
    color: 'white',
  },
});
