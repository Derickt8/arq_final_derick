import {Injectable, Logger} from '@nestjs/common';
import {google, drive_v3} from 'googleapis';
import * as fs from 'fs';
import * as path from 'path';
import * as mime from 'mime-types';
import {Readable} from 'stream';
import {ConfigService} from '@nestjs/config';
import {IEnvironment} from '../common/interfaces/environment.interface';

@Injectable()
export class GoogleDriveService {
    private readonly logger = new Logger(GoogleDriveService.name);
    private readonly drive: drive_v3.Drive;
    private readonly setupGoogleDrive: IEnvironment['settings']['googleDrive'];

    constructor(private readonly configService: ConfigService) {
        this.setupGoogleDrive =
            this.configService.get<IEnvironment>('environments')!.settings.googleDrive;

        const auth = new google.auth.JWT({
            email: this.setupGoogleDrive.googleServiceClient,
            key: this.setupGoogleDrive.googleServicePrivate?.replace(/\\n/g, '\n'),
            scopes: ['https://www.googleapis.com/auth/drive'],
        });

        this.drive = google.drive({
            version: 'v3',
            auth,
        });
    }

    async uploadFileFromBuffer(
        file: any,
        pathDrive: string,
        nameInDrive?: string,
    ): Promise<any> {
        try {
            const now = new Date();

            const year = now.getFullYear().toString();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');

            const finalPath = [pathDrive, year, month, day]
                .filter(Boolean)
                .join('/');

            const folderNames = finalPath.split('/').filter(Boolean);
            const parentFolderId = await this.createFolderPath(folderNames);

            const createResponse = await this.drive.files.create({
                requestBody: {
                    name: nameInDrive || file.originalname,
                    parents: [parentFolderId],
                },
                media: {
                    mimeType: file.mimetype || 'application/octet-stream',
                    body: Readable.from(file.buffer),
                },
                fields: 'id, name',
                supportsAllDrives: true,
            });

            const fileId = createResponse.data.id;

            if (!fileId) {
                throw new Error('No se pudo obtener el ID del archivo subido');
            }

            await this.drive.permissions.create({
                fileId,
                supportsAllDrives: true,
                requestBody: {
                    role: 'reader',
                    type: 'anyone',
                    allowFileDiscovery: false,
                },
            });

            const fileResponse = await this.drive.files.get({
                fileId,
                fields: 'id, name, webViewLink, webContentLink',
                supportsAllDrives: true,
            });

            const imageUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w2000`;

            this.logger.log(
                `Archivo subido a Drive correctamente: ${JSON.stringify(fileResponse.data)}`,
            );

            return {
                id: fileResponse.data.id,
                name: fileResponse.data.name,
                webViewLink: fileResponse.data.webViewLink,
                webContentLink: fileResponse.data.webContentLink,
                imageUrl,
            };
        } catch (e) {
            this.logger.error('Error subiendo archivo desde buffer a Google Drive');
            throw e;
        }
    }

    private async createFolderPath(pathArray: string[]): Promise<string> {
        let parentId = this.setupGoogleDrive.googleDriveRoot;

        if (!parentId) {
            throw new Error('Google Drive root folder is not configured');
        }

        for (const folderName of pathArray) {
            const safeFolderName = folderName.replace(/'/g, "\\'");

            const res = await this.drive.files.list({
                q: `'${parentId}' in parents and name = '${safeFolderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
                fields: 'files(id, name)',
                spaces: 'drive',
                supportsAllDrives: true,
                includeItemsFromAllDrives: true,
            });

            const folder = res.data.files?.[0];

            if (folder?.id) {
                parentId = folder.id;
            } else {
                const newFolder = await this.drive.files.create({
                    requestBody: {
                        name: folderName,
                        mimeType: 'application/vnd.google-apps.folder',
                        parents: [parentId],
                    },
                    fields: 'id',
                    supportsAllDrives: true,
                });

                if (!newFolder.data.id) {
                    throw new Error(`No se pudo crear la carpeta: ${folderName}`);
                }

                parentId = newFolder.data.id;
            }
        }

        return parentId;
    }

    async generatePublicUrl(id: string): Promise<{
        id: string;
        name?: string;
        webViewLink?: string;
        webContentLink?: string;
        imageUrl: string;
    }> {
        try {
            await this.drive.permissions.create({
                fileId: id,
                supportsAllDrives: true,
                requestBody: {
                    role: 'reader',
                    type: 'anyone',
                    allowFileDiscovery: false,
                },
            });

            const response = await this.drive.files.get({
                fileId: id,
                fields: 'id, name, webViewLink, webContentLink',
                supportsAllDrives: true,
            });

            return {
                id: response.data.id!,
                name: response.data.name!,
                webViewLink: response.data.webViewLink!,
                webContentLink: response.data.webContentLink!,
                imageUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w2000`,
            };
        } catch (e) {
            this.logger.error('Error generando URL pública');
            throw e;
        }
    }

    async uploadFile(
        localFilePath: string,
        pathDrive: string,
        nameInDrive?: string,
    ): Promise<drive_v3.Schema$File | undefined> {
        try {
            if (!fs.existsSync(localFilePath)) {
                this.logger.error(`Archivo no encontrado: ${localFilePath}`);
                return;
            }

            const folderNames = pathDrive?.split('/').filter(Boolean) || [];
            const parentFolderId = await this.createFolderPath(folderNames);

            const res = await this.drive.files.create({
                requestBody: {
                    name: nameInDrive || path.basename(localFilePath),
                    parents: [parentFolderId],
                },
                media: {
                    mimeType: mime.lookup(localFilePath) || 'application/octet-stream',
                    body: fs.createReadStream(localFilePath),
                },
                fields: 'id, name, webViewLink, webContentLink',
                supportsAllDrives: true,
            });

            this.logger.log(`Archivo subido con ID: ${JSON.stringify(res.data)}`);

            return res.data;
        } catch (e) {
            this.logger.error('Error subiendo archivo a Drive');
            throw e;
        }
    }

    async deleteFile(id: string): Promise<void> {
        try {
            await this.drive.files.delete({
                fileId: id,
                supportsAllDrives: true,
            });
        } catch (e) {
            this.logger.error('Error al eliminar archivo de Google Drive');
            throw e;
        }
    }
}