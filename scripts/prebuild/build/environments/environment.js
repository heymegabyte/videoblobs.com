"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const environment_shared_1 = require("./environment.shared");
exports.environment = Object.assign({}, environment_shared_1.environment, { enableTracing: false, features: {
        serviceWorker: false
    }, logger: {
        debug: true,
        initialized: false,
        method: false
    }, origin: 'http://localhost:8100', production: false, updateCheckInterval: 30 * 1000 });
exports.default = exports.environment;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW52aXJvbm1lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi9zcmMvZW52aXJvbm1lbnRzL2Vudmlyb25tZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsNkRBQXdFO0FBRTNELFFBQUEsV0FBVyxxQkFDbkIsZ0NBQWlCLElBQ3BCLGFBQWEsRUFBRSxLQUFLLEVBQ3BCLFFBQVEsRUFBRTtRQUNSLGFBQWEsRUFBRSxLQUFLO0tBQ3JCLEVBQ0QsTUFBTSxFQUFFO1FBQ04sS0FBSyxFQUFFLElBQUk7UUFDWCxXQUFXLEVBQUUsS0FBSztRQUNsQixNQUFNLEVBQUUsS0FBSztLQUNkLEVBQ0QsTUFBTSxFQUFFLHVCQUF1QixFQUMvQixVQUFVLEVBQUUsS0FBSyxFQUNqQixtQkFBbUIsRUFBRSxFQUFFLEdBQUcsSUFBSSxJQUM5QjtBQUVGLGtCQUFlLG1CQUFXLENBQUMifQ==