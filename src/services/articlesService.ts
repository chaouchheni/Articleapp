import { API_ENDPOINTS } from '../config/aws';
import { Article, ApiResponse, ApiError } from '../types';

class ArticlesService {
  private async makeRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        const error: ApiError = data;
        throw new Error(error.error || error.message || 'Erreur API');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async getAllArticles(idToken: string): Promise<Article[]> {
    const response = await this.makeRequest<ApiResponse<Article[]>>(
      API_ENDPOINTS.articles,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    return response.data;
  }

  async getArticleById(id: string, idToken: string): Promise<Article> {
    const response = await this.makeRequest<ApiResponse<Article>>(
      API_ENDPOINTS.articleById(id),
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    return response.data;
  }

  async createArticle(
    article: { title: string; content: string; author: string },
    idToken: string
  ): Promise<Article> {
    const response = await this.makeRequest<ApiResponse<Article>>(
      API_ENDPOINTS.articles,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(article),
      }
    );

    return response.data;
  }

  async updateArticle(
    id: string,
    article: { title: string; content: string; author: string },
    idToken: string
  ): Promise<Article> {
    const response = await this.makeRequest<ApiResponse<Article>>(
      API_ENDPOINTS.articleById(id),
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(article),
      }
    );

    return response.data;
  }

  async deleteArticle(id: string, idToken: string): Promise<Article> {
    const response = await this.makeRequest<ApiResponse<Article>>(
      API_ENDPOINTS.articleById(id),
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    return response.data;
  }
}

export const articlesService = new ArticlesService();