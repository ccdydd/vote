FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY backend-springboot/pom.xml ./pom.xml
COPY backend-springboot/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd -r -u 10001 vote && mkdir -p /data/uploads && chown -R vote:vote /data /app
COPY --from=build /workspace/target/vote-server-1.0.0.jar /app/app.jar
USER vote
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
