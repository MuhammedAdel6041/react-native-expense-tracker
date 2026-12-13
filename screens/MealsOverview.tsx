import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Heart, Utensils } from 'lucide-react-native';
// import { useContext } from 'react';
// import { FavoriteContext } from '@/store/context/favorite';
import { useAppSelector } from '@/store/store';
import { FlatList, Image, Pressable, View, useColorScheme, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RootStackParamList } from '@/App';
import { MealMetadata } from '@/components/meal-metadata';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { CATEGORIES, MEALS } from '@/data/dummy-data';
import { THEME } from '@/lib/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MealsOverview' | 'Favorites'>;

export default function MealsOverview({ navigation, route }: Props) {
  const { right, bottom, left } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const iconColor = THEME[useColorScheme() === 'dark' ? 'dark' : 'light'].primary;
  const numColumns = width >= 768 ? 2 : 1;
  const categoryId = route.params?.categoryId;
  const category = CATEGORIES.find(({ id }) => id === categoryId);
  // const { ids } = useContext(FavoriteContext);
  const ids = useAppSelector(state => state.favorites.ids);
  const favorites = route.name === 'Favorites';
  const Icon = favorites ? Heart : Utensils;
  const meals = MEALS.filter((meal) =>
    favorites ? ids.includes(meal.id) : category && meal.categoryIds.includes(category.id)
  );

  return (
    <FlatList
      key={numColumns}
      data={meals}
      keyExtractor={(meal) => meal.id}
      numColumns={numColumns}
      automaticallyAdjustContentInsets={false}
      className="flex-1"
      contentContainerClassName="mx-auto w-full max-w-4xl px-3 pb-8 pt-4 sm:px-6 sm:pt-8"
      style={{ marginRight: right, marginBottom: bottom, marginLeft: left }}
      ListHeaderComponent={
        <View className="mb-4 flex-row items-center gap-2 px-2">
          <Icon size={22} color={iconColor} accessible={false} aria-hidden />
          <Text variant="h1" className="flex-1 text-left text-3xl sm:text-4xl">
            {favorites ? 'Favorites' : category?.title ?? 'Meals'}
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text className="px-2 text-muted-foreground">
          {favorites ? 'Tap the heart on a recipe to save it here.' : 'No meals found for this category.'}
        </Text>
      }
      renderItem={({ item }) => (
        <View className={numColumns === 2 ? 'w-1/2 p-2' : 'w-full p-2'}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View recipe for ${item.title}`}
            onPress={() => navigation.navigate('MealRecipe', { mealId: item.id })}
            className="flex-1 active:opacity-90 web:hover:cursor-pointer">
            <Card className="flex-1 gap-0 rounded-2xl p-0 shadow-md shadow-black/15">
              <Image
                accessible={false}
                className="aspect-video w-full rounded-t-[15px] bg-muted"
                resizeMode="cover"
                source={{ uri: item.imageUrl }}
              />
              <CardHeader className="px-4 py-4 sm:px-5">
                <CardTitle aria-level={2} className="text-xl leading-6">
                  {item.title}
                </CardTitle>
                <MealMetadata meal={item} />
              </CardHeader>
            </Card>
          </Pressable>
        </View>
      )}
    />
  );
}
