# STAGE 1: Build the application
FROM maven:3.9.5-eclipse-temurin-17 AS build
WORKDIR /app

# Copy the pom.xml and source code
COPY pom.xml .
COPY src ./src

# Build the JAR file (skipping tests to avoid DB connection errors during build)
RUN mvn clean package -DskipTests

# STAGE 2: Run the application
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Copy the JAR from the build stage
COPY --from=build /app/target/*.jar app.jar

# Expose the port (Railway uses a dynamic port, but we expose 8080 as default)
EXPOSE 8080

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]