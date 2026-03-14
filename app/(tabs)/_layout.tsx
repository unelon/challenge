import { Tabs, router } from 'expo-router';
import {
  BarChart3,
  LayoutGrid,
  MessageSquare,
  Plus,
  Trophy,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

const C = {
  bg: '#071c0b',
  tabBg: '#0a1f0d',
  inactive: '#4b5563',
  active: '#22c55e',
  fab: '#22c55e',
};

function CustomTabBar({ state, descriptors, navigation }: any) {
  // Tab indices: 0=index(Dashboard), 1=badges, 2=community, 3=stats
  // We insert the FAB between badges(1) and community(2)
  const tabs = state.routes.filter((r: any) => r.name !== 'explore');

  return (
    <View style={styles.tabBar}>
      {tabs.map((route: any, idx: number) => {
        const realIndex = state.routes.findIndex((r: any) => r.name === route.name);
        const isFocused = state.index === realIndex;
        const color = isFocused ? C.active : C.inactive;

        function onPress() {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }

        // Insert FAB after badges (idx 1)
        const showFab = idx === 1;

        return (
          <React.Fragment key={route.key}>
            <TouchableOpacity style={styles.tab} onPress={onPress} activeOpacity={0.7}>
              {route.name === 'index' && <LayoutGrid size={24} color={color} />}
              {route.name === 'badges' && <Trophy size={24} color={color} />}
              {route.name === 'community' && <MessageSquare size={24} color={color} />}
              {route.name === 'stats' && <BarChart3 size={24} color={color} />}
            </TouchableOpacity>

            {showFab && (
              <View style={styles.fabWrap}>
                <TouchableOpacity
                  style={styles.fab}
                  onPress={() => router.push('/(onboarding)/select-habit')}
                  activeOpacity={0.85}
                >
                  <Plus size={28} color="#000" strokeWidth={3} />
                </TouchableOpacity>
              </View>
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="badges" />
      <Tabs.Screen name="community" />
      <Tabs.Screen name="stats" />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: C.tabBg,
    borderTopWidth: 1,
    borderTopColor: '#1a3d1e',
    paddingBottom: 28,
    paddingTop: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  fabWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.fab,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    shadowColor: '#22c55e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
