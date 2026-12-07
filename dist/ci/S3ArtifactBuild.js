"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createS3ArtifactBuild = createS3ArtifactBuild;
const pulumi = __importStar(require("@pulumi/pulumi"));
const ci_1 = require("../ci");
const S3ArtifactProviderStub_1 = require("./provider/S3ArtifactProviderStub");
/**
 * Registers a CI build for the given artifact.
 *
 * The artifact version is composed of
 * - the Git commit hash when the source dir was last changed
 * - and a hash of the build spec (commands, env vars etc).
 *
 * The artifact will be built and deployed when the artifact version is not yet present in the S3ArtifactStore.
 *
 * @param name logical resource name
 * @param args
 * @returns a S3Folder instance
 */
function createS3ArtifactBuild(name, args) {
    const sourceCodeVersion = pulumi.output((0, ci_1.getVersion)(args.buildSpec.sourceDir));
    const artifactVersion = pulumi.interpolate `${sourceCodeVersion}-${getBuildSpecHash(args.buildSpec)}`;
    const artifact = args.artifactStore.getArtifact(args.artifactName, artifactVersion);
    const build = new S3ArtifactBuild(name, {
        bucketName: artifact.bucket.bucket,
        bucketPath: artifact.path,
        buildSpec: args.buildSpec,
    });
    // return a S3Folder instance, that depends on the build.
    // ensures CloudFront etc doesn't get updated before the build succeeds.
    return args.artifactStore.getArtifact(args.artifactName, build.id.apply(() => artifactVersion));
}
class S3ArtifactBuild extends pulumi.dynamic.Resource {
    constructor(name, args, opts) {
        const outs = {
            ...args
        };
        super(new S3ArtifactProviderStub_1.S3ArtifactProviderStub(), name, outs, opts);
    }
}
function getBuildSpecHash(buildSpec) {
    const json = JSON.stringify(buildSpec);
    const hash = require('crypto').createHash('sha256');
    hash.update(json);
    return hash.digest('hex').substring(0, 4);
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiUzNBcnRpZmFjdEJ1aWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vc3JjL2NpL1MzQXJ0aWZhY3RCdWlsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBcUJBLHNEQWVDO0FBcENELHVEQUF5QztBQUN6Qyw4QkFBbUM7QUFFbkMsOEVBQTJFO0FBSzNFOzs7Ozs7Ozs7Ozs7R0FZRztBQUNILFNBQWdCLHFCQUFxQixDQUFDLElBQVksRUFBRSxJQUF3QjtJQUN4RSxNQUFNLGlCQUFpQixHQUFHLE1BQU0sQ0FBQyxNQUFNLENBQUMsSUFBQSxlQUFVLEVBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDO0lBQzlFLE1BQU0sZUFBZSxHQUFHLE1BQU0sQ0FBQyxXQUFXLENBQUEsR0FBRyxpQkFBaUIsSUFBSSxnQkFBZ0IsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEVBQUUsQ0FBQztJQUVyRyxNQUFNLFFBQVEsR0FBRyxJQUFJLENBQUMsYUFBYSxDQUFDLFdBQVcsQ0FBQyxJQUFJLENBQUMsWUFBWSxFQUFFLGVBQWUsQ0FBQyxDQUFDO0lBRXBGLE1BQU0sS0FBSyxHQUFHLElBQUksZUFBZSxDQUFDLElBQUksRUFBRTtRQUNwQyxVQUFVLEVBQUUsUUFBUSxDQUFDLE1BQU0sQ0FBQyxNQUFNO1FBQ2xDLFVBQVUsRUFBRSxRQUFRLENBQUMsSUFBSTtRQUN6QixTQUFTLEVBQUUsSUFBSSxDQUFDLFNBQVM7S0FDNUIsQ0FBQyxDQUFDO0lBRUgseURBQXlEO0lBQ3pELHdFQUF3RTtJQUN4RSxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsV0FBVyxDQUFDLElBQUksQ0FBQyxZQUFZLEVBQUUsS0FBSyxDQUFDLEVBQUUsQ0FBQyxLQUFLLENBQUMsR0FBRyxFQUFFLENBQUMsZUFBZSxDQUFDLENBQUMsQ0FBQztBQUNwRyxDQUFDO0FBUUQsTUFBTSxlQUFnQixTQUFRLE1BQU0sQ0FBQyxPQUFPLENBQUMsUUFBUTtJQUNqRCxZQUFZLElBQVksRUFBRSxJQUF5QixFQUFFLElBQW1DO1FBQ3BGLE1BQU0sSUFBSSxHQUFHO1lBQ1QsR0FBRyxJQUFJO1NBQ1YsQ0FBQztRQUNGLEtBQUssQ0FBQyxJQUFJLCtDQUFzQixFQUFFLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztJQUMxRCxDQUFDO0NBQ0o7QUFRRCxTQUFTLGdCQUFnQixDQUFDLFNBQW9CO0lBQzFDLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxTQUFTLENBQUMsU0FBUyxDQUFDLENBQUM7SUFDdkMsTUFBTSxJQUFJLEdBQUcsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUNwRCxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2xCLE9BQU8sSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQyxTQUFTLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO0FBQzlDLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBwdWx1bWkgZnJvbSBcIkBwdWx1bWkvcHVsdW1pXCI7XG5pbXBvcnQgeyBnZXRWZXJzaW9uIH0gZnJvbSBcIi4uL2NpXCI7XG5pbXBvcnQgeyBCdWlsZFNwZWMgfSBmcm9tIFwiLi9CdWlsZFNwZWNcIjtcbmltcG9ydCB7IFMzQXJ0aWZhY3RQcm92aWRlclN0dWIgfSBmcm9tIFwiLi9wcm92aWRlci9TM0FydGlmYWN0UHJvdmlkZXJTdHViXCI7XG5pbXBvcnQgeyBTM0FydGlmYWN0U3RvcmUgfSBmcm9tIFwiLi9TM0FydGlmYWN0U3RvcmVcIjtcbmltcG9ydCB7IFMzRm9sZGVyIH0gZnJvbSBcIi4vUzNGb2xkZXJcIjtcblxuXG4vKipcbiAqIFJlZ2lzdGVycyBhIENJIGJ1aWxkIGZvciB0aGUgZ2l2ZW4gYXJ0aWZhY3QuXG4gKiBcbiAqIFRoZSBhcnRpZmFjdCB2ZXJzaW9uIGlzIGNvbXBvc2VkIG9mXG4gKiAtIHRoZSBHaXQgY29tbWl0IGhhc2ggd2hlbiB0aGUgc291cmNlIGRpciB3YXMgbGFzdCBjaGFuZ2VkXG4gKiAtIGFuZCBhIGhhc2ggb2YgdGhlIGJ1aWxkIHNwZWMgKGNvbW1hbmRzLCBlbnYgdmFycyBldGMpLlxuICogXG4gKiBUaGUgYXJ0aWZhY3Qgd2lsbCBiZSBidWlsdCBhbmQgZGVwbG95ZWQgd2hlbiB0aGUgYXJ0aWZhY3QgdmVyc2lvbiBpcyBub3QgeWV0IHByZXNlbnQgaW4gdGhlIFMzQXJ0aWZhY3RTdG9yZS5cbiAqIFxuICogQHBhcmFtIG5hbWUgbG9naWNhbCByZXNvdXJjZSBuYW1lXG4gKiBAcGFyYW0gYXJncyBcbiAqIEByZXR1cm5zIGEgUzNGb2xkZXIgaW5zdGFuY2VcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVMzQXJ0aWZhY3RCdWlsZChuYW1lOiBzdHJpbmcsIGFyZ3M6IENyZWF0ZUFydGlmYWN0QXJncyk6IFMzRm9sZGVyIHtcbiAgICBjb25zdCBzb3VyY2VDb2RlVmVyc2lvbiA9IHB1bHVtaS5vdXRwdXQoZ2V0VmVyc2lvbihhcmdzLmJ1aWxkU3BlYy5zb3VyY2VEaXIpKTtcbiAgICBjb25zdCBhcnRpZmFjdFZlcnNpb24gPSBwdWx1bWkuaW50ZXJwb2xhdGVgJHtzb3VyY2VDb2RlVmVyc2lvbn0tJHtnZXRCdWlsZFNwZWNIYXNoKGFyZ3MuYnVpbGRTcGVjKX1gO1xuXG4gICAgY29uc3QgYXJ0aWZhY3QgPSBhcmdzLmFydGlmYWN0U3RvcmUuZ2V0QXJ0aWZhY3QoYXJncy5hcnRpZmFjdE5hbWUsIGFydGlmYWN0VmVyc2lvbik7XG5cbiAgICBjb25zdCBidWlsZCA9IG5ldyBTM0FydGlmYWN0QnVpbGQobmFtZSwge1xuICAgICAgICBidWNrZXROYW1lOiBhcnRpZmFjdC5idWNrZXQuYnVja2V0LFxuICAgICAgICBidWNrZXRQYXRoOiBhcnRpZmFjdC5wYXRoLFxuICAgICAgICBidWlsZFNwZWM6IGFyZ3MuYnVpbGRTcGVjLFxuICAgIH0pO1xuXG4gICAgLy8gcmV0dXJuIGEgUzNGb2xkZXIgaW5zdGFuY2UsIHRoYXQgZGVwZW5kcyBvbiB0aGUgYnVpbGQuXG4gICAgLy8gZW5zdXJlcyBDbG91ZEZyb250IGV0YyBkb2Vzbid0IGdldCB1cGRhdGVkIGJlZm9yZSB0aGUgYnVpbGQgc3VjY2VlZHMuXG4gICAgcmV0dXJuIGFyZ3MuYXJ0aWZhY3RTdG9yZS5nZXRBcnRpZmFjdChhcmdzLmFydGlmYWN0TmFtZSwgYnVpbGQuaWQuYXBwbHkoKCkgPT4gYXJ0aWZhY3RWZXJzaW9uKSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ3JlYXRlQXJ0aWZhY3RBcmdzIHtcbiAgICBhcnRpZmFjdFN0b3JlOiBTM0FydGlmYWN0U3RvcmUsXG4gICAgYXJ0aWZhY3ROYW1lOiBwdWx1bWkuSW5wdXQ8c3RyaW5nPjtcbiAgICBidWlsZFNwZWM6IEJ1aWxkU3BlYztcbn1cblxuY2xhc3MgUzNBcnRpZmFjdEJ1aWxkIGV4dGVuZHMgcHVsdW1pLmR5bmFtaWMuUmVzb3VyY2Uge1xuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXJnczogUzNBcnRpZmFjdEJ1aWxkQXJncywgb3B0cz86IHB1bHVtaS5DdXN0b21SZXNvdXJjZU9wdGlvbnMpIHtcbiAgICAgICAgY29uc3Qgb3V0cyA9IHtcbiAgICAgICAgICAgIC4uLmFyZ3NcbiAgICAgICAgfTtcbiAgICAgICAgc3VwZXIobmV3IFMzQXJ0aWZhY3RQcm92aWRlclN0dWIoKSwgbmFtZSwgb3V0cywgb3B0cyk7XG4gICAgfVxufVxuXG5pbnRlcmZhY2UgUzNBcnRpZmFjdEJ1aWxkQXJncyB7XG4gICAgYnVja2V0TmFtZTogcHVsdW1pLklucHV0PHN0cmluZz47XG4gICAgYnVja2V0UGF0aDogcHVsdW1pLklucHV0PHN0cmluZz47XG4gICAgYnVpbGRTcGVjOiBCdWlsZFNwZWM7XG59XG5cbmZ1bmN0aW9uIGdldEJ1aWxkU3BlY0hhc2goYnVpbGRTcGVjOiBCdWlsZFNwZWMpOiBzdHJpbmcge1xuICAgIGNvbnN0IGpzb24gPSBKU09OLnN0cmluZ2lmeShidWlsZFNwZWMpO1xuICAgIGNvbnN0IGhhc2ggPSByZXF1aXJlKCdjcnlwdG8nKS5jcmVhdGVIYXNoKCdzaGEyNTYnKTtcbiAgICBoYXNoLnVwZGF0ZShqc29uKTtcbiAgICByZXR1cm4gaGFzaC5kaWdlc3QoJ2hleCcpLnN1YnN0cmluZygwLCA0KTtcbn1cbiJdfQ==