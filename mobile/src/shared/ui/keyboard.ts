import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { Keyboard, Platform, type View } from 'react-native';

export type MeasuredView = ComponentRef<typeof View>;

/**
 * Computes how much of the container bottom is covered by the soft keyboard.
 * Measuring the container avoids double padding on Android devices that still resize the window,
 * while fixing edge-to-edge Android 15+/SDK 58 where the window no longer resizes automatically.
 */
export function useKeyboardOverlap(containerRef: RefObject<MeasuredView | null>) {
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (event) => {
      if (Platform.OS !== 'android') return;
      const screenY = event.endCoordinates.screenY;
      const fallbackHeight = event.endCoordinates.height;
      const node = containerRef.current;
      if (!node || typeof node.measureInWindow !== 'function' || screenY <= 0) {
        setOverlap(Math.max(0, Math.round(fallbackHeight)));
        return;
      }
      node.measureInWindow((_x: number, y: number, _width: number, height: number) => {
        if (height <= 0) {
          setOverlap(Math.max(0, Math.round(fallbackHeight)));
          return;
        }
        const next = Math.max(0, Math.round(y + height - screenY));
        setOverlap(next);
      });
    });

    const hide = Keyboard.addListener(hideEvent, () => {
      setOverlap(0);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, [containerRef]);

  return overlap;
}
