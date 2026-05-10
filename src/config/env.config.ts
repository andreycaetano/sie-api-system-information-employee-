import {IsNumber, IsString, validateSync} from "class-validator";
import {plainToInstance} from "class-transformer";

export class EnvironmentVariables {
    @IsString()
    DB_HOST: string;

    @IsNumber()
    DB_PORT: number;

    @IsString()
    DB_USER: string;

    @IsString()
    DB_PASS: string;

    @IsString()
    DB_NAME: string

    @IsString()
    JWT_SECRET: string;

    @IsString()
    JWT_REFRESH_SECRET: string

    @IsNumber()
    PORT: number;
}

export function validate(config: Record<string, unknown>) {
    const validated = plainToInstance(EnvironmentVariables, config, {
        enableImplicitConversion: true
    });

    const errors = validateSync(validated)

    if (errors.length > 0) {
        throw new Error(errors.toString());
    }

    return validated;
}