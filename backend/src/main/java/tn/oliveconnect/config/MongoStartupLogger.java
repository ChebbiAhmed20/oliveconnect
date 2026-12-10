package tn.oliveconnect.config;

import com.mongodb.ConnectionString;
import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class MongoStartupLogger implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(MongoStartupLogger.class);

    private final MongoTemplate mongoTemplate;
    private final String mongoUri;

    public MongoStartupLogger(MongoTemplate mongoTemplate,
                              @Value("${spring.data.mongodb.uri}") String mongoUri) {
        this.mongoTemplate = mongoTemplate;
        this.mongoUri = mongoUri;
    }

    @Override
    public void run(ApplicationArguments args) {
        ConnectionString cs = new ConnectionString(mongoUri);
        List<String> hosts = cs.getHosts();
        String dbName = mongoTemplate.getDb().getName();
        log.info("Connecting to MongoDB hosts={} database={}", hosts, dbName);
        try {
            Document ping = mongoTemplate.getDb().runCommand(new Document("ping", 1));
            log.info("MongoDB ping succeeded hosts={} database={} ok={}", hosts, dbName, ping.get("ok"));
        } catch (Exception ex) {
            log.error("MongoDB connection failed hosts={} database={}: {}", hosts, dbName, ex.getMessage(), ex);
            throw new IllegalStateException("Cannot connect to MongoDB at hosts=" + hosts + " database=" + dbName, ex);
        }
    }
}
