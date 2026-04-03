import { FileType } from '../constants/enums.constant';

export interface FileData {
    name: string;
    type: FileType;
    path: string;
}
