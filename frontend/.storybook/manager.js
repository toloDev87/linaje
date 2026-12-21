import { addons } from 'storybook/manager-api'
import { linaje } from './theme.js'

addons.setConfig({
  theme: linaje({
    brandTitle: 'Linaje design system',
    brandImage: './brand/linaje-logo.svg',
    brandUrl: 'https://github.com/toloDev87/linaje',
    brandTarget: '_blank',
  }),
  sidebar: { showRoots: true },
})

const title = document.querySelector('title')
if (title) new MutationObserver(() => {
  if (document.title.endsWith('Storybook')) document.title = document.title.replace(/Storybook$/, 'Linaje')
}).observe(title, { childList: true })
