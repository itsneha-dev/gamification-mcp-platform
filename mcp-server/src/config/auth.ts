let userAccessToken: string | null = null;

export const setUserAccessToken = (token: string) => {
  userAccessToken = token;
};

export const getUserAccessToken = () => {
  if (!userAccessToken) {
    throw new Error("Please login first");
  }

  return userAccessToken;
};

export const clearUserAccessToken = () => {
  userAccessToken = null;
};