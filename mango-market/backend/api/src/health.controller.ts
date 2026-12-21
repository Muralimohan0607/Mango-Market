import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("health")
@Controller("health")
export class HealthController {
  @Get()
  check() {
    return {
      status: "ok",
      service: "mango-market-api",
      environment: process.env.NODE_ENV ?? "development",
      timestamp: new Date().toISOString()
    };
  }
}
