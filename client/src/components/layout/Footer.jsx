const Footer = () => {
  return (
    <footer className="bg-dark-900 text-dark-300 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-xl font-serif font-bold mb-4">Inksphere</h3>
            <p className="text-dark-400">
              A platform where ideas flow freely. Read, write, and connect with a community of thinkers.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="/articles" className="hover:text-white transition-colors">Articles</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">About</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-dark-700 mt-8 pt-8 text-center text-dark-500">
          <p>&copy; {new Date().getFullYear()} Inksphere. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
