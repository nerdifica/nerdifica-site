import type { NicheConfig } from '~/types/niche'

export default {
  id: 'tech',
  icon: 'i-heroicons-identification',
  slug: {
    'pt-br': 'tech',
    es: 'tech',
    en: 'tech',
  },
  previousSlugs: ['gerador-de-dados', 'generador-de-datos', 'data-generator'],
  name: {
    'pt-br': 'Tech',
    es: 'Tech',
    en: 'Tech',
  },
  description: {
    'pt-br': 'Ferramentas e artigos para quem desenvolve e testa software, como o gerador de dados fictícios.',
    es: 'Herramientas y artículos para quienes desarrollan y prueban software, como el generador de datos ficticios.',
    en: 'Tools and articles for people who build and test software, such as the fake data generator.',
  },
} satisfies NicheConfig