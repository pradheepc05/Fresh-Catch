-- Fresh Catch Seed Data

-- Initial Categories
INSERT INTO categories (id, name, description, image, item_count) VALUES
('CAT-FISH', 'Fresh Fish', 'Daily caught ocean & river premium fresh fish', 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?auto=format&fit=crop&q=80&w=600', 12),
('CAT-PRAWN', 'Prawns & Shrimps', 'Wild caught jumbo king prawns & vannamei shrimps', 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=600', 8),
('CAT-CRAB', 'Crabs & Lobsters', 'Live mud crabs and deep sea rock lobsters', 'https://images.unsplash.com/photo-1559742811-8228636d253b?auto=format&fit=crop&q=80&w=600', 6),
('CAT-SQUID', 'Squids & Octopus', 'Cleaned reef squid, cuttlefish rings & tentacles', 'https://images.unsplash.com/photo-1545638190-29740666ba00?auto=format&fit=crop&q=80&w=600', 5),
('CAT-SPECIAL', 'Dry Seafood', 'Salted premium dry fish, prawns & traditional items', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=600', 4)
ON CONFLICT (id) DO NOTHING;

-- Initial Products
INSERT INTO products (id, name, category_id, price, original_price, weight, unit, description, image, freshness_grade, origin, stock, in_stock, is_best_seller, rating, review_count) VALUES
('PROD-001', 'Seer Fish Steak (Vanjaram)', 'CAT-FISH', 1250.00, 1400.00, '500g', 'kg', 'King of fish, premium Seer Fish neat steak cut with bone-in. Perfect for rich fish fry and curry.', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=600', 'A+', 'Parangipettai Harbour', 45, TRUE, TRUE, 4.9, 128),
('PROD-002', 'Tiger Prawns (Cleaned & Deveined)', 'CAT-PRAWN', 890.00, 990.00, '500g', 'kg', 'Jumbo size wild caught ocean tiger prawns. Fully peeled, deveined with tail-on.', 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&q=80&w=600', 'A+', 'Nagapattinam Coast', 30, TRUE, TRUE, 4.8, 94),
('PROD-003', 'Indian Salmon Fillet (Rawas)', 'CAT-FISH', 980.00, 1100.00, '500g', 'kg', 'Boneless skin-on pink salmon steaks, rich in Omega-3 fatty acids.', 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?auto=format&fit=crop&q=80&w=600', 'A+', 'Parangipettai Deep Sea', 20, TRUE, FALSE, 4.7, 62),
('PROD-004', 'Live Blue Mud Crab', 'CAT-CRAB', 750.00, 850.00, '1 kg', 'kg', 'Fresh live mud crabs sourced directly from Pichavaram mangrove backwaters.', 'https://images.unsplash.com/photo-1559742811-8228636d253b?auto=format&fit=crop&q=80&w=600', 'A+', 'Pichavaram Mangrove', 15, TRUE, TRUE, 4.9, 88),
('PROD-005', 'Reef Squid Rings', 'CAT-SQUID', 540.00, 620.00, '500g', 'kg', 'Tender white squid rings, thoroughly washed, descaled and flash frozen.', 'https://images.unsplash.com/photo-1545638190-29740666ba00?auto=format&fit=crop&q=80&w=600', 'A+', 'Cuddalore Port', 25, TRUE, FALSE, 4.6, 41)
ON CONFLICT (id) DO NOTHING;

-- Initial Coupons
INSERT INTO coupons (id, code, discount_type, discount_value, min_order_value, max_discount, valid_till, is_active) VALUES
('COUPON-01', 'SEAFOOD100', 'flat', 100.00, 500.00, 100.00, NOW() + INTERVAL '30 days', TRUE),
('COUPON-02', 'FRESH20', 'percentage', 20.00, 800.00, 250.00, NOW() + INTERVAL '30 days', TRUE)
ON CONFLICT (id) DO NOTHING;
