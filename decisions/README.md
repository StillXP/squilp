# Decision records

Squilp's architecture decision records, numbered and never deleted. A superseded record links to its replacement.

| # | Decision | Status |
| --- | --- | --- |
| 0001 | [Rebuild Lock In as Squilp, a planned v2](0001-rebuild-lock-in-as-squilp-a-planned-v2.md) | Accepted |
| 0002 | [Audit Lock In against a written rubric](0002-audit-lock-in-against-a-written-rubric.md) | Accepted |
| 0003 | [VolleyXP is the first product built on Squilp](0003-volleyxp-is-the-first-product-built-on-squilp.md) | Accepted |
| 0004 | [Volleyball-specific components live in a product layer](0004-volleyball-specific-components-live-in-a-product-layer.md) | Accepted |
| 0005 | [Web, iOS and Android ship at launch](0005-web-ios-and-android-ship-at-launch.md) | Accepted |
| 0006 | [Leagues can theme VolleyXP with their own colors](0006-leagues-can-theme-volleyxp-with-their-own-colors.md) | Superseded by 0007 |
| 0007 | [No league or team color theming in v1](0007-no-league-or-team-color-theming-in-v1.md) | Accepted |
| 0008 | [Build native components in React Native](0008-build-native-components-in-react-native.md) | Accepted |
| 0009 | [Squilp is usable by AI agents through an MCP server](0009-squilp-is-usable-by-ai-agents-through-an-mcp-server.md) | Accepted |
| 0010 | [The MCP server is read-only](0010-the-mcp-server-is-read-only.md) | Accepted |
| 0011 | [Contributions come in through a docs-site form that creates GitHub issues](0011-contributions-come-in-through-a-docs-site-form-that-creates.md) | Accepted |
| 0012 | [Build tokens with Style Dictionary from DTCG 2025.10 JSON](0012-build-tokens-with-style-dictionary-from-dtcg-202510-json.md) | Accepted, partly superseded by 0026 |
| 0013 | [CSS Modules for components; a Tailwind theme for apps](0013-css-modules-for-components-a-tailwind-theme-for-apps.md) | Accepted, Tailwind in VolleyXP superseded by 0161 |
| 0014 | [Breakpoints use Tailwind's values with three size classes](0014-breakpoints-use-tailwinds-values-with-three-size-classes.md) | Accepted |
| 0015 | [An Expo scorekeeper app is the first native product](0015-an-expo-scorekeeper-app-is-the-first-native-product.md) | Accepted |
| 0016 | [Apps use Expo](0016-apps-use-expo.md) | Accepted |
| 0017 | [Material Symbols as SVG on every platform](0017-material-symbols-as-svg-on-every-platform.md) | Accepted |
| 0018 | [React Native components stay out of web Storybook](0018-react-native-components-stay-out-of-web-storybook.md) | Accepted |
| 0019 | [Use Chromatic within a snapshot budget](0019-use-chromatic-within-a-snapshot-budget.md) | Accepted |
| 0020 | [Foundations](0020-foundations.md) | Accepted, partly superseded by 0038 |
| 0021 | [Tooling and project setup](0021-tooling-and-project-setup.md) | Accepted |
| 0022 | [Support matrix: two tiers with pinned minimums](0022-support-matrix.md) | Accepted, partly superseded by 0026 |
| 0023 | [Figma runs on a Professional plan](0023-figma-professional-plan.md) | Accepted, token sync superseded by 0046 |
| 0024 | [Accessibility and device checks without a Mac](0024-accessibility-and-device-checks-without-a-mac.md) | Accepted |
| 0025 | [Versioning before 1.0](0025-versioning-before-1-0.md) | Accepted |
| 0026 | [Phase 1 build and CI](0026-phase-1-build-and-ci.md) | Accepted |
| 0027 | [CSS variables use a squilp prefix](0027-css-variables-use-a-squilp-prefix.md) | Accepted |
| 0028 | [Package shells and finishing phase 1](0028-package-shells-and-finishing-phase-1.md) | Accepted |
| 0029 | [Figma library structure](0029-figma-library-structure.md) | Accepted |
| 0030 | [Tailwind theme and linting](0030-tailwind-theme-and-linting.md) | Accepted |
| 0031 | [Component API conventions](0031-component-api-conventions.md) | Accepted |
| 0032 | [Component metadata](0032-component-metadata.md) | Accepted |
| 0033 | [Lint exceptions need a reason](0033-lint-exceptions-need-a-reason.md) | Accepted |
| 0034 | [No layout props for now](0034-no-layout-props-for-now.md) | Accepted |
| 0035 | [Token naming checks](0035-token-naming-checks.md) | Accepted |
| 0036 | [Versions and release pull requests](0036-versions-and-release-pull-requests.md) | Accepted |
| 0037 | [Publish step and first version](0037-publish-step-and-first-version.md) | Accepted |
| 0038 | [Brand direction](0038-brand-direction.md) | Accepted |
| 0039 | [Platform values](0039-platform-values.md) | Accepted, partly superseded by 0040 |
| 0040 | [Color tokens](0040-color-tokens.md) | Accepted |
| 0041 | [Where primitives live](0041-where-primitives-live.md) | Accepted |
| 0042 | [Contrast checks](0042-contrast-checks.md) | Accepted |
| 0043 | [Type tokens](0043-type-tokens.md) | Accepted, web variables superseded by 0044 |
| 0044 | [Text styles are built from a type scale](0044-type-scale.md) | Accepted, who uses the scale superseded by 0045 |
| 0045 | [Apps can use the type scale](0045-apps-can-use-the-type-scale.md) | Accepted |
| 0046 | [Figma Console MCP syncs the variables](0046-figma-sync.md) | Accepted |
| 0047 | [Spacing, sizing, radius, elevation, motion and layering tokens](0047-foundation-tokens.md) | Accepted |
| 0048 | [Layout tokens and size classes](0048-layout-tokens.md) | Accepted |
| 0049 | [Dimensions, elevation and grids in Figma](0049-figma-dimensions.md) | Accepted |
| 0050 | [The library file gets the sync, and its pages use variables](0050-library-sync-and-pages.md) | Accepted |
| 0051 | [The drift check in CI reads a committed snapshot](0051-drift-snapshot.md) | Accepted |
| 0052 | [The icon map](0052-icon-map.md) | Accepted |
| 0053 | [The data formatting helpers](0053-data-formatting.md) | Accepted |
| 0054 | [The foundation docs pages](0054-foundation-pages.md) | Accepted |
| 0055 | [Staged releases and the first packages](0055-staged-releases.md) | Accepted |
| 0056 | [Foundations locked and Gate 2](0056-foundations-locked.md) | Accepted |
| 0057 | [The docs site skeleton](0057-docs-site-skeleton.md) | Accepted |
| 0058 | [The docs site on Vercel](0058-docs-on-vercel.md) | Accepted |
| 0059 | [Fonts and high contrast on the docs site](0059-docs-fonts-and-high-contrast.md) | Accepted |
| 0060 | [The web test harness](0060-web-test-harness.md) | Accepted |
| 0061 | [The native test harness](0061-native-test-harness.md) | Accepted |
| 0062 | [Type declarations for the React Native theme](0062-react-native-token-types.md) | Accepted |
| 0063 | [The MCP server skeleton](0063-mcp-server-skeleton.md) | Accepted |
| 0064 | [Chromatic runs only when what Storybook draws changes](0064-chromatic-triggers.md) | Accepted |
| 0065 | [The React build](0065-react-build.md) | Accepted |
| 0066 | [The raw-value check for CSS Modules](0066-css-modules-raw-value-check.md) | Accepted, text styles in components superseded by 0071 |
| 0067 | [Where components, stories and shared props live, and how they are tested](0067-component-layout-and-tests.md) | Accepted |
| 0068 | [The primitives' API](0068-primitives-api.md) | Accepted |
| 0069 | [Grid follows its own width](0069-grid-sizes-by-its-own-width.md) | Accepted |
| 0070 | [How React Native components get the color mode](0070-native-color-modes.md) | Accepted |
| 0071 | [Components import the text styles module](0071-text-styles-imported-once.md) | Accepted |
| 0072 | [Figma components are generated from code](0072-figma-components-from-code.md) | Accepted |
| 0073 | [Component pages use Lock In's page format](0073-component-pages-in-lock-in-format.md) | Accepted |
| 0074 | [Code Connect templates are generated from the metadata](0074-code-connect-from-metadata.md) | Accepted |
| 0075 | [Releases happen at roadmap gates](0075-release-at-gates.md) | Accepted |
| 0076 | [Button's API, state colors and loading spinner](0076-button-api.md) | Accepted |
| 0077 | [Button's Figma component](0077-button-in-figma.md) | Accepted |
| 0078 | [Icon button](0078-icon-button.md) | Accepted |
| 0079 | [Button group](0079-button-group.md) | Accepted |
| 0080 | [Link](0080-link.md) | Accepted |
| 0081 | [Card](0081-card.md) | Accepted |
| 0082 | [State and size class hooks](0082-state-and-size-class-hooks.md) | Accepted |
| 0083 | [Popover](0083-popover.md) | Accepted |
| 0084 | [VolleyXP's product layer and Bracket](0084-volleyxp-product-layer-and-bracket.md) | Accepted, details superseded by 0088, location by 0137 |
| 0085 | [The Figma property check and the design QA template](0085-figma-property-check.md) | Accepted |
| 0086 | [The contribution forms' functions](0086-contribution-functions.md) | Accepted |
| 0087 | [Popover in Figma](0087-popover-in-figma.md) | Accepted |
| 0088 | [Bracket matches VolleyXP's design, with MatchView for details](0088-bracket-matches-volleyxp.md) | Accepted, card width superseded by 0090, winner's weight by 0091 |
| 0089 | [Root scripts start the two Storybooks](0089-root-storybook-scripts.md) | Accepted |
| 0090 | [Bracket cards are VolleyXP's fixed width, and lines meet their middle](0090-bracket-cards-fixed-width.md) | Accepted |
| 0091 | [Strong text styles for bold words](0091-strong-text-styles.md) | Accepted |
| 0092 | [VolleyXP's Bracket page in Figma is built by hand from the library](0092-volleyxp-figma-page-by-hand.md) | Accepted, file superseded by 0137 |
| 0093 | [Text field](0093-text-field.md) | Accepted, hidden label bullet superseded by 0159 |
| 0094 | [Text area](0094-text-area.md) | Accepted |
| 0095 | [Select](0095-select.md) | Accepted |
| 0096 | [Combobox](0096-combobox.md) | Accepted |
| 0097 | [Checkbox](0097-checkbox.md) | Accepted |
| 0098 | [Radio group](0098-radio-group.md) | Accepted |
| 0099 | [Switch](0099-switch.md) | Accepted |
| 0100 | [Slider](0100-slider.md) | Accepted |
| 0101 | [Search field](0101-search-field.md) | Accepted |
| 0102 | [Spinner](0102-spinner.md) | Accepted |
| 0103 | [Progress bar](0103-progress-bar.md) | Accepted |
| 0104 | [Badge](0104-badge.md) | Accepted |
| 0105 | [Skeleton](0105-skeleton.md) | Accepted |
| 0106 | [Alert](0106-alert.md) | Accepted |
| 0107 | [Tooltip](0107-tooltip.md) | Accepted |
| 0108 | [Toast](0108-toast.md) | Accepted |
| 0109 | [Dialog](0109-dialog.md) | Accepted |
| 0110 | [Sheet](0110-sheet.md) | Accepted, bottom-only placement superseded by 0157 |
| 0111 | [Divider](0111-divider.md) | Accepted |
| 0112 | [Avatar](0112-avatar.md) | Accepted |
| 0113 | [Tag](0113-tag.md) | Accepted |
| 0114 | [Empty state](0114-empty-state.md) | Accepted |
| 0115 | [Accordion](0115-accordion.md) | Accepted |
| 0116 | [List](0116-list.md) | Accepted |
| 0117 | [Tabs](0117-tabs.md) | Accepted |
| 0118 | [Menu](0118-menu.md) | Accepted |
| 0119 | [Breadcrumbs](0119-breadcrumbs.md) | Accepted |
| 0120 | [Pagination](0120-pagination.md) | Accepted |
| 0121 | [Top app bar](0121-top-app-bar.md) | Accepted |
| 0122 | [Side navigation](0122-side-navigation.md) | Accepted |
| 0123 | [Bottom navigation](0123-bottom-navigation.md) | Accepted |
| 0124 | [Data table](0124-data-table.md) | Accepted |
| 0125 | [Team identity](0125-team-identity.md) | Accepted |
| 0126 | [Stat tile](0126-stat-tile.md) | Accepted |
| 0127 | [Standings table](0127-standings-table.md) | Accepted |
| 0128 | [Schedule list](0128-schedule-list.md) | Accepted |
| 0129 | [Filter bar](0129-filter-bar.md) | Accepted |
| 0130 | [The product layer's Figma pages](0130-product-layer-figma-pages.md) | Accepted, file superseded by 0137 |
| 0131 | [MCP server 0.2: resolve_token and check_usage](0131-mcp-server-0-2.md) | Accepted |
| 0132 | [The scorekeeper app](0132-scorekeeper-app.md) | Accepted, location superseded by 0137 |
| 0133 | [The agent eval set](0133-agent-eval-set.md) | Accepted |
| 0134 | [The VolleyXP migration guide](0134-volleyxp-migration-guide.md) | Accepted, Tailwind superseded by 0161 |
| 0135 | [Publish the React packages](0135-publish-the-react-packages.md) | Accepted |
| 0136 | [VolleyXP's screens are designed in Figma, then built in VolleyXP's repo](0136-volleyxp-screens-figma-first.md) | Accepted |
| 0137 | [VolleyXP's product layer and the scorekeeper move to VolleyXP's repo](0137-volleyxp-code-moves-to-its-own-repo.md) | Accepted |
| 0138 | [Run the eval set through Claude Code on a Claude plan](0138-evals-through-claude-code.md) | Accepted |
| 0139 | [The metadata lists the fields of the types props name](0139-prop-type-shapes.md) | Accepted |
| 0140 | [Figma-only properties are listed, with a reason](0140-figma-only-properties.md) | Accepted |
| 0141 | [The eval workflow runs only by hand](0141-evals-by-hand.md) | Accepted |
| 0142 | [Date picker is a typed field with a calendar beside it](0142-date-picker.md) | Accepted |
| 0143 | [Breadcrumbs open a menu of the pages at the current level](0143-breadcrumbs-siblings.md) | Accepted |
| 0144 | [Side navigation has a header and up to three levels](0144-side-navigation-header-and-levels.md) | Accepted |
| 0145 | [`pnpm storybook` builds the packages it reads first](0145-storybook-builds-its-packages.md) | Accepted |
| 0146 | [Pool sheet joins the product layer](0146-pool-sheet.md) | Accepted |
| 0147 | [Tag can be a link or a button](0147-tag-links.md) | Accepted |
| 0148 | [Pool sheet and Standings table show where each team goes](0148-destination-tags.md) | Accepted |
| 0149 | [Text area gives its field through ref](0149-text-area-ref.md) | Accepted |
| 0150 | [Tournament admins write the description in Markdown, with a toolbar](0150-tournament-description.md) | Accepted, toolbar buttons superseded by 0152 |
| 0151 | [VolleyXP develops against a local Squilp, and Squilp releases in batches](0151-local-squilp.md) | Accepted |
| 0152 | [The formatting toolbar uses icon buttons, and Squilp gains five formatting icons](0152-formatting-icons.md) | Accepted, shortcuts bullet superseded by 0153 |
| 0153 | [The formatting shortcuts move from the help text to the tooltips](0153-formatting-shortcuts-in-tooltips.md) | Accepted |
| 0154 | [Data table pins its row-header column and drops empty lines from phone cards](0154-data-table-pinned-column.md) | Accepted |
| 0155 | [Tournament Home changes with the tournament's state, and prizes belong to events](0155-tournament-home.md) | Accepted |
| 0156 | [A tournament's matches page is ordered by time, with a titled Match card for every match](0156-tournament-matches-page.md) | Accepted |
| 0157 | [Sheet can open from the side, for a tournament's places on phones](0157-sheet-from-the-side.md) | Accepted |
| 0158 | [Site header joins VolleyXP's product layer](0158-site-header.md) | Accepted, account bullet superseded by 0168 |
| 0159 | [Text field and Checkbox can hide their label in a table](0159-hidden-labels-in-tables.md) | Accepted |
| 0160 | [Button and Icon button have an outlined destructive variant](0160-danger-secondary-button.md) | Accepted |
| 0161 | [VolleyXP lays out its pages with CSS Modules and Squilp's tokens](0161-volleyxp-css-modules.md) | Accepted |
| 0162 | [An event's format is a set of stages, linked on a canvas](0162-event-format-canvas.md) | Accepted |
| 0163 | [Organizers edit a tournament in sections, and courts belong to the venue](0163-tournament-editor-sections.md) | Accepted |
| 0164 | [Each stage is run from its own page, and the organizer confirms who moves on](0164-running-stages.md) | Accepted |
| 0165 | [Publishing an event is separate from opening its registration](0165-publish-before-registration.md) | Accepted |
| 0166 | [VolleyXP names team sizes, places and brackets the way players do](0166-volleyball-wording.md) | Accepted |
| 0167 | [An event has an overview and a page for each stage, and a tournament has a Teams page](0167-event-and-teams-pages.md) | Accepted |
| 0168 | [The dashboard has an Organizing view and a Playing view](0168-dashboard-views.md) | Accepted |
| 0169 | [A tournament has one image, stored in Supabase, and the home page shows tournaments as cards with it](0169-tournament-images.md) | Accepted |
| 0170 | [Visitors can start a tournament, register or join a team before they have an account](0170-account-last.md) | Accepted |
| 0171 | [Lock In is retired, and VolleyXP loads Inter itself](0171-lock-in-retired.md) | Accepted |
| 0172 | [Page content starts beside the sidebar, with widths for forms and the sidebar](0172-page-widths.md) | Accepted |
