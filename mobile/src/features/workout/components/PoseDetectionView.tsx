import React, { forwardRef, memo, useImperativeHandle, useRef } from 'react';
import { WebView } from 'react-native-webview';
import {
  allowPoseNavigation,
  parsePoseMessage,
  type Detection,
} from '@/features/workout/services/poseBridge';

export type { Detection } from '@/features/workout/services/poseBridge';
export type PoseDetectionHandle = { processFrame: (jpeg: string, id: number) => void };
type Props = {
  onFrame: (sample: Detection) => void;
  onReady: () => void;
  onError: () => void;
  onModelStage: () => void;
};

const source = {
  html: `<!doctype html><html><head><meta charset="utf-8"></head><body>
<script>
const post = message => window.ReactNativeWebView.postMessage(JSON.stringify(message));
function script(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = reject;
    document.head.appendChild(tag);
  });
}
async function start() {
  await script('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
  await tf.ready();
  post({type:'model'});
  await script('https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2.1.3/dist/pose-detection.js');
  const detector = await poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, {
    modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
    modelUrl: 'https://tfhub.dev/google/tfjs-model/movenet/singlepose/lightning/4',
    enableSmoothing: true,
    minPoseScore: 0.3
  });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  await detector.estimatePoses(canvas);
  detector.reset();
  window.processFrame = (jpeg, id) => {
    const image = new Image();
    image.onload = async () => {
      try {
        const before = performance.now();
        const poses = await detector.estimatePoses(image, {}, before);
        const points = poses.length ? poses[0].keypoints : [];
        post({type:'frame', id, points, width:image.naturalWidth, height:image.naturalHeight,
          inferenceMs:performance.now() - before});
      } catch { post({type:'error'}); }
    };
    image.onerror = () => post({type:'error'});
    image.src = 'data:image/jpeg;base64,' + jpeg;
  };
  post({type:'ready'});
}
start().catch(() => post({type:'error'}));
</script></body></html>`,
};

const PoseDetectionView = forwardRef<PoseDetectionHandle, Props>(function PoseDetectionView(
  { onFrame, onReady, onError, onModelStage },
  ref,
) {
  const view = useRef<WebView<object>>(null);
  useImperativeHandle(
    ref,
    () => ({
      processFrame(jpeg, id) {
        view.current?.injectJavaScript(`window.processFrame(${JSON.stringify(jpeg)},${id});true;`);
      },
    }),
    [],
  );

  // The WebView hands unlisted origins to the OS. Intercept every navigation locally.
  return (
    <WebView<object>
      ref={view}
      source={source}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={({ url }) => allowPoseNavigation(url)}
      allowFileAccess={false}
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      mixedContentMode="never"
      setSupportMultipleWindows={false}
      containerStyle={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
      onError={onError}
      onRenderProcessGone={onError}
      onContentProcessDidTerminate={onError}
      onMessage={(event) => {
        const message = parsePoseMessage(event.nativeEvent.data);
        switch (message?.type) {
          case 'frame':
            onFrame(message);
            break;
          case 'model':
            onModelStage();
            break;
          case 'ready':
            onReady();
            break;
          default:
            onError();
        }
      }}
    />
  );
});

export default memo(PoseDetectionView);
