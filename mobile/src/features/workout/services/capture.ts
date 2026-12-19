import type { CameraView } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';

// Keep full-resolution camera data native. Only the reduced JPEG crosses the bridge.
export async function capture(camera: CameraView) {
  const picture = await camera.takePictureAsync({ pictureRef: true, shutterSound: false, base64: false });
  const context = ImageManipulator.manipulate(picture);
  try {
    context.resize(picture.width > picture.height ? { width: 192 } : { height: 192 });
    const frame = await context.renderAsync();
    try {
      const result = await frame.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
      new File(result.uri).delete();
      if (!result.base64) throw new Error('Could not encode camera frame.');
      return result.base64;
    } finally {
      frame.release();
    }
  } finally {
    context.release();
    picture.release();
  }
}
