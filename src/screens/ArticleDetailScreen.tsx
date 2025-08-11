
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { useAuth } from '../contexts/AuthContext';
import { articlesService } from '../services/articlesService';
import { Article } from '../types';

type ArticleDetailScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ArticleDetail'
>;
type ArticleDetailScreenRouteProp = RouteProp<RootStackParamList, 'ArticleDetail'>;

interface Props {
  navigation: ArticleDetailScreenNavigationProp;
  route: ArticleDetailScreenRouteProp;
}

export function ArticleDetailScreen({ navigation, route }: Props) {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { articleId } = route.params;

  useEffect(() => {
    loadArticle();
  }, [articleId]);

  const loadArticle = async () => {
    if (!user?.idToken) return;

    try {
      const articleData = await articlesService.getArticleById(articleId, user.idToken);
      setArticle(articleData);
    } catch (error) {
      Alert.alert(
        'Erreur',
        'Impossible de charger l\'article',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
      console.error('Error loading article:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatContent = (content: string) => {
    // Simple formatage pour séparer les paragraphes
    return content.split('\n').filter(paragraph => paragraph.trim() !== '');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Chargement de l'article...</Text>
      </View>
    );
  }

  if (!article) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Article introuvable</Text>
        <Text style={styles.errorSubtitle}>
          L'article demandé n'existe pas ou a été supprimé.
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>{article.title}</Text>
        <View style={styles.metadata}>
          <Text style={styles.author}>Par {article.author}</Text>
          <Text style={styles.date}>{formatDate(article.created_at)}</Text>
          {article.updated_at !== article.created_at && (
            <Text style={styles.updatedDate}>
              Modifié le {formatDate(article.updated_at)}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.contentContainer}>
        {formatContent(article.content).map((paragraph, index) => (
          <Text key={index} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
      </View>

      <View style={styles.footer}>
        <View style={styles.articleInfo}>
          <Text style={styles.articleId}>Article #{article.id}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 36,
    marginBottom: 16,
  },
  metadata: {
    gap: 4,
  },
  author: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '600',
  },
  date: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  updatedDate: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  contentContainer: {
    padding: 24,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 16,
    textAlign: 'justify',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginTop: 24,
  },
  articleInfo: {
    alignItems: 'center',
  },
  articleId: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});