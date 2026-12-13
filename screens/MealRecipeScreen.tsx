import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ClipboardList, Heart, ShoppingBasket } from 'lucide-react-native';
import { Image, Pressable, ScrollView, View, useColorScheme } from 'react-native';
// import { useContext } from 'react';
// import { FavoriteContext } from '@/store/context/favorite';
import { toggleFavorite } from '@/store/favoritesSlice';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RootStackParamList } from '@/App';
import { MealMetadata } from '@/components/meal-metadata';
import { Text } from '@/components/ui/text';
import { MEALS } from '@/data/dummy-data';
import { THEME } from '@/lib/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MealRecipe'>;

export default function MealRecipeScreen({ route }: Props) {
  const { right, bottom, left } = useSafeAreaInsets();
  const iconColor = THEME[useColorScheme() === 'dark' ? 'dark' : 'light'].primary;
  const meal = MEALS.find(({ id }) => id === route.params?.mealId);
  // const { ids, addFavorite, removeFavorite } = useContext(FavoriteContext);
  const dispatch = useAppDispatch();
  const saved = useAppSelector(state => state.favorites.ids.includes(route.params.mealId));

  if (!meal) {
    return <Text className="p-4 text-muted-foreground">Recipe not found.</Text>;
  }

  // const saved = ids.includes(meal.id);
  return (
    <ScrollView
      automaticallyAdjustContentInsets={false}
      className="flex-1"
      style={{ marginRight: right, marginLeft: left }}
      contentContainerClassName="mx-auto w-full max-w-3xl gap-5 px-4 pt-4 sm:px-6"
      contentContainerStyle={{ paddingBottom: bottom + 24 }}>
      <View>
        <Image
          accessible={false}
          className="aspect-video w-full rounded-2xl bg-muted"
          resizeMode="cover"
          source={{ uri: meal.imageUrl }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from favorites' : 'Add to favorites'}
          accessibilityState={{ selected: saved }}
          // onPress={() => saved ? removeFavorite(meal.id) : addFavorite(meal.id)}
          onPress={() => dispatch(toggleFavorite(meal.id))}
          className="absolute right-3 top-3 h-12 w-12 items-center justify-center rounded-full bg-background active:bg-muted">
          <Heart size={24} color="#e11d48" fill={saved ? '#e11d48' : 'none'} aria-hidden />
        </Pressable>
      </View>
      <MealMetadata meal={meal} showId />
      <View className="gap-2.5 rounded-2xl bg-muted p-4">
        <View className="flex-row items-center gap-2">
          <ShoppingBasket size={18} color={iconColor} accessible={false} aria-hidden />
          <Text variant="h3" className="text-lg">Ingredients</Text>
        </View>
        {meal.ingredients.map((ingredient: string, index: number) => (
          <View key={index} className="flex-row items-start gap-3">
            <View accessible={false} className="mt-2 h-1.5 w-1.5 rounded-full bg-primary" />
            <Text className="flex-1 text-sm leading-5">{ingredient}</Text>
          </View>
        ))}
      </View>
      <View className="gap-3">
        <View className="flex-row items-center gap-2">
          <ClipboardList size={18} color={iconColor} accessible={false} aria-hidden />
          <Text variant="h3" className="text-lg">Instructions</Text>
        </View>
        {meal.steps.map((step: string, index: number) => (
          <View key={index} className="flex-row items-start gap-3">
            <View className="min-h-7 min-w-7 items-center justify-center rounded-full bg-secondary px-1.5">
              <Text className="text-xs font-semibold text-secondary-foreground">{index + 1}</Text>
            </View>
            <Text className="flex-1 text-sm leading-6">{step}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
