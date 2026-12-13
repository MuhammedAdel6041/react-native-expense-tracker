import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import favorites from './favoritesSlice';

const storageKey = 'meals:favoriteIds';

async function loadFavorites(): Promise<string[]> {
  try {
    const stored = await AsyncStorage.getItem(storageKey);
    const ids: unknown = stored === null ? [] : JSON.parse(stored);
    if (Array.isArray(ids) && ids.every(id => typeof id === 'string')) {
      return [...new Set(ids)];
    }
  } catch (error) {
    console.warn('Could not load favorites', error);
  }
  return [];
}

export async function createAppStore() {
  let ids = await loadFavorites();
  const store = configureStore({
    reducer: { favorites },
    preloadedState: { favorites: { ids } },
  });

  // Serialize writes so a slower save cannot undo a later tap.
  let pendingWrite = Promise.resolve();
  store.subscribe(() => {
    const nextIds = store.getState().favorites.ids;
    if (nextIds === ids) return;
    ids = nextIds;
    pendingWrite = pendingWrite
      .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(nextIds)))
      .catch(error => console.warn('Could not save favorites', error));
  });
  return store;
}

export type AppStore = Awaited<ReturnType<typeof createAppStore>>;
export type RootState = ReturnType<AppStore['getState']>;
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppStore['dispatch']>();
