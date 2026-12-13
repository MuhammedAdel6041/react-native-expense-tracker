// Context API practice version. Redux is active in store/store.ts.
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { createContext, useEffect, useRef, useState, type ReactNode } from 'react';
//
// const storageKey = 'meals:favoriteIds';
//
// type FavoriteContextType = {
//     ids: string[];
//     addFavorite: (id: string) => void;
//     removeFavorite: (id: string) => void;
// };
//
// type FavoriteContextProviderProps = {
//     children: ReactNode;
// };
//
// export const FavoriteContext = createContext<FavoriteContextType>({
//     ids: [],
//     addFavorite: (_id) => {},
//     removeFavorite: (_id) => {},
// });
//
// function FavoriteContextProvider({
//     children,
// }: FavoriteContextProviderProps) {
//     const [ids, setFavoriteMealIds] = useState<string[] | null>(null);
//     const changed = useRef(false);
//     const pendingWrite = useRef(Promise.resolve());
//
//     useEffect(() => {
//         let active = true;
//         async function loadFavorites() {
//             let restored: string[] = [];
//             try {
//                 const stored = await AsyncStorage.getItem(storageKey);
//                 const parsed: unknown = stored === null ? [] : JSON.parse(stored);
//                 if (Array.isArray(parsed) && parsed.every(id => typeof id === 'string')) {
//                     restored = parsed;
//                 }
//             } catch (error) {
//                 console.warn('Could not load favorites', error);
//             }
//             if (active) setFavoriteMealIds(restored);
//         }
//         void loadFavorites();
//         return () => { active = false; };
//     }, []);
//
//     useEffect(() => {
//         if (ids === null || !changed.current) return;
//         pendingWrite.current = pendingWrite.current
//             .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(ids)))
//             .catch(error => console.warn('Could not save favorites', error));
//     }, [ids]);
//
//     if (ids === null) return null;
//
//     function addFavorite(id: string) {
//         changed.current = true;
//         setFavoriteMealIds(current => current && !current.includes(id) ? [...current, id] : current);
//     }
//
//     function removeFavorite(id: string) {
//         changed.current = true;
//         setFavoriteMealIds(current => current && current.filter(mealId => mealId !== id));
//     }
//
//     const value: FavoriteContextType = {
//         ids,
//         addFavorite: addFavorite,
//         removeFavorite: removeFavorite,
//     };
//     return (
//         <FavoriteContext.Provider value={value}>
//             {children}
//         </FavoriteContext.Provider>
//     );
// }
//
// export default FavoriteContextProvider;
