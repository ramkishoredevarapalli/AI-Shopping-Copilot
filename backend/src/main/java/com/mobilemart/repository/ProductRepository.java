package com.mobilemart.repository;
import com.mobilemart.model.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public class ProductRepository {
  private final JdbcTemplate jdbc;
  public ProductRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }
  public List<MobilePhone> findAll() { return jdbc.query("SELECT * FROM products ORDER BY brand, model_name", (r,n) -> new MobilePhone(r.getLong("id"),r.getString("brand"),r.getString("model_name"),r.getString("description"),r.getString("processor"),r.getString("gpu"),r.getString("display_type"),r.getBigDecimal("display_size"),r.getObject("refresh_rate",Integer.class),r.getString("rear_camera"),r.getString("front_camera"),r.getObject("battery_mah",Integer.class),r.getObject("charging_watts",Integer.class),r.getString("operating_system"),r.getString("software_support"),r.getString("image_url"),r.getString("spec_source_url"),r.getDate("last_verified_date").toLocalDate(),r.getObject("gaming_benchmark",Double.class),r.getObject("camera_benchmark",Double.class),r.getObject("battery_benchmark",Double.class))); }
  public List<ProductVariant> variantsFor(long productId) { return jdbc.query("SELECT * FROM product_variants WHERE product_id=? AND current_price>0 ORDER BY current_price", (r,n) -> new ProductVariant(r.getLong("id"),r.getLong("product_id"),r.getObject("ram_gb",Integer.class),r.getObject("storage_gb",Integer.class),r.getBigDecimal("current_price"),r.getBigDecimal("original_price"),r.getString("currency"),r.getString("availability"),r.getString("price_source_url"),r.getTimestamp("price_verified_at").toInstant()), productId); }
  public Set<String> brands() { return new LinkedHashSet<>(jdbc.queryForList("SELECT DISTINCT brand FROM products ORDER BY brand", String.class)); }
}
