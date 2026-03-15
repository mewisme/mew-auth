// import './app.css';

import { ThemeProvider } from 'next-themes';
import { BrowserRouter, Route,Routes } from 'react-router-dom';

import { Toaster } from "@/components/ui/sonner"

import { Layout } from './components/layout';
import { Titlebar } from './features/titlebar';
import Empty from './pages/empty';
import Home from './pages/home';

function App() {

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <>
        <Titlebar />
        <BrowserRouter>
          <Layout>
            <Toaster position="bottom-right" richColors />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/empty" element={<Empty />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </>
    </ThemeProvider>
  );
}

export default App;
