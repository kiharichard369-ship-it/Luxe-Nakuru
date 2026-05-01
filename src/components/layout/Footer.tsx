import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-background border-t border-border">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <h3 className="font-display text-2xl gold-gradient-text tracking-wider mb-4">LUXE NAKURU</h3>
            <p className="font-elegant text-lg text-muted-foreground italic leading-relaxed">
              Dressed for the bold.
            </p>
            <div className="h-px gold-gradient w-16 mt-4" />
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-body text-xs uppercase tracking-[0.2em] text-primary mb-6">Navigate</h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Shop All", path: "/shop" },
                { label: "Collections", path: "/collections" },
                { label: "Request an Item", path: "/request" },
                { label: "My Account", path: "/login" },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="font-body text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-body text-xs uppercase tracking-[0.2em] text-primary mb-6">Connect</h4>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <p className="font-body">Nakuru, Kenya</p>
              <a href="https://wa.me/254700000000" className="flex items-center gap-2 hover:text-primary transition-colors">
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              <a href="https://instagram.com/luxenakuru" className="flex items-center gap-2 hover:text-primary transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                @luxenakuru
              </a>
            </div>
          </div>
        </div>

        <div className="h-px bg-border mt-12 mb-6" />
        <p className="text-center font-body text-xs text-muted-foreground tracking-wider">
          © {new Date().getFullYear()} LUXE NAKURU. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
