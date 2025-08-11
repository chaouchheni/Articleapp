import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  InitiateAuthCommand,
  GetUserCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { AWS_CONFIG } from '../config/aws';
import { User } from '../types';

class CognitoService {
  private client: CognitoIdentityProviderClient;

  constructor() {
    this.client = new CognitoIdentityProviderClient({
      region: AWS_CONFIG.region,
    });
  }

  async signUp(email: string, password: string): Promise<boolean> {
    try {
      const command = new SignUpCommand({
        ClientId: AWS_CONFIG.userPoolClientId,
        Username: email,
        Password: password,
        UserAttributes: [
          {
            Name: 'email',
            Value: email,
          },
        ],
      });

      await this.client.send(command);
      return true;
    } catch (error) {
      console.error('SignUp error:', error);
      throw this.handleError(error);
    }
  }

  async signIn(email: string, password: string): Promise<User> {
    try {
      const command = new InitiateAuthCommand({
        AuthFlow: 'USER_PASSWORD_AUTH',
        ClientId: AWS_CONFIG.userPoolClientId,
        AuthParameters: {
          USERNAME: email,
          PASSWORD: password,
        },
      });

      const response = await this.client.send(command);
      
      if (!response.AuthenticationResult?.IdToken) {
        throw new Error('Authentification échouée');
      }

      const { IdToken, AccessToken, RefreshToken } = response.AuthenticationResult;

      // Décoder le token pour obtenir les informations utilisateur
      const tokenPayload = this.decodeJWT(IdToken);

      return {
        email: tokenPayload.email,
        sub: tokenPayload.sub,
        idToken: IdToken,
        accessToken: AccessToken!,
        refreshToken: RefreshToken,
      };
    } catch (error) {
      console.error('SignIn error:', error);
      throw this.handleError(error);
    }
  }

  async getUser(accessToken: string): Promise<User | null> {
    try {
      const command = new GetUserCommand({
        AccessToken: accessToken,
      });

      const response = await this.client.send(command);
      
      if (!response.UserAttributes) {
        return null;
      }

      const email = response.UserAttributes.find(attr => attr.Name === 'email')?.Value;
      const sub = response.UserAttributes.find(attr => attr.Name === 'sub')?.Value;

      if (!email || !sub) {
        return null;
      }

      return {
        email,
        sub,
        idToken: '',
        accessToken,
      };
    } catch (error) {
      console.error('GetUser error:', error);
      return null;
    }
  }

  async signOut(): Promise<void> {
    try {
      // Note: AWS Cognito ne nécessite pas toujours un appel explicite de déconnexion
      // pour les tokens JWT, mais on peut l'implémenter si nécessaire
      console.log('User signed out');
    } catch (error) {
      console.error('SignOut error:', error);
    }
  }

  private decodeJWT(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      throw new Error('Token invalide');
    }
  }

  private handleError(error: any): Error {
    if (error.name === 'UserNotFoundException') {
      return new Error('Utilisateur non trouvé');
    }
    if (error.name === 'NotAuthorizedException') {
      return new Error('Email ou mot de passe incorrect');
    }
    if (error.name === 'UsernameExistsException') {
      return new Error('Un compte avec cet email existe déjà');
    }
    if (error.name === 'InvalidPasswordException') {
      return new Error('Le mot de passe ne respecte pas les critères requis');
    }
    if (error.name === 'TooManyRequestsException') {
      return new Error('Trop de tentatives. Réessayez plus tard');
    }
    
    return new Error(error.message || 'Une erreur est survenue');
  }
}

export const cognitoService = new CognitoService();