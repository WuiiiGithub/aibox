import { Platform } from 'react-native';
import { registerRootComponent } from 'expo';
import App from './App';

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.id = 'aibox-web-input-reset';
  style.textContent = [
    '* { -webkit-tap-highlight-color: transparent; }',
    'input, textarea { outline: none !important; outline-width: 0 !important; -webkit-tap-highlight-color: transparent; }',
    'input:focus, input:focus-visible, textarea:focus, textarea:focus-visible { outline: none !important; outline-width: 0 !important; outline-style: none !important; box-shadow: none !important; border: 0 !important; }',
  ].join('\n');
  document.head.appendChild(style);
}

registerRootComponent(App);
