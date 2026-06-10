/**
 * Khai báo kiểu cho toàn bộ navigator (type-safe navigation).
 * Mỗi ParamList mô tả các route và tham số đi kèm.
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/** ----- Auth ----- */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/** ----- Admin ----- */
export type AdminProductStackParamList = {
  ProductList: undefined;
  ProductForm: { productId?: number } | undefined;
};
export type AdminCategoryStackParamList = {
  CategoryList: undefined;
  CategoryForm: { categoryId?: number } | undefined;
};
export type AdminOrderStackParamList = {
  OrderList: undefined;
  OrderDetail: { orderId: number };
};
export type AdminTabParamList = {
  Dashboard: undefined;
  Products: undefined;
  Categories: undefined;
  Orders: undefined;
  Users: undefined;
};

/** ----- User ----- */
export type UserHomeStackParamList = {
  Home: undefined;
  ProductDetail: { productId: number };
};
export type UserCartStackParamList = {
  Cart: undefined;
  Checkout: undefined;
};
export type UserOrderStackParamList = {
  OrderHistory: undefined;
  OrderDetail: { orderId: number };
};
export type UserTabParamList = {
  HomeTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

/** ----- Screen prop helpers ----- */
export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type AdminProductScreenProps<T extends keyof AdminProductStackParamList> =
  NativeStackScreenProps<AdminProductStackParamList, T>;
export type AdminCategoryScreenProps<
  T extends keyof AdminCategoryStackParamList
> = NativeStackScreenProps<AdminCategoryStackParamList, T>;
export type AdminOrderScreenProps<T extends keyof AdminOrderStackParamList> =
  NativeStackScreenProps<AdminOrderStackParamList, T>;
export type AdminTabScreenProps<T extends keyof AdminTabParamList> =
  BottomTabScreenProps<AdminTabParamList, T>;

export type UserHomeScreenProps<T extends keyof UserHomeStackParamList> =
  NativeStackScreenProps<UserHomeStackParamList, T>;
export type UserCartScreenProps<T extends keyof UserCartStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<UserCartStackParamList, T>,
    BottomTabScreenProps<UserTabParamList>
  >;
export type UserOrderScreenProps<T extends keyof UserOrderStackParamList> =
  NativeStackScreenProps<UserOrderStackParamList, T>;
