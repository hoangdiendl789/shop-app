/** Hook lấy danh sách người dùng (admin). */
import { UserService } from '@/database/services/UserService';
import { useAsyncData } from './useAsyncData';

export const useUsers = () => useAsyncData(() => UserService.list(), []);
