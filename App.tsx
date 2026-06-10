/**
 * App — điểm vào ứng dụng.
 *
 * Thứ tự khởi tạo:
 *  1. Khởi tạo database (mở SQLite, migrate, seed) — chặn UI bằng loading.
 *  2. Bọc các Provider: SafeArea, Paper (UI), Auth (xác thực).
 *  3. NavigationContainer + RootNavigator điều phối theo vai trò.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';

import { initDatabase } from '@/database';
import { AuthProvider } from '@/context/AuthContext';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ErrorState, LoadingOverlay } from '@/components';
import { paperTheme } from '@/theme';
import { logger } from '@/utils/logger';

export default function App(): React.ReactElement {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setup = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      await initDatabase();
      setReady(true);
    } catch (e) {
      logger.error('App.setup', e);
      setError('Không thể khởi tạo dữ liệu. Vui lòng thử lại.');
    }
  }, []);

  useEffect(() => {
    void setup();
  }, [setup]);

  if (error) {
    return (
      <SafeAreaProvider>
        <ErrorState message={error} onRetry={setup} />
      </SafeAreaProvider>
    );
  }

  if (!ready) {
    return (
      <SafeAreaProvider>
        <LoadingOverlay message="Đang chuẩn bị dữ liệu..." />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <AuthProvider>
          <NavigationContainer>
            <StatusBar style="dark" />
            <RootNavigator />
          </NavigationContainer>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
