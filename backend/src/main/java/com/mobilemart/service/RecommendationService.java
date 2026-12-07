package com.mobilemart.service;
import com.mobilemart.dto.*;
import com.mobilemart.model.*;
import com.mobilemart.repository.ProductRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.regex.*;
@Service
public class RecommendationService {
 private final ProductRepository repo;
 public RecommendationService(ProductRepository repo){this.repo=repo;}
 public RecommendationResponse recommend(RecommendationRequest request){ String q=request.prompt().toLowerCase(Locale.ROOT); BigDecimal budget=parseBudget(q); String brand=repo.brands().stream().filter(b->q.contains(b.toLowerCase(Locale.ROOT))).findFirst().orElse(null); int storage=parseStorage(q); boolean gaming=q.contains("gaming")||q.contains("game"); boolean camera=q.contains("camera")||q.contains("photo"); boolean battery=q.contains("battery"); List<ProductRecommendation> out=new ArrayList<>(); for(MobilePhone p:repo.findAll()){ if(brand!=null&&!p.brand().equalsIgnoreCase(brand)) continue; for(ProductVariant v:repo.variantsFor(p.id())){ if(budget!=null&&v.currentPrice().compareTo(budget)>0) continue; if(storage>0&&v.storageGb()<storage) continue; double score=score(p,v,q,gaming,camera,battery); out.add(new ProductRecommendation(p,v,Math.round(score*10)/10.0,explain(p,v,gaming,camera,battery),evidence(p,v),List.of("Meets the stated hard constraints"),List.of("Independent evidence may be incomplete"))); } } out.sort(Comparator.comparingDouble(ProductRecommendation::matchScore).reversed()); if(out.size()>3) out=new ArrayList<>(out.subList(0,3)); List<String>warnings=new ArrayList<>(); if(out.isEmpty()) warnings.add("No variant satisfies every hard constraint. Try relaxing one requirement."); return new RecommendationResponse("Budget and preference constraints were applied before ranking.",out,warnings); }
 private BigDecimal parseBudget(String q){ Matcher m=Pattern.compile("(?:under|below|less than|upto|up to)\\s*(?:₹|rs\\.?|inr\\s*)?([0-9]+(?:\\.[0-9]+)?)\\s*(k|thousand|lakh)?").matcher(q); if(!m.find())return null; double n=Double.parseDouble(m.group(1)); if(m.group(2)!=null&&(m.group(2).equals("k")||m.group(2).equals("thousand")))n*=1000; if("lakh".equals(m.group(2)))n*=100000; return BigDecimal.valueOf(n); }
 private int parseStorage(String q){ Matcher m=Pattern.compile("(128|256|512|1024)\\s*gb").matcher(q); return m.find()?Integer.parseInt(m.group(1)):0; }
 private double score(MobilePhone p,ProductVariant v,String q,boolean g,boolean c,boolean b){double s=50; if(g)s+=p.gamingBenchmark()!=null?p.gamingBenchmark()/2:10; if(c)s+=p.cameraBenchmark()!=null?p.cameraBenchmark()/2:10; if(b)s+=p.batteryBenchmark()!=null?p.batteryBenchmark()/2:10; s+=Math.min(12, v.storageGb()/64.0); if(p.lastVerifiedDate().isBefore(LocalDate.now().minusMonths(12)))s-=15; return Math.max(0,Math.min(99,s)); }
 private String explain(MobilePhone p,ProductVariant v,boolean g,boolean c,boolean b){return "Eligible at ₹"+v.currentPrice().toPlainString()+" for the requested variant; ranked using verified specifications and available independent evidence.";}
 private List<String> evidence(MobilePhone p,ProductVariant v){return List.of("Price source: "+v.priceSourceUrl(),"Specs source: "+p.specSourceUrl(),"Verified: "+p.lastVerifiedDate());}
}
