import '../src/assets/fonts/fonts.css'
import '../src/index.css'
import '../src/styles/pz.css'
import './preview.css'
import { linaje } from './theme.js'

export default {
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    a11y: { test: 'error' },
    controls: { expanded: true },
    docs: { theme: linaje() },
    options: { storySort: { order: ['Introduction', 'Foundations', 'Components'] } },
  },
  tags: ['autodocs'],
}
