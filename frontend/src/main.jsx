import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { PublicClientApplication } from '@azure/msal-browser'
import { MsalProvider } from '@azure/msal-react'
import './index.css'
import './styles/premium.css'
import './i18n'

const msalConfig = {
    auth: {
        clientId: import.meta.env.VITE_MICROSOFT_CLIENT_ID || "YOUR_MICROSOFT_CLIENT_ID",
        authority: "https://login.microsoftonline.com/common",
        redirectUri: "/",
    }
};

const msalInstance = new PublicClientApplication(msalConfig);
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "706688933542-lb4e6gj309orcalp4j71bebstqt0nfi1.apps.googleusercontent.com";

msalInstance.initialize().catch(e => {
    console.error("MSAL initialization failed:", e);
});

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("Uncaught Error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '50px', background: '#333', color: '#fff', height: '100vh', fontFamily: 'sans-serif' }}>
          <h1 style={{ color: '#ff4d4f' }}>Something went wrong.</h1>
          <details style={{ whiteSpace: 'pre-wrap', background: '#222', padding: '20px', borderRadius: '8px' }}>
            <summary style={{ fontSize: '18px', cursor: 'pointer', outline: 'none' }}>Toggle Error Details</summary>
            {this.state.error && <p style={{ marginTop: '20px', color: '#ff7875' }}>{this.state.error.toString()}</p>}
            <br />
            <pre style={{ color: '#aaa', fontSize: '14px' }}>
              {this.state.errorInfo?.componentStack}
            </pre>
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ErrorBoundary>
            <AuthProvider>
                <GoogleOAuthProvider clientId={clientId}>
                    <MsalProvider instance={msalInstance}>
                        <SocketProvider>
                            <BrowserRouter>
                                <App />
                            </BrowserRouter>
                        </SocketProvider>
                    </MsalProvider>
                </GoogleOAuthProvider>
            </AuthProvider>
        </ErrorBoundary>
    </React.StrictMode>,
);
