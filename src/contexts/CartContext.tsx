import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";
import { toast } from "@/hooks/use-toast";

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  size: string | null;
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
    slug: string;
    stock: number;
  };
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  loading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, size?: string, quantity?: number) => Promise<void>;
  updateQuantity: (cartId: string, quantity: number) => Promise<void>;
  removeItem: (cartId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const SESSION_KEY = "luxe_cart_session";
const getSessionId = () => {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    const sessionId = getSessionId();
    let query = supabase
      .from("cart")
      .select("id, product_id, quantity, size, product:products(id, name, price, images, slug, stock)");
    
    if (user) {
      query = query.eq("user_id", user.id);
    } else {
      query = query.is("user_id", null).eq("session_id", sessionId);
    }

    const { data, error } = await query;
    if (!error && data) {
      setItems(data.filter((i: any) => i.product) as CartItem[]);
    }
    setLoading(false);
  }, [user]);

  // Migrate guest cart to user cart on login
  useEffect(() => {
    const migrate = async () => {
      if (!user) return;
      const sessionId = getSessionId();
      const { data: guestItems } = await supabase
        .from("cart")
        .select("*")
        .is("user_id", null)
        .eq("session_id", sessionId);
      
      if (guestItems && guestItems.length > 0) {
        await supabase
          .from("cart")
          .update({ user_id: user.id, session_id: null })
          .is("user_id", null)
          .eq("session_id", sessionId);
      }
      fetchCart();
    };
    migrate();
  }, [user, fetchCart]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = async (productId: string, size?: string, quantity = 1) => {
    const sessionId = getSessionId();
    const existing = items.find(i => i.product_id === productId && i.size === (size ?? null));

    if (existing) {
      await updateQuantity(existing.id, existing.quantity + quantity);
    } else {
      const insertData: any = { product_id: productId, quantity, size: size ?? null };
      if (user) insertData.user_id = user.id;
      else insertData.session_id = sessionId;

      const { error } = await supabase.from("cart").insert(insertData);
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
        return;
      }
      await fetchCart();
    }
    toast({ title: "Added to cart", description: "Item added to your bag" });
    setIsOpen(true);
  };

  const updateQuantity = async (cartId: string, quantity: number) => {
    if (quantity <= 0) return removeItem(cartId);
    const { error } = await supabase.from("cart").update({ quantity }).eq("id", cartId);
    if (!error) await fetchCart();
  };

  const removeItem = async (cartId: string) => {
    const { error } = await supabase.from("cart").delete().eq("id", cartId);
    if (!error) await fetchCart();
  };

  const clearCart = async () => {
    const sessionId = getSessionId();
    let query = supabase.from("cart").delete();
    if (user) query = query.eq("user_id", user.id);
    else query = query.is("user_id", null).eq("session_id", sessionId);
    await query;
    setItems([]);
  };

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, itemCount, subtotal, loading, isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem, updateQuantity, removeItem, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
