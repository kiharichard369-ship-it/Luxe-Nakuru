import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";

const formatKsh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const CartSidebar = () => {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal, itemCount } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[70] w-full sm:w-[420px] bg-background border-l border-border flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div>
                <h2 className="font-display text-xl font-bold gold-gradient-text tracking-wider">
                  Your Bag
                </h2>
                <p className="text-xs text-muted-foreground font-body mt-1 tracking-wider uppercase">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </p>
              </div>
              <button
                onClick={closeCart}
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-px gold-gradient" />

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                  <ShoppingBag className="w-16 h-16 text-muted-foreground/40" />
                  <div>
                    <p className="font-display text-lg text-foreground">Your bag is empty</p>
                    <p className="font-body text-sm text-muted-foreground mt-1">
                      Discover our curated collections
                    </p>
                  </div>
                  <Button
                    onClick={closeCart}
                    asChild
                    variant="outline"
                    className="border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Link to="/shop">Shop Now</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 pb-5 border-b border-border/50 last:border-0">
                      <div className="w-20 h-28 bg-secondary flex-shrink-0 overflow-hidden rounded-sm">
                        {item.product.images?.[0] ? (
                          <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full gold-shimmer" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col">
                        <Link
                          to={`/product/${item.product.id}`}
                          onClick={closeCart}
                          className="font-display text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-2"
                        >
                          {item.product.name}
                        </Link>
                        {item.size && (
                          <p className="font-body text-xs text-muted-foreground mt-1 tracking-wider uppercase">
                            Size: {item.size}
                          </p>
                        )}
                        <p className="font-elegant text-base text-primary mt-1">
                          {formatKsh(item.product.price)}
                        </p>
                        <div className="flex items-center justify-between mt-auto pt-2">
                          <div className="flex items-center border border-border rounded-sm">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                              aria-label="Decrease"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center font-body text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                              aria-label="Increase"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                            aria-label="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border p-6 bg-secondary/30">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-body text-xs uppercase tracking-[0.2em] text-muted-foreground">Subtotal</span>
                  <span className="font-display text-2xl font-bold gold-gradient-text">
                    {formatKsh(subtotal)}
                  </span>
                </div>
                <p className="font-body text-xs text-muted-foreground mb-4">
                  Delivery calculated at checkout
                </p>
                <Button
                  asChild
                  onClick={closeCart}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-body uppercase tracking-widest text-xs h-12"
                >
                  <Link to="/checkout">Proceed to Checkout</Link>
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartSidebar;
