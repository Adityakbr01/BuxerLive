import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme';
import { spacing, fontSize, radius } from '@/constants/tokens';

interface CarouselSlideProps {
  image: string;
  title: string;
  category: string;
}

export default function CarouselSlide({ image, title, category }: CarouselSlideProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { borderColor: theme.border }]}>
      {/* Article Image */}
      <Image source={{ uri: image }} style={styles.image} />



      {/* Smooth Dark Gradient Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.9)']}
        locations={[0, 0.4, 1.0]}
        style={styles.gradientOverlay}
      >
        <View style={styles.content}>
          {/* Category Tag */}
          <View style={[styles.categoryBadge, { backgroundColor: theme.primary }]}>
            <Text style={styles.categoryText}>{category}</Text>
          </View>
          
          {/* News Title */}
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '75%', // covers enough space for large text gradients
    justifyContent: 'flex-end',
    padding: spacing[4],
  },
  content: {
    gap: spacing[2],
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: fontSize.bodyLg,
    fontWeight: '800',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
