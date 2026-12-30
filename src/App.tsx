import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { RouterProvider, useRouter } from './lib/router';
import { AdminPage } from './pages/AdminPage';
import { BlogArticlePage, BlogIndexPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { DownloadPage } from './pages/DownloadPage';
import { HomePage } from './pages/HomePage';
import { DmcaPage, PrivacyPolicyPage, TermsPage } from './pages/LegalPages';

function AppRoutes() {
  const { path } = useRouter();

  const renderPage = () => {
    if (path === '/') return <HomePage />;
    if (path === '/download') return <DownloadPage />;
    if (path === '/blog') return <BlogIndexPage />;
    if (path.startsWith('/blog/')) {
      const slug = path.slice('/blog/'.length);
      return <BlogArticlePage slug={slug} />;
    }
    if (path === '/privacy' || path === '/privacy-policy') return <PrivacyPolicyPage />;
    if (path === '/terms' || path === '/terms-of-service') return <TermsPage />;
    if (path === '/dmca') return <DmcaPage />;
    if (path === '/contact') return <ContactPage />;
    if (path === '/admin') return <AdminPage />;
    return <HomePage />;
  };

  return (
    <div className="blue-ambient-field flex min-h-screen flex-col text-[#F1F5FB]">
      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
