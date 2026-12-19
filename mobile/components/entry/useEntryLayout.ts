import { useSyncExternalStore } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const subscribe = () => () => {};

export function useEntryLayout() {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Static HTML and the first hydration pass must render the same tree.
  const client = useSyncExternalStore(subscribe, () => true, () => false);
  const width = client ? window.width - insets.left - insets.right : 390;
  const height = client ? window.height - insets.top - insets.bottom : 844;
  const wide = width >= 900 || (width >= 720 && height < 560);
  return { width, height, wide, short: height < 740, landscape: wide && height < 560 };
}
