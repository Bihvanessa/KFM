// Dynamically detect and import all im1, im2, im3, im4, im5, im6, im7... images in src/assets
const imageModules = import.meta.glob('/src/assets/im*.{jpeg,jpg,png,webp}', { eager: true });

export const getHeroImages = () => {
  const images = Object.values(imageModules).map(mod => mod.default || mod);
  if (images.length > 0) return images;

  // Fallback fallback array if glob returns empty
  return [
    '/assets/im1.jpeg',
    '/assets/im2.jpeg',
    '/assets/im3.jpeg',
    '/assets/im4.jpeg',
    '/assets/im5.jpeg',
    '/assets/im6.jpeg',
    '/assets/im7.jpeg'
  ];
};
