// Top navigation: 5 sections (+ the red Subscribe button)
export const nav = [
  { label: 'News', href: '/news/', match: ['/news'] },
  { label: 'Stories', href: '/stories/', match: ['/stories', '/articles', '/photography'] },
  { label: 'Media', href: '/media/', match: ['/media', '/videos', '/shorts'] },
  { label: 'About', href: '/about/', match: ['/about'] },
  { label: 'Contact', href: '/contact/', match: ['/contact'] },
];
export const socialLabels: Record<string, string> = {
  instagram: 'Instagram', youtube: 'YouTube', tiktok: 'TikTok', x: 'X / Twitter', facebook: 'Facebook', spotify: 'Spotify',
};
