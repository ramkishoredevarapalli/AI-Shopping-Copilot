USE ai_mobile_store;

-- RAM is not consistently published by manufacturers. Keep it NULL when unknown.
ALTER TABLE product_variants MODIFY ram_gb SMALLINT NULL;
