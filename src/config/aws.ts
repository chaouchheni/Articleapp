// src/config/aws.ts
export const AWS_CONFIG = {
  region: 'eu-west-3',
  userPoolId: 'eu-west-3_N5id7ADOJ',
  userPoolClientId: '2epfnk5lppvjpr29dkdsjtaqcg',
  apiUrl: 'https://mw70u0uje7.execute-api.eu-west-3.amazonaws.com/prod',
};

export const API_ENDPOINTS = {
  articles: `${AWS_CONFIG.apiUrl}/articles`,
  articleById: (id: string) => `${AWS_CONFIG.apiUrl}/articles/${id}`,
};