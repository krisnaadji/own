import React from 'react';
import { createRoot } from 'react-dom/client';
import { TooltipProvider } from '@devin/ds-kit';
import '@devin/ds-kit/styles.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<React.StrictMode><TooltipProvider><App /></TooltipProvider></React.StrictMode>);
