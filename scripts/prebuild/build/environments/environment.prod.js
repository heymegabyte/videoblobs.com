"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const environment_shared_1 = require("./environment.shared");
exports.environment = Object.assign({}, environment_shared_1.environment, { enableTracing: false, features: {
        serviceWorker: true
    }, logger: {
        debug: true,
        initialized: false,
        method: false
    }, origin: 'https://videoblobs.com', production: true, updateCheckInterval: 60 * 1000 });
exports.default = exports.environment;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW52aXJvbm1lbnQucHJvZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9lbnZpcm9ubWVudHMvZW52aXJvbm1lbnQucHJvZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLDZEQUF3RTtBQUUzRCxRQUFBLFdBQVcscUJBQ25CLGdDQUFpQixJQUNwQixhQUFhLEVBQUUsS0FBSyxFQUNwQixRQUFRLEVBQUU7UUFDUixhQUFhLEVBQUUsSUFBSTtLQUNwQixFQUNELE1BQU0sRUFBRTtRQUNOLEtBQUssRUFBRSxJQUFJO1FBQ1gsV0FBVyxFQUFFLEtBQUs7UUFDbEIsTUFBTSxFQUFFLEtBQUs7S0FDZCxFQUNELE1BQU0sRUFBRSx3QkFBd0IsRUFDaEMsVUFBVSxFQUFFLElBQUksRUFDaEIsbUJBQW1CLEVBQUUsRUFBRSxHQUFHLElBQUksSUFDOUI7QUFFRixrQkFBZSxtQkFBVyxDQUFDIn0=