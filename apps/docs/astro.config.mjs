// The Squilp docs site (decision records 0054 and 0057).
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

const foundations = ['color', 'typography', 'layout', 'spacing', 'sizing', 'radius', 'elevation', 'motion', 'iconography', 'layering', 'data-formatting'];

export default defineConfig({
  // Vercel's own address until there is a domain (0058).
  site: 'https://squilp.vercel.app',
  integrations: [
    starlight({
      title: 'Squilp',
      description: 'A design system for web, iOS and Android.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/StillXP/squilp' }],
      editLink: { baseUrl: 'https://github.com/StillXP/squilp/edit/main/apps/docs/' },
      // Starlight's colors and fonts come from Squilp's tokens.
      customCss: ['@squilp/tokens/tokens.css', './src/styles/fonts.css', './src/styles/theme.css'],
      components: {
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      sidebar: [
        { label: 'Getting started', items: [{ autogenerate: { directory: 'getting-started' } }] },
        {
          label: 'Foundations',
          // The order in the plan. The page frontmatter cannot set it (0054).
          items: foundations.map((name) => `foundations/${name}`),
        },
        { label: 'Components', items: [{ autogenerate: { directory: 'components' } }] },
        // The order in the plan's documentation site section.
        {
          label: 'Patterns',
          items: ['forms', 'empty-and-error-states', 'live-and-network-states', 'navigation'].map((name) => `patterns/${name}`),
        },
        // Proposals and submissions become GitHub issues (0011, 0086).
        { label: 'Contribute', items: ['contribute/propose', 'contribute/submit'] },
        // VolleyXP's product layer, built on Squilp and versioned apart from it (0004, 0084).
        { label: 'VolleyXP', items: [{ autogenerate: { directory: 'volleyxp' } }] },
      ],
    }),
  ],
});
