import { invoke } from "@tauri-apps/api/core";
import { ThemeProvider } from 'next-themes';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { Toaster } from "@/components/ui/sonner"

import { Layout } from './components/layout';
import { Titlebar } from './features/titlebar';
import Empty from './pages/empty';
import Home from './pages/home';

function App() {
  async function bootstrap() {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await invoke("close_splashscreen");
  }

  useEffect(() => {
    bootstrap();
  }, []);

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
