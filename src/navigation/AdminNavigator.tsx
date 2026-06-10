/**
 * AdminNavigator — điều hướng cho quản trị viên.
 * Bottom tabs: Tổng quan, Sản phẩm, Danh mục, Đơn hàng, Người dùng.
 * Mỗi mục quản lý dùng stack riêng để hỗ trợ màn hình con (form/detail).
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type {
  AdminCategoryStackParamList,
  AdminOrderStackParamList,
  AdminProductStackParamList,
  AdminTabParamList,
} from './types';
import { AdminDashboardScreen } from '@/screens/admin/AdminDashboardScreen';
import { ProductListScreen } from '@/screens/admin/ProductListScreen';
import { ProductFormScreen } from '@/screens/admin/ProductFormScreen';
import { CategoryListScreen } from '@/screens/admin/CategoryListScreen';
import { CategoryFormScreen } from '@/screens/admin/CategoryFormScreen';
import { OrderListScreen } from '@/screens/admin/OrderListScreen';
import { OrderDetailScreen } from '@/screens/admin/OrderDetailScreen';
import { UserListScreen } from '@/screens/admin/UserListScreen';
import { colors } from '@/theme';

const ProductStack = createNativeStackNavigator<AdminProductStackParamList>();
const ProductStackNavigator: React.FC = () => (
  <ProductStack.Navigator screenOptions={{ headerShown: false }}>
    <ProductStack.Screen name="ProductList" component={ProductListScreen} />
    <ProductStack.Screen name="ProductForm" component={ProductFormScreen} />
  </ProductStack.Navigator>
);

const CategoryStack = createNativeStackNavigator<AdminCategoryStackParamList>();
const CategoryStackNavigator: React.FC = () => (
  <CategoryStack.Navigator screenOptions={{ headerShown: false }}>
    <CategoryStack.Screen name="CategoryList" component={CategoryListScreen} />
    <CategoryStack.Screen name="CategoryForm" component={CategoryFormScreen} />
  </CategoryStack.Navigator>
);

const OrderStack = createNativeStackNavigator<AdminOrderStackParamList>();
const OrderStackNavigator: React.FC = () => (
  <OrderStack.Navigator screenOptions={{ headerShown: false }}>
    <OrderStack.Screen name="OrderList" component={OrderListScreen} />
    <OrderStack.Screen name="OrderDetail" component={OrderDetailScreen} />
  </OrderStack.Navigator>
);

const Tab = createBottomTabNavigator<AdminTabParamList>();

/** Ánh xạ tên tab -> icon. */
const TAB_ICONS: Record<
  keyof AdminTabParamList,
  keyof typeof MaterialCommunityIcons.glyphMap
> = {
  Dashboard: 'view-dashboard',
  Products: 'package-variant-closed',
  Categories: 'shape',
  Orders: 'receipt',
  Users: 'account-group',
};

export const AdminNavigator: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      tabBarIcon: ({ color, size }) => (
        <MaterialCommunityIcons
          name={TAB_ICONS[route.name]}
          color={color}
          size={size}
        />
      ),
    })}
  >
    <Tab.Screen
      name="Dashboard"
      component={AdminDashboardScreen}
      options={{ title: 'Tổng quan' }}
    />
    <Tab.Screen
      name="Products"
      component={ProductStackNavigator}
      options={{ title: 'Sản phẩm' }}
    />
    <Tab.Screen
      name="Categories"
      component={CategoryStackNavigator}
      options={{ title: 'Danh mục' }}
    />
    <Tab.Screen
      name="Orders"
      component={OrderStackNavigator}
      options={{ title: 'Đơn hàng' }}
    />
    <Tab.Screen
      name="Users"
      component={UserListScreen}
      options={{ title: 'Người dùng' }}
    />
  </Tab.Navigator>
);
