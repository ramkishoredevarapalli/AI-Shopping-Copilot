USE ai_mobile_store;

-- Apple additions (RAM is NULL where Apple does not list RAM in its official specifications).
INSERT INTO products (id,brand,model_name,description,processor,gpu,display_type,display_size,refresh_rate,rear_camera,front_camera,battery_mah,charging_watts,operating_system,software_support,image_url,spec_source_url,last_verified_date,gaming_benchmark,camera_benchmark,battery_benchmark) VALUES
(24,'Apple','iPhone 17','iPhone 17 with A19 chip, 6.3-inch OLED display and dual 48MP rear cameras.','Apple A19','5-core Apple GPU with Neural Accelerators','Super Retina XDR OLED',6.3,120,'48MP Fusion Main, 48MP Fusion Ultra Wide','18MP Center Stage',NULL,NULL,'iOS 26','Apple has not announced an exact support end date',NULL,'https://www.apple.com/in/iphone-17/specs/','2026-10-27',65,95,85),
(25,'Apple','iPhone 17 Pro Max','Pro Max flagship with A19 Pro chip, 6.9-inch OLED display and triple 48MP Pro camera system.','Apple A19 Pro','Apple GPU','Super Retina XDR OLED',6.9,120,'48MP Fusion Main, 48MP Fusion Ultra Wide, 48MP Fusion Telephoto','18MP Center Stage',5088,NULL,'iOS 26','Apple has not announced an exact support end date',NULL,'https://www.apple.com/in/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max-the-most-powerful-and-advanced-pro-models-ever/','2026-10-27',69,99,97),
(27,'Apple','iPhone 18 Pro Max','Pro Max flagship with A20 Pro chip, 6.9-inch OLED display and advanced triple-camera system.','Apple A20 Pro','7-core Apple GPU with Neural Accelerators','Super Retina XDR OLED',6.9,120,'48MP Fusion Main with variable aperture, 48MP Fusion Ultra Wide, 48MP Fusion Telephoto','18MP Center Stage',NULL,NULL,'iOS 27','Apple has not announced an exact support end date',NULL,'https://www.apple.com/in/iphone-18-pro/specs/','2026-10-27',100,99,100),
(28,'Apple','iPhone Duo','Foldable iPhone with a 7.6-inch inner display, 5.4-inch outer display and A20 Pro chip.','Apple A20 Pro','7-core Apple GPU with Neural Accelerators','Foldable Super Retina XDR OLED',7.6,120,'48MP Fusion Main, 48MP Fusion Ultra Wide','12MP Center Stage outer camera, under-display inner FaceTime camera',NULL,NULL,'iOS 27','Apple has not announced an exact support end date',NULL,'https://www.apple.com/in/iphone-duo/','2026-10-27',92,90,72);

INSERT INTO product_variants (id,product_id,ram_gb,storage_gb,current_price,original_price,currency,availability,price_source_url,price_verified_at) VALUES
(2401,24,NULL,256,99900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone/iphone-17','2026-10-27 00:00:00'),
(2402,24,NULL,512,124900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone/iphone-17','2026-10-27 00:00:00'),
(2501,25,12,256,149900,NULL,'INR','unknown','https://www.apple.com/in/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max-the-most-powerful-and-advanced-pro-models-ever/','2026-10-27 00:00:00'),
(2502,25,12,512,169900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00'),
(2503,25,12,1024,189900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00'),
(2504,25,12,2048,229900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00'),
(2701,27,NULL,256,179900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone/iphone-18-pro','2026-10-27 00:00:00'),
(2702,27,NULL,512,204900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone/iphone-18-pro','2026-10-27 00:00:00'),
(2703,27,NULL,1024,254900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone/iphone-18-pro','2026-10-27 00:00:00'),
(2704,27,NULL,2048,329900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone/iphone-18-pro','2026-10-27 00:00:00'),
(2801,28,12,256,299900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00'),
(2802,28,12,512,324900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00'),
(2803,28,12,1024,374900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00'),
(2804,28,12,2048,449900,NULL,'INR','unknown','https://www.apple.com/in/shop/buy-iphone','2026-10-27 00:00:00');
