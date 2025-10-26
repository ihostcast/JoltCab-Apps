import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import Card from '../components/Card';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: false,
    tripUpdates: true,
    promotions: false,
  });

  const [preferences, setPreferences] = useState({
    darkMode: false,
    language: 'English',
    currency: 'USD',
  });

  const handleToggle = (category: 'notifications' | 'preferences', key: string) => {
    if (category === 'notifications') {
      setNotifications({ ...notifications, [key]: !notifications[key as keyof typeof notifications] });
    } else {
      setPreferences({ ...preferences, [key]: !preferences[key as keyof typeof preferences] });
    }
  };

  const settingsSections = [
    {
      title: 'Notifications',
      items: [
        {
          icon: 'notifications',
          label: 'Push Notifications',
          type: 'switch',
          value: notifications.push,
          onToggle: () => handleToggle('notifications', 'push'),
        },
        {
          icon: 'mail',
          label: 'Email Notifications',
          type: 'switch',
          value: notifications.email,
          onToggle: () => handleToggle('notifications', 'email'),
        },
        {
          icon: 'chatbubble',
          label: 'SMS Notifications',
          type: 'switch',
          value: notifications.sms,
          onToggle: () => handleToggle('notifications', 'sms'),
        },
        {
          icon: 'car',
          label: 'Trip Updates',
          type: 'switch',
          value: notifications.tripUpdates,
          onToggle: () => handleToggle('notifications', 'tripUpdates'),
        },
        {
          icon: 'pricetag',
          label: 'Promotions',
          type: 'switch',
          value: notifications.promotions,
          onToggle: () => handleToggle('notifications', 'promotions'),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: 'moon',
          label: 'Dark Mode',
          type: 'switch',
          value: preferences.darkMode,
          onToggle: () => handleToggle('preferences', 'darkMode'),
        },
        {
          icon: 'language',
          label: 'Language',
          type: 'navigation',
          value: preferences.language,
          onPress: () => Alert.alert('Language', 'Language selection coming soon'),
        },
        {
          icon: 'cash',
          label: 'Currency',
          type: 'navigation',
          value: preferences.currency,
          onPress: () => Alert.alert('Currency', 'Currency selection coming soon'),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          icon: 'lock-closed',
          label: 'Change Password',
          type: 'navigation',
          onPress: () => Alert.alert('Change Password', 'Coming soon'),
        },
        {
          icon: 'finger-print',
          label: 'Biometric Login',
          type: 'navigation',
          onPress: () => Alert.alert('Biometric Login', 'Coming soon'),
        },
        {
          icon: 'shield-checkmark',
          label: 'Privacy Settings',
          type: 'navigation',
          onPress: () => Alert.alert('Privacy Settings', 'Coming soon'),
        },
        {
          icon: 'eye-off',
          label: 'Data & Privacy',
          type: 'navigation',
          onPress: () => Alert.alert('Data & Privacy', 'Coming soon'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle',
          label: 'Help Center',
          type: 'navigation',
          onPress: () => Alert.alert('Help Center', 'Coming soon'),
        },
        {
          icon: 'chatbubbles',
          label: 'Contact Support',
          type: 'navigation',
          onPress: () => Alert.alert('Contact Support', 'Coming soon'),
        },
        {
          icon: 'document-text',
          label: 'Terms of Service',
          type: 'navigation',
          onPress: () => Alert.alert('Terms of Service', 'Coming soon'),
        },
        {
          icon: 'shield',
          label: 'Privacy Policy',
          type: 'navigation',
          onPress: () => Alert.alert('Privacy Policy', 'Coming soon'),
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: 'information-circle',
          label: 'App Version',
          type: 'info',
          value: '1.0.0',
        },
        {
          icon: 'star',
          label: 'Rate Us',
          type: 'navigation',
          onPress: () => Alert.alert('Rate Us', 'Thank you for your support!'),
        },
        {
          icon: 'share-social',
          label: 'Share App',
          type: 'navigation',
          onPress: () => Alert.alert('Share App', 'Coming soon'),
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item, itemIndex) => (
              <Card
                key={itemIndex}
                variant="elevated"
                style={styles.settingCard}
                onPress={item.type === 'navigation' ? item.onPress : undefined}
              >
                <View style={styles.settingRow}>
                  <View style={styles.settingIcon}>
                    <Ionicons
                      name={item.icon as any}
                      size={20}
                      color={COLORS.primary}
                    />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingLabel}>{item.label}</Text>
                    {item.value && item.type !== 'switch' && (
                      <Text style={styles.settingValue}>{item.value}</Text>
                    )}
                  </View>
                  {item.type === 'switch' && (
                    <Switch
                      value={item.value as boolean}
                      onValueChange={item.onToggle}
                      trackColor={{
                        false: COLORS.gray[300],
                        true: COLORS.primary,
                      }}
                      thumbColor={COLORS.white}
                    />
                  )}
                  {item.type === 'navigation' && (
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={COLORS.gray[400]}
                    />
                  )}
                </View>
              </Card>
            ))}
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>JoltCab © 2024</Text>
          <Text style={styles.footerText}>All rights reserved</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingCard: {
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  settingValue: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  footerText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
});