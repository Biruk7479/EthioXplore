import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, useWindowDimensions, Pressable, Text } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { ThreeScene } from '../../screens/ThreeDViewerScreen/ThreeScene';
import { ModelLoader } from '../../screens/ThreeDViewerScreen/ModelLoader';
import { ViewerProps } from '../../screens/ThreeDViewerScreen/types';
import { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const ViewerCanvas: React.FC<ViewerProps> = React.memo(({
  modelUri,
  onLoadStart,
  onLoadProgress,
  onLoadSuccess,
  onLoadError,
  config,
}) => {
  const threeSceneRef = useRef<ThreeScene | null>(null);
  const modelLoaderRef = useRef<ModelLoader | null>(null);
  const dimensions = useWindowDimensions();

  // Handle screen orientation and size changes
  useEffect(() => {
    if (threeSceneRef.current) {
      threeSceneRef.current.resize(dimensions.width, dimensions.height);
    }
  }, [dimensions]);

  // Handle desktop key bindings (W, S, A, D) fallback for cross-platform simulation
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const handleKeyDown = (event: KeyboardEvent) => {
        const controller = threeSceneRef.current?.getCameraController();
        if (!controller) return;

        const moveSpeed = 0.3;
        switch (event.key.toLowerCase()) {
          case 'w':
            controller.moveForward(moveSpeed);
            break;
          case 's':
            controller.moveBackward(moveSpeed);
            break;
          case 'a':
            controller.moveLeft(moveSpeed);
            break;
          case 'd':
            controller.moveRight(moveSpeed);
            break;
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (threeSceneRef.current) {
        threeSceneRef.current.dispose();
      }
    };
  }, []);

  const handleContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    const scene = new ThreeScene(gl, config);
    threeSceneRef.current = scene;

    const loader = new ModelLoader();
    modelLoaderRef.current = loader;

    if (onLoadStart) {
      onLoadStart();
    }

    await loader.loadModel(
      modelUri,
      (progress) => {
        if (onLoadProgress) {
          onLoadProgress(progress);
        }
      },
      (gltf: GLTF) => {
        const info = scene.setModel(gltf);
        if (onLoadSuccess) {
          onLoadSuccess({
            ...info,
            uri: typeof modelUri === 'number' ? 'local' : modelUri,
          });
        }
      },
      (error) => {
        if (onLoadError) {
          onLoadError(error);
        }
      }
    );
  };

  const lastScale = useRef(1);

  // Gesture definition using the modern Gesture Handler API
  // Pan gesture handles rotation (1 pointer) and panning (2 pointers)
  const panGesture = Gesture.Pan()
    .minPointers(1)
    .maxPointers(2)
    // onChange carries per-frame deltas; onUpdate would give cumulative translation.
    .onChange((event) => {
      const controller = threeSceneRef.current?.getCameraController();
      if (!controller) return;

      if (event.numberOfPointers === 1) {
        // Use changeX/changeY (deltas) instead of translationX/translationY (cumulative)
        controller.rotate(event.changeX, event.changeY, 0.05);
      } else if (event.numberOfPointers === 2) {
        // Use changeX/changeY (deltas) for translation panning
        controller.pan(event.changeX, event.changeY, 0.05);
      }
    });

  // Pinch gesture handles zoom scaling using last scale references
  const pinchGesture = Gesture.Pinch()
    .onBegin(() => {
      lastScale.current = 1;
    })
    .onUpdate((event) => {
      const controller = threeSceneRef.current?.getCameraController();
      if (!controller) return;

      const deltaScale = event.scale / lastScale.current;
      lastScale.current = event.scale;

      // Inverse mapping: pinching out (larger scale) zooms in (shrinks radius)
      controller.zoom(1 / deltaScale);
    });

  // Composing gestures sequentially/simultaneously
  const composedGesture = Gesture.Race(pinchGesture, panGesture);

  const handleDpadPress = (direction: 'forward' | 'backward' | 'left' | 'right', active: boolean) => {
    if (threeSceneRef.current) {
      threeSceneRef.current.updateMoveState(direction, active);
    }
  };

  return (
    <View style={styles.container}>
      <GestureDetector gesture={composedGesture}>
        <GLView style={styles.glView} onContextCreate={handleContextCreate} />
      </GestureDetector>

      {/* On-screen circular D-pad controller for ergonomic movement control on tablets */}
      <View style={styles.dpadContainer}>
        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [styles.dpadButton, pressed && styles.dpadButtonPressed]}
            onPressIn={() => handleDpadPress('forward', true)}
            onPressOut={() => handleDpadPress('forward', false)}
          >
            <Text style={styles.dpadText}>▲</Text>
          </Pressable>
        </View>
        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [styles.dpadButton, pressed && styles.dpadButtonPressed]}
            onPressIn={() => handleDpadPress('left', true)}
            onPressOut={() => handleDpadPress('left', false)}
          >
            <Text style={styles.dpadText}>◀</Text>
          </Pressable>
          <View style={styles.dpadCenter} />
          <Pressable
            style={({ pressed }) => [styles.dpadButton, pressed && styles.dpadButtonPressed]}
            onPressIn={() => handleDpadPress('right', true)}
            onPressOut={() => handleDpadPress('right', false)}
          >
            <Text style={styles.dpadText}>▶</Text>
          </Pressable>
        </View>
        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [styles.dpadButton, pressed && styles.dpadButtonPressed]}
            onPressIn={() => handleDpadPress('backward', true)}
            onPressOut={() => handleDpadPress('backward', false)}
          >
            <Text style={styles.dpadText}>▼</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    position: 'relative',
  },
  glView: {
    flex: 1,
  },
  dpadContainer: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(20, 20, 20, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dpadButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(40, 40, 40, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4,
    margin: 2,
  },
  dpadButtonPressed: {
    backgroundColor: '#00E5FF',
    borderColor: '#00E5FF',
  },
  dpadCenter: {
    width: 38,
    height: 38,
    margin: 2,
  },
  dpadText: {
    color: '#E0E0E0',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
