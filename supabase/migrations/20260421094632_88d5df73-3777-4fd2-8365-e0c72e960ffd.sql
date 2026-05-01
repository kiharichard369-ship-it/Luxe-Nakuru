ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS mpesa_checkout_request_id text;
CREATE INDEX IF NOT EXISTS orders_mpesa_checkout_request_id_idx ON public.orders(mpesa_checkout_request_id);