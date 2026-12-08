import "dotenv/config";

import { IncomingMessage, Server, ServerResponse } from "node:http";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { WinstonModule } from "nest-winston";
import qs from "qs";
import { AppModule } from "./app.module";
import { bootstrap } from "./bootstrap";
import { loggerConfig } from "./lib/logger";
import type { AppConfig } from "@/config/type";

const logger: Logger = new Logger("App");

async function run(): Promise<void> {
  const app = await createNestApp();
  try {
    bootstrap(app);
    const config = app.get(ConfigService<AppConfig, true>);
    const port = config.get("api.port", { infer: true });

    const { generateSwaggerForApp } = await import("./swagger/generate-swagger");
    await generateSwaggerForApp(app);

    await app.listen(port);
    logger.log(`New Cal Platform API started on port: ${port}`);
  } catch (error) {
    logger.error("Application crashed during startup", { error });
    throw error;
  }
}

run().catch((error: Error) => {
  logger.error("Failed to start New Cal Platform API", { error: error.stack });
  process.exit(1);
});

export async function createNestApp(): Promise<
  NestExpressApplication<Server<typeof IncomingMessage, typeof ServerResponse>>
> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: WinstonModule.createLogger(loggerConfig()),
    bodyParser: false,
  });

  app.set("query parser", (str: string) => qs.parse(str, { arrayLimit: 1000 }));

  return app;
}
