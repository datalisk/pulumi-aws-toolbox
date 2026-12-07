"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3PutFolder = s3PutFolder;
exports.isFolderPresent = isFolderPresent;
const client_s3_1 = require("@aws-sdk/client-s3");
const mime_types_1 = require("mime-types");
const path_1 = require("path");
/**
 * Uploads the files of a folder (including subdirs) to S3.
 * @param localDir path to the local dir to upload
 * @param bucketName
 * @param bucketFolder S3 key prefix (starts and ends without slash, e.g. 'frontend/abc123')
 */
async function s3PutFolder(localDir, bucketName, bucketFolder) {
    const s3Client = new client_s3_1.S3Client({});
    // not importing like this causes a weird pulumi serialization error
    const { readdir, readFile, stat } = require('fs/promises');
    async function uploadDirectory(dirPath) {
        const entries = await readdir(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            const entryPath = (0, path_1.join)(dirPath, entry.name);
            const entryStat = await stat(entryPath);
            if (entryStat.isDirectory()) {
                // Recursively upload subdirectories
                await uploadDirectory(entryPath);
            }
            else {
                const fileBuffer = await readFile(entryPath);
                // Compute the relative path to construct the S3 object key
                const relativePath = (0, path_1.relative)(localDir, entryPath).replace(/\\/g, '/');
                const objectKey = `${bucketFolder}/${relativePath}`;
                const contentType = (0, mime_types_1.lookup)(entryPath) || 'application/octet-stream';
                await s3Client.send(new client_s3_1.PutObjectCommand({
                    Bucket: bucketName,
                    Key: objectKey,
                    Body: fileBuffer,
                    ContentType: contentType,
                    ContentLength: fileBuffer.byteLength,
                }));
                // console.log(`Uploaded ${objectKey} to s3://${bucketName}/${objectKey}`);
            }
        }
    }
    await uploadDirectory(localDir);
    // Written last: isFolderPresent treats the placeholder as marker for a complete upload.
    await s3Client.send(new client_s3_1.PutObjectCommand({
        Bucket: bucketName,
        Key: bucketFolder.endsWith('/') ? bucketFolder : `${bucketFolder}/`, // ensure trailing slash
        Body: '',
        ContentLength: 0,
    }));
}
/**
 * Checks if the placeholder object exists in S3 (i.e., if 'bucketFolder/' key is present).
 * @param bucketName The name of the S3 bucket.
 * @param bucketFolder S3 key prefix (starts and ends without slash, e.g. 'frontend/abc123')
 * @returns true if the placeholder object exists (folder is present), false otherwise.
 */
async function isFolderPresent(bucketName, bucketFolder) {
    const prefix = bucketFolder.endsWith('/') ? bucketFolder : `${bucketFolder}/`;
    const s3Client = new client_s3_1.S3Client({});
    try {
        await s3Client.send(new client_s3_1.HeadObjectCommand({
            Bucket: bucketName,
            Key: prefix,
        }));
        return true;
    }
    catch (error) {
        if ((error === null || error === void 0 ? void 0 : error.name) === 'NotFound') {
            return false;
        }
        throw error;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGVwbG95LXV0aWxzLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vc3JjL2NpL3Byb3ZpZGVyL2RlcGxveS11dGlscy50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQVVBLGtDQWdEQztBQVFELDBDQWdCQztBQWxGRCxrREFBbUY7QUFDbkYsMkNBQW9DO0FBQ3BDLCtCQUFzQztBQUV0Qzs7Ozs7R0FLRztBQUNJLEtBQUssVUFBVSxXQUFXLENBQUMsUUFBZ0IsRUFBRSxVQUFrQixFQUFFLFlBQW9CO0lBQzFGLE1BQU0sUUFBUSxHQUFHLElBQUksb0JBQVEsQ0FBQyxFQUFFLENBQUMsQ0FBQztJQUVsQyxvRUFBb0U7SUFDcEUsTUFBTSxFQUFFLE9BQU8sRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFLEdBQUcsT0FBTyxDQUFDLGFBQWEsQ0FBQyxDQUFDO0lBRTNELEtBQUssVUFBVSxlQUFlLENBQUMsT0FBZTtRQUM1QyxNQUFNLE9BQU8sR0FBRyxNQUFNLE9BQU8sQ0FBQyxPQUFPLEVBQUUsRUFBRSxhQUFhLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQztRQUNoRSxLQUFLLE1BQU0sS0FBSyxJQUFJLE9BQU8sRUFBRSxDQUFDO1lBQzVCLE1BQU0sU0FBUyxHQUFHLElBQUEsV0FBSSxFQUFDLE9BQU8sRUFBRSxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDNUMsTUFBTSxTQUFTLEdBQUcsTUFBTSxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7WUFFeEMsSUFBSSxTQUFTLENBQUMsV0FBVyxFQUFFLEVBQUUsQ0FBQztnQkFDNUIsb0NBQW9DO2dCQUNwQyxNQUFNLGVBQWUsQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUNuQyxDQUFDO2lCQUFNLENBQUM7Z0JBQ04sTUFBTSxVQUFVLEdBQUcsTUFBTSxRQUFRLENBQUMsU0FBUyxDQUFDLENBQUM7Z0JBRTdDLDJEQUEyRDtnQkFDM0QsTUFBTSxZQUFZLEdBQUcsSUFBQSxlQUFRLEVBQUMsUUFBUSxFQUFFLFNBQVMsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxLQUFLLEVBQUUsR0FBRyxDQUFDLENBQUM7Z0JBQ3ZFLE1BQU0sU0FBUyxHQUFHLEdBQUcsWUFBWSxJQUFJLFlBQVksRUFBRSxDQUFDO2dCQUVwRCxNQUFNLFdBQVcsR0FBRyxJQUFBLG1CQUFNLEVBQUMsU0FBUyxDQUFDLElBQUksMEJBQTBCLENBQUM7Z0JBRXBFLE1BQU0sUUFBUSxDQUFDLElBQUksQ0FDakIsSUFBSSw0QkFBZ0IsQ0FBQztvQkFDbkIsTUFBTSxFQUFFLFVBQVU7b0JBQ2xCLEdBQUcsRUFBRSxTQUFTO29CQUNkLElBQUksRUFBRSxVQUFVO29CQUNoQixXQUFXLEVBQUUsV0FBVztvQkFDeEIsYUFBYSxFQUFFLFVBQVUsQ0FBQyxVQUFVO2lCQUNyQyxDQUFDLENBQ0gsQ0FBQztnQkFFRiwyRUFBMkU7WUFDN0UsQ0FBQztRQUNILENBQUM7SUFDSCxDQUFDO0lBRUQsTUFBTSxlQUFlLENBQUMsUUFBUSxDQUFDLENBQUM7SUFFaEMsd0ZBQXdGO0lBQ3hGLE1BQU0sUUFBUSxDQUFDLElBQUksQ0FBQyxJQUFJLDRCQUFnQixDQUFDO1FBQ3ZDLE1BQU0sRUFBRSxVQUFVO1FBQ2xCLEdBQUcsRUFBRSxZQUFZLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxZQUFZLENBQUMsQ0FBQyxDQUFDLEdBQUcsWUFBWSxHQUFHLEVBQUUsd0JBQXdCO1FBQzdGLElBQUksRUFBRSxFQUFFO1FBQ1IsYUFBYSxFQUFFLENBQUM7S0FDakIsQ0FBQyxDQUFDLENBQUM7QUFDTixDQUFDO0FBRUQ7Ozs7O0dBS0c7QUFDSSxLQUFLLFVBQVUsZUFBZSxDQUFDLFVBQWtCLEVBQUUsWUFBb0I7SUFDNUUsTUFBTSxNQUFNLEdBQUcsWUFBWSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQyxHQUFHLFlBQVksR0FBRyxDQUFDO0lBRTlFLE1BQU0sUUFBUSxHQUFHLElBQUksb0JBQVEsQ0FBQyxFQUFFLENBQUMsQ0FBQztJQUNsQyxJQUFJLENBQUM7UUFDSCxNQUFNLFFBQVEsQ0FBQyxJQUFJLENBQUMsSUFBSSw2QkFBaUIsQ0FBQztZQUN4QyxNQUFNLEVBQUUsVUFBVTtZQUNsQixHQUFHLEVBQUUsTUFBTTtTQUNaLENBQUMsQ0FBQyxDQUFDO1FBQ0osT0FBTyxJQUFJLENBQUM7SUFDZCxDQUFDO0lBQUMsT0FBTyxLQUFVLEVBQUUsQ0FBQztRQUNwQixJQUFJLENBQUEsS0FBSyxhQUFMLEtBQUssdUJBQUwsS0FBSyxDQUFFLElBQUksTUFBSyxVQUFVLEVBQUUsQ0FBQztZQUMvQixPQUFPLEtBQUssQ0FBQztRQUNmLENBQUM7UUFDRCxNQUFNLEtBQUssQ0FBQztJQUNkLENBQUM7QUFDSCxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgSGVhZE9iamVjdENvbW1hbmQsIFB1dE9iamVjdENvbW1hbmQsIFMzQ2xpZW50IH0gZnJvbSAnQGF3cy1zZGsvY2xpZW50LXMzJztcbmltcG9ydCB7IGxvb2t1cCB9IGZyb20gJ21pbWUtdHlwZXMnO1xuaW1wb3J0IHsgam9pbiwgcmVsYXRpdmUgfSBmcm9tICdwYXRoJztcblxuLyoqXG4gKiBVcGxvYWRzIHRoZSBmaWxlcyBvZiBhIGZvbGRlciAoaW5jbHVkaW5nIHN1YmRpcnMpIHRvIFMzLlxuICogQHBhcmFtIGxvY2FsRGlyIHBhdGggdG8gdGhlIGxvY2FsIGRpciB0byB1cGxvYWRcbiAqIEBwYXJhbSBidWNrZXROYW1lIFxuICogQHBhcmFtIGJ1Y2tldEZvbGRlciBTMyBrZXkgcHJlZml4IChzdGFydHMgYW5kIGVuZHMgd2l0aG91dCBzbGFzaCwgZS5nLiAnZnJvbnRlbmQvYWJjMTIzJylcbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHMzUHV0Rm9sZGVyKGxvY2FsRGlyOiBzdHJpbmcsIGJ1Y2tldE5hbWU6IHN0cmluZywgYnVja2V0Rm9sZGVyOiBzdHJpbmcpIHtcbiAgY29uc3QgczNDbGllbnQgPSBuZXcgUzNDbGllbnQoe30pO1xuXG4gIC8vIG5vdCBpbXBvcnRpbmcgbGlrZSB0aGlzIGNhdXNlcyBhIHdlaXJkIHB1bHVtaSBzZXJpYWxpemF0aW9uIGVycm9yXG4gIGNvbnN0IHsgcmVhZGRpciwgcmVhZEZpbGUsIHN0YXQgfSA9IHJlcXVpcmUoJ2ZzL3Byb21pc2VzJyk7XG5cbiAgYXN5bmMgZnVuY3Rpb24gdXBsb2FkRGlyZWN0b3J5KGRpclBhdGg6IHN0cmluZykge1xuICAgIGNvbnN0IGVudHJpZXMgPSBhd2FpdCByZWFkZGlyKGRpclBhdGgsIHsgd2l0aEZpbGVUeXBlczogdHJ1ZSB9KTtcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIGVudHJpZXMpIHtcbiAgICAgIGNvbnN0IGVudHJ5UGF0aCA9IGpvaW4oZGlyUGF0aCwgZW50cnkubmFtZSk7XG4gICAgICBjb25zdCBlbnRyeVN0YXQgPSBhd2FpdCBzdGF0KGVudHJ5UGF0aCk7XG5cbiAgICAgIGlmIChlbnRyeVN0YXQuaXNEaXJlY3RvcnkoKSkge1xuICAgICAgICAvLyBSZWN1cnNpdmVseSB1cGxvYWQgc3ViZGlyZWN0b3JpZXNcbiAgICAgICAgYXdhaXQgdXBsb2FkRGlyZWN0b3J5KGVudHJ5UGF0aCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBmaWxlQnVmZmVyID0gYXdhaXQgcmVhZEZpbGUoZW50cnlQYXRoKTtcblxuICAgICAgICAvLyBDb21wdXRlIHRoZSByZWxhdGl2ZSBwYXRoIHRvIGNvbnN0cnVjdCB0aGUgUzMgb2JqZWN0IGtleVxuICAgICAgICBjb25zdCByZWxhdGl2ZVBhdGggPSByZWxhdGl2ZShsb2NhbERpciwgZW50cnlQYXRoKS5yZXBsYWNlKC9cXFxcL2csICcvJyk7XG4gICAgICAgIGNvbnN0IG9iamVjdEtleSA9IGAke2J1Y2tldEZvbGRlcn0vJHtyZWxhdGl2ZVBhdGh9YDtcblxuICAgICAgICBjb25zdCBjb250ZW50VHlwZSA9IGxvb2t1cChlbnRyeVBhdGgpIHx8ICdhcHBsaWNhdGlvbi9vY3RldC1zdHJlYW0nO1xuXG4gICAgICAgIGF3YWl0IHMzQ2xpZW50LnNlbmQoXG4gICAgICAgICAgbmV3IFB1dE9iamVjdENvbW1hbmQoe1xuICAgICAgICAgICAgQnVja2V0OiBidWNrZXROYW1lLFxuICAgICAgICAgICAgS2V5OiBvYmplY3RLZXksXG4gICAgICAgICAgICBCb2R5OiBmaWxlQnVmZmVyLFxuICAgICAgICAgICAgQ29udGVudFR5cGU6IGNvbnRlbnRUeXBlLFxuICAgICAgICAgICAgQ29udGVudExlbmd0aDogZmlsZUJ1ZmZlci5ieXRlTGVuZ3RoLFxuICAgICAgICAgIH0pXG4gICAgICAgICk7XG5cbiAgICAgICAgLy8gY29uc29sZS5sb2coYFVwbG9hZGVkICR7b2JqZWN0S2V5fSB0byBzMzovLyR7YnVja2V0TmFtZX0vJHtvYmplY3RLZXl9YCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgYXdhaXQgdXBsb2FkRGlyZWN0b3J5KGxvY2FsRGlyKTtcblxuICAvLyBXcml0dGVuIGxhc3Q6IGlzRm9sZGVyUHJlc2VudCB0cmVhdHMgdGhlIHBsYWNlaG9sZGVyIGFzIG1hcmtlciBmb3IgYSBjb21wbGV0ZSB1cGxvYWQuXG4gIGF3YWl0IHMzQ2xpZW50LnNlbmQobmV3IFB1dE9iamVjdENvbW1hbmQoe1xuICAgIEJ1Y2tldDogYnVja2V0TmFtZSxcbiAgICBLZXk6IGJ1Y2tldEZvbGRlci5lbmRzV2l0aCgnLycpID8gYnVja2V0Rm9sZGVyIDogYCR7YnVja2V0Rm9sZGVyfS9gLCAvLyBlbnN1cmUgdHJhaWxpbmcgc2xhc2hcbiAgICBCb2R5OiAnJyxcbiAgICBDb250ZW50TGVuZ3RoOiAwLFxuICB9KSk7XG59XG5cbi8qKlxuICogQ2hlY2tzIGlmIHRoZSBwbGFjZWhvbGRlciBvYmplY3QgZXhpc3RzIGluIFMzIChpLmUuLCBpZiAnYnVja2V0Rm9sZGVyLycga2V5IGlzIHByZXNlbnQpLlxuICogQHBhcmFtIGJ1Y2tldE5hbWUgVGhlIG5hbWUgb2YgdGhlIFMzIGJ1Y2tldC5cbiAqIEBwYXJhbSBidWNrZXRGb2xkZXIgUzMga2V5IHByZWZpeCAoc3RhcnRzIGFuZCBlbmRzIHdpdGhvdXQgc2xhc2gsIGUuZy4gJ2Zyb250ZW5kL2FiYzEyMycpXG4gKiBAcmV0dXJucyB0cnVlIGlmIHRoZSBwbGFjZWhvbGRlciBvYmplY3QgZXhpc3RzIChmb2xkZXIgaXMgcHJlc2VudCksIGZhbHNlIG90aGVyd2lzZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGlzRm9sZGVyUHJlc2VudChidWNrZXROYW1lOiBzdHJpbmcsIGJ1Y2tldEZvbGRlcjogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuPiB7XG4gIGNvbnN0IHByZWZpeCA9IGJ1Y2tldEZvbGRlci5lbmRzV2l0aCgnLycpID8gYnVja2V0Rm9sZGVyIDogYCR7YnVja2V0Rm9sZGVyfS9gO1xuXG4gIGNvbnN0IHMzQ2xpZW50ID0gbmV3IFMzQ2xpZW50KHt9KTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzM0NsaWVudC5zZW5kKG5ldyBIZWFkT2JqZWN0Q29tbWFuZCh7XG4gICAgICBCdWNrZXQ6IGJ1Y2tldE5hbWUsXG4gICAgICBLZXk6IHByZWZpeCxcbiAgICB9KSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH0gY2F0Y2ggKGVycm9yOiBhbnkpIHtcbiAgICBpZiAoZXJyb3I/Lm5hbWUgPT09ICdOb3RGb3VuZCcpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn0iXX0=