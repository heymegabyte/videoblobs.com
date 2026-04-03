import { Request } from 'express';
import * as firebase from 'firebase-admin';

export interface UserRequest extends Request {
    user: firebase.auth.DecodedIdToken;
}
