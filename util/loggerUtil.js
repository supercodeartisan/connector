import winston from 'winston';
import environment from '../config/environment.js';

const {combine, timestamp, label, printf, prettyPrint} = winston.format;

class LoggerUtil {

    constructor() {
        let options = {
            file: {
                level: 'info',
                filename: environment.LOG_FILE_PATH + '/app.log',
                handleExceptions: true,
                json: true,
                maxsize: 5242880, // 5MB
                maxFiles: 10,
                colorize: false,
            },
            console: {
                level: 'debug',
                handleExceptions: true,
                json: false,
                colorize: true,
            },
        };

        let logFormat = printf((obj) => {
            let jsonStr = '';
            if (obj.printJSON === true) {
                jsonStr = `\n ` + JSON.stringify(obj, null, 2);
            }
            return `${obj.timestamp} [${obj.label}] ${obj.level}: ${obj.message} ${jsonStr} `;
        });

        this.loggerClient = new winston.createLogger({
            format: combine(
                label({label: environment.SERVICE_NAME}),
                timestamp(),
                logFormat
            ),
            transports: [
                new winston.transports.File(options.file),
                new winston.transports.Console(options.console)
            ],
            exitOnError: false, // do not exit on handled exceptions
        });
    }


    info(message, object) {
        return new Promise((resolve) => {
            if (object) {
                object['printJSON'] = true;
            }

            this.loggerClient.log('info', message, object);
            resolve();
        })

    };

    error(message, object) {
        return new Promise((resolve) => {
            if (object) {
                object['printJSON'] = true;
            }
            this.loggerClient.log('error', message, object);
            resolve();
        });

    };

    debug(message, object) {
        return new Promise((resolve) => {
            if (object) {
                object['printJSON'] = true;
            }
            this.loggerClient.log('debug', message, object);
            resolve();
        })

    };

    stringify(string) {
        if (environment.STRINGIFY_OBJECTS) {
            return JSON.stringify(obj);
        }
        return 'STRINGIFY_DISABLED';
    };
}

let logger = new LoggerUtil();
export default logger;
