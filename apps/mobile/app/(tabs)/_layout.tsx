import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#6b7280',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Case',
          tabBarLabel: 'Case',
        }}
      />
      <Tabs.Screen
        name="read"
        options={{
          title: 'Read',
          tabBarLabel: 'Read',
        }}
      />
      <Tabs.Screen
        name="magazine"
        options={{
          title: 'Magazine',
          tabBarLabel: 'Magazine',
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarLabel: 'Account',
        }}
      />
    </Tabs>
  );
}
