import './global.css';

import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { DrawerActions, NavigationContainer, type NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PortalHost } from '@rn-primitives/portal';
import { StatusBar } from 'expo-status-bar';
import { Heart, LayoutGrid, Menu, Utensils } from 'lucide-react-native';
import { Pressable, View, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { CATEGORIES, MEALS } from '@/data/dummy-data';
import { THEME } from '@/lib/theme';
import { pressGuardRootId, useScrollPressGuard } from '@/lib/use-scroll-press-guard';
import CategoriesScreen from '@/screens/CategoriesScreen';
import MealRecipeScreen from '@/screens/MealRecipeScreen';
import MealsOverview from '@/screens/MealsOverview';
import { useEffect, useState } from 'react';
// import FavoriteContextProvider from './store/context/favorite';
import { Provider } from 'react-redux';
import { createAppStore, type AppStore } from '@/store/store';

export type RootStackParamList = {
  Categories: undefined;
  Favorites: undefined;
  MealsOverview: { categoryId: string };
  MealRecipe: { mealId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
type MealStackParams = NavigatorScreenParams<RootStackParamList>;
const Drawer = createDrawerNavigator<{ MealStack: MealStackParams | undefined }>();

function MealDrawerContent(props: DrawerContentComponentProps) {
  const theme = THEME[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const stack = props.state.routes[props.state.index].state;
  const currentScreen = stack?.routes[stack.index ?? 0];

  function openScreen(destination?: { name: 'Favorites' } | { name: 'MealsOverview'; params: { categoryId: string } }) {
    const routes = [{ name: 'Categories' }, ...(destination ? [destination] : [])];
    const params: MealStackParams = { state: { index: routes.length - 1, routes } };
    props.navigation.navigate('MealStack', params);
    props.navigation.closeDrawer();
  }

  return (
    <DrawerContentScrollView {...props}>
      <View className="px-5 py-3">
        <Text variant="h2" className="border-0 text-xl">Meal Categories</Text>
      </View>
      <DrawerItem
        label="All categories"
        focused={currentScreen?.name === 'Categories'}
        onPress={() => openScreen()}
        icon={({ color, size }) => <LayoutGrid color={color} size={size} aria-hidden />}
        activeTintColor={theme.primary}
        activeBackgroundColor={theme.secondary}
        inactiveTintColor={theme.foreground}
      />
      <DrawerItem
        label="Favorites"
        focused={currentScreen?.name === 'Favorites'}
        onPress={() => openScreen({ name: 'Favorites' })}
        icon={({ color, size }) => <Heart color={color} size={size} aria-hidden />}
        activeTintColor={theme.primary}
        activeBackgroundColor={theme.secondary}
        inactiveTintColor={theme.foreground}
      />
      {CATEGORIES.map(({ id, title }) => (
        <DrawerItem
          key={id}
          label={title}
          focused={
            currentScreen?.name === 'MealsOverview' &&
            currentScreen.params != null &&
            'categoryId' in currentScreen.params &&
            currentScreen.params.categoryId === id
          }
          onPress={() => openScreen({ name: 'MealsOverview', params: { categoryId: id } })}
          icon={({ color, size }) => <Utensils color={color} size={size} aria-hidden />}
          activeTintColor={theme.primary}
          activeBackgroundColor={theme.secondary}
          inactiveTintColor={theme.foreground}
        />
      ))}
    </DrawerContentScrollView>
  );
}

function MealStack() {
  const theme = THEME[useColorScheme() === 'dark' ? 'dark' : 'light'];

  return (
    <Stack.Navigator
      screenOptions={({ navigation }) => ({
        contentStyle: { backgroundColor: 'transparent' },
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.foreground,
        headerRight: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open meal categories menu"
            className="h-11 w-11 items-center justify-center rounded-full active:bg-muted"
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Menu size={24} color={theme.primary} accessible={false} aria-hidden />
          </Pressable>
        ),
      })}>
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ title: 'Meal App', animation: 'fade', animationDuration: 150 }}
      />
      <Stack.Screen
        name="MealsOverview"
        component={MealsOverview}
        options={({ route }) => ({
          title: CATEGORIES.find(({ id }) => id === route.params?.categoryId)?.title ?? 'Meals',
          animation: 'fade',
          animationDuration: 150,
        })}
      />
      <Stack.Screen name="Favorites" component={MealsOverview} />
      <Stack.Screen
        name="MealRecipe"
        component={MealRecipeScreen}
        options={({ route }) => ({
          title: MEALS.find(({ id }) => id === route.params?.mealId)?.title ?? 'Recipe',
        })}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  // Context API alternative to the Redux setup below:
  // return <FavoriteContextProvider><MealApp /></FavoriteContextProvider>;

  const [store, setStore] = useState<AppStore | null>(null);
  useEffect(() => {
    let active = true;
    void createAppStore().then(result => {
      if (active) setStore(result);
    });
    return () => { active = false; };
  }, []);

  if (!store) return null;
  return <Provider store={store}><MealApp /></Provider>;
}

function MealApp() {
  useScrollPressGuard();
  const theme = THEME[useColorScheme() === 'dark' ? 'dark' : 'light'];

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View nativeID={pressGuardRootId} className="flex-1 bg-background">
          <NavigationContainer>
            <Drawer.Navigator
              drawerContent={(props) => <MealDrawerContent {...props} />}
              screenOptions={{
                headerShown: false,
                drawerStyle: { backgroundColor: theme.background },
                sceneStyle: { backgroundColor: 'transparent' },
              }}>
              <Drawer.Screen name="MealStack" component={MealStack} />
            </Drawer.Navigator>
          </NavigationContainer>
          <StatusBar style="auto" />
          <PortalHost />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
