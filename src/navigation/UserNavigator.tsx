/**
 * UserNavigator — điều hướng cho người dùng cuối.
 * Bottom tabs: Trang chủ, Giỏ hàng (kèm badge), Đơn hàng, Hồ sơ.
 */
import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type {
  UserCartStackParamList,
  UserHomeStackParamList,
  UserOrderStackParamList,
  UserTabParamList,
} from './types';
import { HomeScreen } from '@/screens/user/HomeScreen';
import { ProductDetailScreen } from '@/screens/user/ProductDetailScreen';
import { CartScreen } from '@/screens/user/CartScreen';
import { CheckoutScreen } from '@/screens/user/CheckoutScreen';
import { OrderHistoryScreen } from '@/screens/user/OrderHistoryScreen';
import { OrderDetailScreen } from '@/screens/user/OrderDetailScreen';
import { ProfileScreen } from '@/screens/user/ProfileScreen';
import { useAuth } from '@/context/AuthContext';
import { useCartStore } from '@/context/cartStore';
import { colors } from '@/theme';

const HomeStack = createNativeStackNavigator<UserHomeStackParamList>();
const HomeStackNavigator: React.FC = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="Home" component={HomeScreen} />
    <HomeStack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </HomeStack.Navigator>
);

const CartStack = createNativeStackNavigator<UserCartStackParamList>();
const CartStackNavigator: React.FC = () => (
  <CartStack.Navigator screenOptions={{ headerShown: false }}>
    <CartStack.Screen name="Cart" component={CartScreen} />
    <CartStack.Screen name="Checkout" component={CheckoutScreen} />
  </CartStack.Navigator>
);

const OrderStack = createNativeStackNavigator<UserOrderStackParamList>();
const OrderStackNavigator: React.FC = () => (
  <OrderStack.Navigator screenOptions={{ headerShown: false }}>
    <OrderStack.Screen name="OrderHistory" component={OrderHistoryScreen} />
    <OrderStack.Screen name="OrderDetail" component={OrderDetailScreen} />
  </OrderStack.Navigator>
);

const Tab = createBottomTabNavigator<UserTabParamList>();

const TAB_ICONS: Record<
  keyof UserTabParamList,
  keyof typeof MaterialCommunityIcons.glyphMap
> = {
  HomeTab: 'storefront',
  CartTab: 'cart',
  OrdersTab: 'receipt',
  ProfileTab: 'account',
};

export const UserNavigator: React.FC = () => {
  const { user } = useAuth();
  const totalQuantity = useCartStore((s) => s.totalQuantity);
  const loadCart = useCartStore((s) => s.load);

  // Nạp giỏ hàng ngay khi vào khu vực người dùng.
  useEffect(() => {
    if (user) void loadCart(user.id);
  }, [user, loadCart]);

  return (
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
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ title: 'Trang chủ' }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartStackNavigator}
        options={{
          title: 'Giỏ hàng',
          tabBarBadge: totalQuantity > 0 ? totalQuantity : undefined,
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrderStackNavigator}
        options={{ title: 'Đơn hàng' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Hồ sơ' }}
      />
    </Tab.Navigator>
  );
};
