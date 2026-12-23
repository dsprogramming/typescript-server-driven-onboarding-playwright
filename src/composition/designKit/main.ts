import '../../ui/design-system/index.css';
import './designKit.css';
import { keepTypeset } from '../../ui/design-system/typeset';
import { designKitSections } from './designKitSections';

/** The page shows the design system without the application: it loads no configuration and starts no flow. */
const page = document.querySelector<HTMLElement>('#design-kit');
if (page === null) throw new Error('The design kit page has no root element.');
page.append(...designKitSections());
keepTypeset(page);
