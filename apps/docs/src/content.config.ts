import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // Starlight's own words. Its "Overview" link to the top of the page clashed
  // with the Overview section every foundation and component page starts with.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
