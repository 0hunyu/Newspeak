import { User, LoginApiResponse } from '@/types';

export const transformUserFromApi = (apiUser: LoginApiResponse['user']): User => ({
  name: apiUser.nickname,
  email: apiUser.email,
  profileImage: apiUser.profileImageUrl,
  rating: apiUser.rating,
});