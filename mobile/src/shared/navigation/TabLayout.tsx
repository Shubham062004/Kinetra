import { Tabs } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { View } from 'react-native';
import { useTheme } from '@/shared/theme';

export default function Navigation() {
  const t = useTheme();
  const iconColor = (focused: boolean) => (focused ? t.accent : t.muted);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarLabelStyle: { fontFamily: t.font.medium, fontSize: 11 },
        tabBarStyle: {
          height: 68,
          paddingBottom: 8,
          paddingTop: 6,
          backgroundColor: t.surface,
          borderTopColor: t.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => <MaterialIcons name="home" size={25} color={iconColor(focused)} />,
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ focused }) => <MaterialIcons name="fitness-center" size={24} color={iconColor(focused)} />,
        }}
      />
      <Tabs.Screen
        name="start"
        options={{
          title: 'Start',
          tabBarIcon: () => (
            <View
              style={{
                width: 56,
                height: 56,
                marginTop: -24,
                borderRadius: 28,
                backgroundColor: t.volt,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialIcons name="play-arrow" size={36} color={t.ink} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ focused }) => <MaterialIcons name="bar-chart" size={26} color={iconColor(focused)} />,
        }}
      />
      <Tabs.Screen
        name="ai-chatbot"
        options={{
          title: 'Coach',
          tabBarIcon: ({ focused }) => <MaterialIcons name="chat-bubble-outline" size={23} color={iconColor(focused)} />,
        }}
      />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="history" options={{ href: null }} />
      <Tabs.Screen name="diet-plan" options={{ href: null }} />
    </Tabs>
  );
}
