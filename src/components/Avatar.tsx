import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '@/utils/theme';

type AvatarProps = {
  photoUri: string | null;
  name: string;
  size?: number;
};

export function Avatar({ photoUri, name, size = 96 }: AvatarProps) {
  const [imageError, setImageError] = useState(false);
  const initial = name.trim().charAt(0).toUpperCase();

  const circleStyle = {
    width: size,
    height: size,
    borderRadius: radius.pill,
  };

  if (photoUri !== null && photoUri.length > 0 && !imageError) {
    return (
      <Image
        source={{ uri: photoUri }}
        style={[styles.image, circleStyle]}
        resizeMode="cover"
        onError={() => setImageError(true)}
        accessibilityLabel={`Profile photo of ${name}`}
      />
    );
  }

  return (
    <View style={[styles.placeholder, circleStyle]}>
      {initial.length > 0 ? (
        <Text style={[styles.initial, { fontSize: size / 2.4 }]}>
          {initial}
        </Text>
      ) : (
        <Ionicons name="person" size={size / 2} color={colors.textOnNavy} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: 3,
    borderColor: colors.primary,
    backgroundColor: colors.navySoft,
  },
  placeholder: {
    backgroundColor: colors.navySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
    overflow: 'hidden',
  },
  initial: {
    color: colors.textOnNavy,
    fontWeight: '800',
    fontSize: typography.title,
  },
});