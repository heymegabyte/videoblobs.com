import { Injectable, LoggerService } from '@nestjs/common';
// import * as functions from 'firebase-functions';

@Injectable()
export class AppLogger implements LoggerService {
    private logger;
    // private isFirebase: boolean = false;
    // private isFirebaseProduction: boolean = false;

    constructor() {
        this.logger = !!process.env.GCLOUD_PROJECT ? console : console;
        // this.isFirebase = functions.config() && functions.config().environment && functions.config().environment.production;
        // this.isFirebaseProduction = functions.config() && functions.config().environment && functions.config().environment.production === 'true';
    }

    public debug(message: string, args?: any) {
        if (args && args.length) {
            this.logger.debug(message, ...args);
        } else {
            this.logger.debug(message);
        }
    }

    public error(message: string, ...args) {
        if (args && args.length) {
            this.logger.error(message, ...args);
        } else {
            this.logger.error(message);
        }
    }

    public log(message: string, ...args) {
        if (args && args.length) {
            if (
                (args[0] === 'RouterExplorer' && args[1] === true)
                || (args[0] === 'RoutesResolver' && args[1] === true)
            ) {
                return;
            } else {
                this.logger.log(message, ...args);
            }
        } else {
            this.logger.log(message);
        }
    }

    public warn(message: string, ...args) {
        if (args && args.length) {
            this.logger.warn(message, ...args);
        } else {
            this.logger.warn(message);
        }
    }

    public verbose(message: string, ...args) {
        if (args && args.length) {
            this.logger.verbose(message, ...args);
        } else {
            this.logger.verbose(message);
        }
    }

}
