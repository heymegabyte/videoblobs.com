import { AppStatusCode, PostResponseActions } from '../../shared/constants/enums.constant';

export interface PushResponseDTO {
    action?: PostResponseActions;
    code: AppStatusCode;
    error?: any;
    errors?: any;
    failures: string[];
    successes: string[];
    token: string;
}
