import React from 'react';
import { Image, View } from 'react-native';

const badgeImages = {
  body: {
    bronze:    require('../assets/badges/physicality/bronze_physicality.png'),
    silver:    require('../assets/badges/physicality/silver_physicality.png'),
    gold:      require('../assets/badges/physicality/gold_physicality.png'),
    platinum:  require('../assets/badges/physicality/physicality_platinum.png'),
    diamond:   require('../assets/badges/physicality/physicality_diamond.png'),
    legendary: require('../assets/badges/physicality/legendary_physicality.png'),
  },
  mind: {
    bronze:    require('../assets/badges/mentality/mentality_bronze.png'),
    silver:    require('../assets/badges/mentality/mentality_silver.png'),
    gold:      require('../assets/badges/mentality/mentality_gold.png'),
    platinum:  require('../assets/badges/mentality/mentality_platinum.png'),
    diamond:   require('../assets/badges/mentality/mentality_diamond.png'),
    legendary: require('../assets/badges/mentality/mentality_legendary.png'),
  },
  productivity: {
    bronze:    require('../assets/badges/productivity/productivity_bronze.png'),
    silver:    require('../assets/badges/productivity/productivity_silver.png'),
    gold:      require('../assets/badges/productivity/productivity_gold.png'),
    platinum:  require('../assets/badges/productivity/productivity_platinum.png'),
    diamond:   require('../assets/badges/productivity/productivity_diamond.png'),
    legendary: require('../assets/badges/productivity/productivity_legendary.png'),
  },
  social: {
    bronze:    require('../assets/badges/social/social_bronze.png'),
    silver:    require('../assets/badges/social/social_silver.png'),
    gold:      require('../assets/badges/social/social_gold.png'),
    platinum:  require('../assets/badges/social/social_platinum.png'),
    diamond:   require('../assets/badges/social/social_diamond.png'),
    legendary: require('../assets/badges/social/social_legendary.png'),
  },
  appearance: {
    bronze:    require('../assets/badges/aesthetics/aesthetics_bronze.png'),
    silver:    require('../assets/badges/aesthetics/aesthetics_silver.png'),
    gold:      require('../assets/badges/aesthetics/aesthetics_gold.png'),
    platinum:  require('../assets/badges/aesthetics/aesthetics_platinum.png'),
    diamond:   require('../assets/badges/aesthetics/aesthetics_diamond.png'),
    legendary: require('../assets/badges/aesthetics/aesthetics_legendary.png'),
  },
  hobbies: {
    bronze:    require('../assets/badges/hobbies/hobbies_bronze.png'),
    silver:    require('../assets/badges/hobbies/hobbies_silver.png'),
    gold:      require('../assets/badges/hobbies/hobbies_gold.png'),
    platinum:  require('../assets/badges/hobbies/hobbies_platinum.png'),
    diamond:   require('../assets/badges/hobbies/hobbies_diamond.png'),
    legendary: require('../assets/badges/hobbies/hobbies_legendary.png'),
  },
  general: {
  bronze:    require('../assets/badges/general/bronze.png'),
  silver:    require('../assets/badges/general/silver.png'),
  gold:      require('../assets/badges/general/gold.png'),
  platinum:  require('../assets/badges/general/platinum.png'),
  diamond:   require('../assets/badges/general/diamond.png'),
  legendary: require('../assets/badges/general/legendary.png'),
},
};

const BadgeIcon = React.memo(function BadgeIcon({ category, tier, size = 100, locked = false }) {
  const image = badgeImages[category]?.[tier];

  if (!image) return null;

  return (
    <View style={{ width: size, height: size, opacity: locked ? 0.35 : 1 }}>
      <Image
        source={image}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
});

export default BadgeIcon;