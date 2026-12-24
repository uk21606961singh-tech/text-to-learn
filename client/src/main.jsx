import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Auth0Provider } from '@auth0/auth0-react';
import App from './App.jsx';
import { authOn } from './utils/api.js';
import './index.css';

const env = import.meta.env;
const app = <BrowserRouter><App /></BrowserRouter>;
ReactDOM.createRoot(document.getElementById('root')).render(authOn
  ? <Auth0Provider domain={env.VITE_AUTH0_DOMAIN} clientId={env.VITE_AUTH0_CLIENT_ID} cacheLocation="localstorage" useRefreshTokens
      authorizationParams={{ redirect_uri: window.location.origin, audience: env.VITE_AUTH0_AUDIENCE }}>{app}</Auth0Provider>
  : app);
