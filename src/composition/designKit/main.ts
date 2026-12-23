import '../../ui/design-system/index.css';
import './designKit.css';
import { browserFontPage } from '../../ui/design-system/fonts/DesignFont';
import { keepTypeset } from '../../ui/design-system/typeset';
import { whenStyled } from '../../ui/design-system/whenStyled';
import { designKitSections } from './designKitSections';
import { themeSwitch } from './themeSwitch';

/** The page shows the design system without the application: it loads no configuration and starts no flow. */
const page = document.querySelector<HTMLElement>('#design-kit');
if (page === null) throw new Error('The design kit page has no root element.');
await whenStyled();
browserFontPage.use();
page.before(themeSwitch());
page.append(...designKitSections());
keepTypeset(page);
