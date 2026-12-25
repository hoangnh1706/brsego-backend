"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = handler;
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
let cachedServer = null;
async function createNestApp() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
    }));
    return app;
}
async function getServerlessHandler() {
    if (!cachedServer) {
        const app = await createNestApp();
        await app.init();
        cachedServer = app.getHttpAdapter().getInstance();
    }
    return cachedServer;
}
async function handler(req, res) {
    const server = await getServerlessHandler();
    return server(req, res);
}
if (!process.env.VERCEL) {
    void (async () => {
        const app = await createNestApp();
        const port = process.env.PORT || 3001;
        await app.listen(port);
        console.log(`Backend is running on: http://localhost:${port}`);
    })();
}
//# sourceMappingURL=main.js.map