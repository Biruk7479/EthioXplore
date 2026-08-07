import React, { useState, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ViewerCanvas } from '../../components/ThreeDViewer/ViewerCanvas';
import { LoadingOverlay } from '../../components/ThreeDViewer/LoadingOverlay';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { ModelInfo } from './types';

type Props = NativeStackScreenProps<RootStackParamList, 'ThreeDViewer'>;

export const ThreeDViewerScreen: React.FC<Props> = ({ route, navigation }) => {
  // Use route params if available, otherwise default to local asset path
  const modelUri = useMemo(() => {
    return route?.params?.modelUri ?? require('../../assets/models/heritage-test.glb');
  }, [route?.params?.modelUri]);

  const [loading, setLoading] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<Error | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [retryKey, setRetryKey] = useState<number>(0);

  const handleLoadStart = useCallback(() => {
    setLoading(true);
    setProgress(0);
    setError(null);
  }, []);

  const handleLoadProgress = useCallback((percent: number) => {
    setProgress(percent);
  }, []);

  const handleLoadSuccess = useCallback((info: ModelInfo) => {
    setLoading(false);
    setModelInfo(info);
  }, []);

  const handleLoadError = useCallback((err: Error) => {
    setLoading(false);
    setError(err);
  }, []);

  const handleRetry = useCallback(() => {
    setRetryKey((prev) => prev + 1);
  }, []);

  const sceneConfig = useMemo(() => ({
    backgroundColor: '#121212',
    enableShadows: true,
  }), []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Navigation / Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {route?.params?.title ?? modelInfo?.name ?? 'Heritage 3D Viewer'}
          </Text>
        </View>

        {/* 3D Scene View Container */}
        <View style={styles.viewerContainer}>
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>Unable to load 3D model</Text>
              <Text style={styles.errorSub}>{error.message}</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={handleRetry}
                activeOpacity={0.8}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ViewerCanvas
              key={`${typeof modelUri === 'number' ? 'local' : modelUri}-${retryKey}`}
              modelUri={modelUri}
              onLoadStart={handleLoadStart}
              onLoadProgress={handleLoadProgress}
              onLoadSuccess={handleLoadSuccess}
              onLoadError={handleLoadError}
              config={sceneConfig}
            />
          )}

          {/* Transparent progress percentage overlays */}
          {loading && <LoadingOverlay progress={progress} />}
        </View>

        {/* Metadata Overlay Detail Panel */}
        {modelInfo && !loading && !error && (
          <View style={styles.infoPanel}>
            <Text style={styles.infoTitle}>{modelInfo.name}</Text>
            {modelInfo.polygonCount !== undefined && (
              <Text style={styles.infoText}>
                Geometry complexity: {modelInfo.polygonCount.toLocaleString()} polygons
              </Text>
            )}
            {modelInfo.boundingBoxSize && (
              <Text style={styles.infoText}>
                Dimensions: {modelInfo.boundingBoxSize.x.toFixed(1)}m ×{' '}
                {modelInfo.boundingBoxSize.y.toFixed(1)}m ×{' '}
                {modelInfo.boundingBoxSize.z.toFixed(1)}m
              </Text>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    flex: 1,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: '#1A1A1A',
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 16,
  },
  backButtonText: {
    color: '#00E5FF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  viewerContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#121212',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#121212',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF5252',
    marginBottom: 8,
  },
  errorSub: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    backgroundColor: '#00E5FF',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  retryText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#121212',
  },
  infoPanel: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    backgroundColor: 'rgba(26, 26, 26, 0.9)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#AAAAAA',
    marginTop: 3,
  },
});
export default ThreeDViewerScreen;
